/* Market news job. Run by .github/workflows/market-news.yml every 30 minutes:
   reads the news sources set in the admin, adds the important stories to the
   blog as linked posts, removes old ones, and records how the run went.

   Needs FIREBASE_SERVICE_ACCOUNT: the JSON key of a Firebase service account,
   stored as a GitHub Actions secret (see README). */
import { readFileSync } from "node:fs";
import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { chooseStories, extractArticle, parseFeed, rankStories, readMeta, toPost, withDefaults } from "./lib.mjs";

const defaults = JSON.parse(readFileSync(new URL("../../src/content/seed/newsFeed.json", import.meta.url), "utf8"));
const USER_AGENT = "Mozilla/5.0 (compatible; ETWTradesNews/1.0; +https://ethwiz.it.com)";

async function get(url, accept) {
  const res = await fetch(url, { headers: { "user-agent": USER_AGENT, accept }, redirect: "follow", signal: AbortSignal.timeout(15_000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

async function main() {
  const key = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!key) {
    console.log("::warning::FIREBASE_SERVICE_ACCOUNT secret is not set, so no news was fetched. See the README.");
    return;
  }
  initializeApp({ credential: cert(JSON.parse(key)) });
  const db = getFirestore();
  const settingsRef = db.doc("settings/newsFeed");
  const statusRef = db.doc("settings/newsFeedStatus");
  const now = new Date();

  const settings = withDefaults(defaults, (await settingsRef.get()).data());
  if (!settings.enabled) {
    await statusRef.set({ lastRun: now.toISOString(), added: 0, message: "Automatic news is switched off." });
    console.log("Switched off in the admin.");
    return;
  }

  // Read every source; one failing doesn't stop the others.
  const problems = [];
  const feeds = await Promise.all(settings.feeds.filter((f) => f.url).map(async (feed) => {
    try {
      return { feed, items: parseFeed(await get(feed.url, "application/rss+xml, application/xml, text/xml")) };
    } catch (err) {
      problems.push(feed.name || feed.url);
      console.log(`::warning::Couldn't read ${feed.name}: ${err.message}`);
      return { feed, items: [] };
    }
  }));

  const autoPosts = (await db.collection("posts").where("auto", "==", true).get()).docs;
  const topicTimes = autoPosts.filter((d) => d.get("autoKind") === "topic").map((d) => new Date(d.get("createdAt"))).filter((d) => !Number.isNaN(d.getTime()));
  const lastTopicAt = topicTimes.length ? new Date(Math.max(...topicTimes)) : null;

  const ranked = rankStories(feeds, settings, now).slice(0, 25);
  const refs = ranked.map((s) => db.collection("posts").doc(String(s.id)));
  const snaps = refs.length ? await db.getAll(...refs) : [];
  const exists = new Set(snaps.filter((s) => s.exists).map((s) => Number(s.id)));
  const dayAgo = now.getTime() - 86_400_000;
  const addedLastDay = autoPosts.filter((d) => new Date(d.get("createdAt")).getTime() > dayAgo).length;
  const chosen = chooseStories(ranked, { exists, lastTopicAt, addedLastDay, settings, now });

  const added = [];
  for (const story of chosen) {
    let meta = { image: "", description: "" };
    let content = "";
    try {
      const page = await get(story.link, "text/html");
      meta = readMeta(page, story.link);
      // Only official releases that may be reproduced with credit get their text copied.
      if (story.feed.fullText) content = extractArticle(page, story.link);
    } catch (err) {
      console.log(`Couldn't open ${story.link} for its image and summary: ${err.message}`);
    }
    try {
      // create() fails if the story already exists, so a hidden story stays hidden.
      await db.collection("posts").doc(String(story.id)).create(toPost(story, meta, settings.category, now, content));
      added.push(story.title);
      console.log(`Added: ${story.title} (${story.feed.name})`);
    } catch (err) {
      if (err.code !== 6) throw err; // 6 = already exists
    }
  }

  // Remove stories older than the admin's "keep for" setting.
  const cutoff = now.getTime() - Number(settings.keepDays) * 86_400_000;
  const old = autoPosts.filter((d) => new Date(d.get("publishedAt") || d.get("createdAt")).getTime() < cutoff);
  for (let i = 0; i < old.length; i += 400) {
    const batch = db.batch();
    old.slice(i, i + 400).forEach((d) => batch.delete(d.ref));
    await batch.commit();
  }

  const parts = [added.length ? `Added ${added.length} ${added.length === 1 ? "story" : "stories"}: ${added.join("; ")}.` : "No new important stories this time."];
  if (old.length) parts.push(`Removed ${old.length} older ${old.length === 1 ? "story" : "stories"}.`);
  if (problems.length) parts.push(`Couldn't read ${problems.join(", ")} this time.`);
  await statusRef.set({ lastRun: now.toISOString(), added: added.length, message: parts.join(" ") });
  console.log(parts.join(" "));

  if (problems.length && problems.length === feeds.length) process.exitCode = 1;
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
