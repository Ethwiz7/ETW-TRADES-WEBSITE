// Applies the lesson updates in content/lessons/*.json to the live site.
// Run by .github/workflows/lesson-updates.yml. Each file is one update: it adds a
// passage to a lesson that already exists and can change its card picture. Edits
// made in the admin are kept: only the new passage and the picture are touched.
// A file with "create": true adds a whole new lesson once. It is never written again,
// so later edits in the admin stay.
// A file with "partner" adds a broker or prop firm to the Partners page, once, in the same way.
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

/** The fields to write, {} when the update is already in place. Throws rather than guess. */
export function plan(lesson, u) {
  if (!lesson) throw new Error("the lesson was not found");
  if (!String(lesson.title).toLowerCase().includes(u.titleIncludes.toLowerCase())) throw new Error("the lesson has another title");
  if (String(lesson.content).includes(u.skipIfIncludes)) return {};
  const parts = String(lesson.content).split(u.insertBefore);
  if (parts.length !== 2) throw new Error("the place to add the passage was not found exactly once");
  return { content: parts[0] + u.html.join("") + u.insertBefore + parts[1], ...(u.image ? { image: u.image } : {}) };
}

/** A new lesson, placed just before the lesson named in `after` and in the same topic. */
export function newLesson(u, neighbour) {
  const content = u.html.join("");
  const words = content.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  return {
    id: Number(u.id), ...u.lesson, content, minutes: Math.max(1, Math.round(words / 220)),
    ...(neighbour?.category ? { category: neighbour.category } : {}),
    ...(typeof neighbour?.order === "number" ? { order: neighbour.order - 0.5 } : {}),
  };
}

/** True when the partner is already listed, whoever added it. */
export const hasPartner = (list, p) => list.some((b) => String(b.id) === String(p.id) || b.url === p.url || String(b.name).trim().toLowerCase() === p.name.toLowerCase());

/** The empty fields to fill on a partner. Anything already written in the admin stays. */
export function fillPartner(partner, u) {
  if (!partner) throw new Error("the partner was not found");
  if (!String(partner.name).toLowerCase().includes(u.nameIncludes.toLowerCase())) throw new Error("the partner has another name");
  return Object.fromEntries(Object.entries(u.set).filter(([k]) => !partner[k]));
}

/** New card pictures: the change for each lesson, plus what was there before. Throws rather than guess. */
export function planPictures(u, lessons) {
  return u.pictures.map((p) => {
    const l = lessons[p.id];
    if (!l) throw new Error(`lesson ${p.id} was not found`);
    if (!String(l.title).toLowerCase().includes(p.titleIncludes.toLowerCase())) throw new Error(`lesson ${p.id} has another title`);
    return { id: p.id, image: p.image, before: l.image ?? "" };
  });
}

/** Waits until the new files are on the site, so the lesson never points at nothing. */
export async function filesLive(site, files, { tries = 40, wait = 15000, get = fetch } = {}) {
  for (let i = 0; i < tries; i++) {
    const ok = await Promise.all(files.map(async (f) => {
      try { return /^(image|video)\//.test((await get(site + f, { method: "HEAD", cache: "no-store" })).headers.get("content-type") ?? ""); } catch { return false; }
    }));
    if (ok.every(Boolean)) return true;
    if (i < tries - 1) await new Promise((r) => setTimeout(r, wait));
  }
  return false;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { initializeApp, cert } = await import("firebase-admin/app");
  const { getFirestore } = await import("firebase-admin/firestore");
  initializeApp({ credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) });
  const db = getFirestore();
  const dir = new URL("../../content/lessons/", import.meta.url);
  for (const name of readdirSync(dir).filter((f) => f.endsWith(".json")).sort()) {
    const u = JSON.parse(readFileSync(new URL(name, dir), "utf8"));
    if (u.pictures) {
      // Done once, so a picture changed later in the admin stays. The old ones are kept in the mark.
      const mark = db.collection("lessonUpdates").doc(u.id);
      if ((await mark.get()).exists) { console.log(`${name}: already in place.`); continue; }
      if (!(await filesLive("https://ethwiz.it.com", u.pictures.map((p) => p.image)))) throw new Error(`${name}: the new files are not on the site yet. Nothing was changed.`);
      const refs = u.pictures.map((p) => db.collection("lessons").doc(p.id));
      const done = await db.runTransaction(async (t) => {
        const docs = await t.getAll(...refs);
        const changes = planPictures(u, Object.fromEntries(docs.map((d) => [d.id, d.data()])));
        changes.forEach((c, i) => t.update(refs[i], { image: c.image }));
        t.create(mark, { addedAt: Date.now(), before: Object.fromEntries(changes.map((c) => [c.id, c.before])) });
        return changes.length;
      });
      console.log(`${name}: ${done} card pictures changed.`);
      continue;
    }
    if (u.partnerUpdate) {
      const mark = db.collection("lessonUpdates").doc(u.id), ref = db.collection("brokers").doc(u.partnerUpdate.id);
      if ((await mark.get()).exists) { console.log(`${name}: already in place.`); continue; }
      const done = await db.runTransaction(async (t) => {
        const set = fillPartner((await t.get(ref)).data(), u.partnerUpdate);
        if (Object.keys(set).length) t.update(ref, set);
        t.create(mark, { addedAt: Date.now() });
        return Object.keys(set);
      });
      console.log(`${name}: partner updated (${done.join(", ") || "nothing to fill"}).`);
      continue;
    }
    if (u.partner) {
      const mark = db.collection("lessonUpdates").doc(u.id);
      const all = (await db.collection("brokers").get()).docs.map((d) => d.data());
      if ((await mark.get()).exists || hasPartner(all, u.partner)) { console.log(`${name}: already in place.`); continue; }
      if (!(await filesLive("https://ethwiz.it.com", u.files))) throw new Error(`${name}: the new files are not on the site yet. Nothing was changed.`);
      const b = db.batch(); b.create(db.collection("brokers").doc(String(u.partner.id)), u.partner); b.create(mark, { addedAt: Date.now() }); await b.commit();
      console.log(`${name}: partner added.`);
      continue;
    }
    const ref = db.collection("lessons").doc(u.id);
    if (u.create) {
      const mark = db.collection("lessonUpdates").doc(u.id);
      if ((await ref.get()).exists || (await mark.get()).exists) { console.log(`${name}: already in place.`); continue; }
      if (!(await filesLive("https://ethwiz.it.com", u.files))) throw new Error(`${name}: the new files are not on the site yet. Nothing was changed.`);
      const near = (await db.collection("lessons").doc(u.after).get()).data();
      // create() fails rather than overwrite; the mark stops a lesson deleted in the admin from coming back.
      const b = db.batch(); b.create(ref, newLesson(u, near)); b.set(mark, { addedAt: Date.now() }); await b.commit();
      console.log(`${name}: new lesson added.`);
      continue;
    }
    if (!Object.keys(plan((await ref.get()).data(), u)).length) { console.log(`${name}: already in place.`); continue; }
    if (!(await filesLive("https://ethwiz.it.com", u.files))) throw new Error(`${name}: the new files are not on the site yet. Nothing was changed.`);
    // Read again inside a transaction: someone may be editing the lesson in the admin.
    await db.runTransaction(async (t) => t.update(ref, plan((await t.get(ref)).data(), u)));
    console.log(`${name}: added.`);
  }
}
