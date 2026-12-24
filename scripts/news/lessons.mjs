// Applies the lesson updates in content/lessons/*.json to the live site.
// Run by .github/workflows/lesson-updates.yml. Each file is one update: it adds a
// passage to a lesson that already exists and can change its card picture. Edits
// made in the admin are kept: only the new passage and the picture are touched.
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
    const ref = db.collection("lessons").doc(u.id);
    if (!Object.keys(plan((await ref.get()).data(), u)).length) { console.log(`${name}: already in place.`); continue; }
    if (!(await filesLive("https://ethwiz.it.com", u.files))) throw new Error(`${name}: the new files are not on the site yet. Nothing was changed.`);
    // Read again inside a transaction: someone may be editing the lesson in the admin.
    await db.runTransaction(async (t) => t.update(ref, plan((await t.get(ref)).data(), u)));
    console.log(`${name}: added.`);
  }
}
