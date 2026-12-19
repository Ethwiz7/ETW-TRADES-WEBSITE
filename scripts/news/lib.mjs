/* Pure helpers for the market news job: reading feeds, deciding what is
   important, and turning a story into a blog post. No network or database
   access here, so all of it is covered by lib.test.mjs. */
import { createHash } from "node:crypto";
import { XMLParser } from "fast-xml-parser";

const FRESH_HOURS = 24;
const MAX_PER_RUN = 3;

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
export function decodeEntities(text = "") {
  return String(text)
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m);
}

const stripTags = (html = "") => decodeEntities(String(html).replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
const text = (v) => (v == null ? "" : typeof v === "object" ? String(v["#text"] ?? "") : String(v));

/** Collapses doubled slashes in a URL's path (the ECB feed writes ".eu//press/..."). */
export function cleanLink(link = "") {
  const trimmed = String(link).trim();
  try {
    const url = new URL(trimmed);
    url.pathname = url.pathname.replace(/\/{2,}/g, "/");
    return url.toString();
  } catch {
    return trimmed;
  }
}

/** Items of an RSS 2.0 or Atom feed as { title, link, published, summary }. */
export function parseFeed(xml) {
  const doc = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "", processEntities: false }).parse(xml);
  const asList = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);
  if (doc.rss || doc["rdf:RDF"]) {
    const items = doc.rss ? asList(doc.rss.channel?.item) : asList(doc["rdf:RDF"].item);
    return items.map((it) => ({
      title: stripTags(text(it.title)),
      link: cleanLink(text(it.link) || text(it.guid)),
      published: parseDate(text(it.pubDate) || text(it["dc:date"])),
      summary: stripTags(text(it.description)),
    })).filter((it) => it.title && it.link);
  }
  if (doc.feed) {
    return asList(doc.feed.entry).map((it) => {
      const links = asList(it.link);
      const link = links.find((l) => !l.rel || l.rel === "alternate") ?? links[0];
      return {
        title: stripTags(text(it.title)),
        link: cleanLink(typeof link === "string" ? link : link?.href ?? ""),
        published: parseDate(text(it.published) || text(it.updated)),
        summary: stripTags(text(it.summary) || text(it.content)),
      };
    }).filter((it) => it.title && it.link);
  }
  throw new Error("Not an RSS or Atom feed");
}

function parseDate(value) {
  if (!value) return null;
  const d = new Date(value.trim());
  return Number.isNaN(d.getTime()) ? null : d;
}

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Whole-word match that also accepts plurals ("rate cut" matches "rate cuts"). */
const phrase = (word) => new RegExp(`(?<![A-Za-z0-9])${escape(word.trim())}(?:s|es)?(?![A-Za-z0-9])`, "i");

/** How many of the important topics a headline mentions. */
export function importance(title, keywords) {
  return keywords.filter((k) => k.trim() && phrase(k).test(title)).length;
}

/** Skip words also catch longer forms ("banknote" skips "banknotes"). */
export const hasSkipWord = (title, skipWords) =>
  skipWords.some((w) => w.trim() && new RegExp(`(?<![A-Za-z0-9])${escape(w.trim())}`, "i").test(title));

/** Stable numeric id from the story's address, so a story is never added twice. */
export function storyId(link) {
  return parseInt(createHash("sha1").update(cleanLink(link)).digest("hex").slice(0, 13), 16);
}

const sameStory = (title) => title.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/**
 * Every fresh, relevant story from all feeds, most important first.
 * `feeds` is [{ feed, items }].
 */
export function rankStories(feeds, settings, now = new Date()) {
  const oldest = now.getTime() - FRESH_HOURS * 3600_000;
  const seen = new Set();
  const candidates = [];
  for (const { feed, items } of feeds) {
    for (const item of items) {
      const when = item.published ?? now;
      if (when.getTime() < oldest || when.getTime() > now.getTime() + 3600_000) continue;
      if (hasSkipWord(item.title, settings.skipWords)) continue;
      const score = importance(item.title, settings.keywords);
      if (feed.onlyKeywords && score === 0) continue;
      const key = sameStory(item.title);
      if (seen.has(key)) continue;
      seen.add(key);
      candidates.push({ ...item, published: when, feed, score, id: storyId(item.link), kind: feed.onlyKeywords ? "topic" : "source" });
    }
  }
  return candidates.sort((a, b) => b.score - a.score || b.published - a.published);
}

/**
 * What this run adds, never more than the daily limit in any 24 hours
 * (`addedLastDay` counts what is already in). Releases from sources where
 * every item matters, like the Fed, go first. Topic stories are spaced
 * evenly, so a limit of 3 means one about every 8 hours: the most important
 * story of that stretch, not the first three of the morning.
 */
export function chooseStories(ranked, { exists, lastTopicAt, addedLastDay = 0, settings, now = new Date() }) {
  const limit = Math.max(1, Number(settings.dailyLimit) || 1);
  const room = Math.min(MAX_PER_RUN, limit - addedLastDay);
  if (room <= 0) return [];
  const fresh = ranked.filter((s) => !exists.has(s.id));
  const chosen = fresh.filter((s) => s.kind === "source").slice(0, room);
  const gap = (24 * 3600_000) / limit;
  const due = !lastTopicAt || now.getTime() - lastTopicAt.getTime() >= gap * 0.9;
  if (due && chosen.length < room) {
    // Look back to the last topic story (at least 3 hours, at most a day), so a
    // quiet spell or the very first run still picks the best recent story.
    const since = lastTopicAt ? now.getTime() - lastTopicAt.getTime() : 24 * 3600_000;
    const window = Math.min(24 * 3600_000, Math.max(since, 3 * 3600_000));
    const topic = fresh.find((s) => s.kind === "topic" && now.getTime() - s.published.getTime() <= window);
    if (topic) chosen.push(topic);
  }
  return chosen;
}

/** The page's own preview image and summary (what social sites show for a link). */
export function readMeta(html, pageUrl) {
  const tags = {};
  for (const [tag] of String(html).matchAll(/<meta\b[^>]*>/gi)) {
    const attr = (name) => tag.match(new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, "i"));
    const key = attr("property") ?? attr("name");
    const content = attr("content");
    if (!key || !content) continue;
    const k = (key[2] ?? key[3]).toLowerCase();
    if (!(k in tags)) tags[k] = decodeEntities(content[2] ?? content[3]).trim();
  }
  const rawImage = tags["og:image:secure_url"] || tags["og:image"] || tags["twitter:image"] || tags["twitter:image:src"] || "";
  let image = "";
  if (rawImage) {
    try { image = new URL(rawImage, pageUrl).toString(); } catch { image = ""; }
  }
  if (image && !image.startsWith("https://")) image = "";
  return { image, description: tags["og:description"] || tags["twitter:description"] || tags.description || "" };
}

/** Shortens text at a word boundary. */
export function clip(value, max = 220) {
  const t = String(value).replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  return `${t.slice(0, t.lastIndexOf(" ", max - 1) > max * 0.6 ? t.lastIndexOf(" ", max - 1) : max - 1).replace(/[\s,.;:]+$/, "")}…`;
}

/** The summary to show: the page's own, unless it only repeats the headline. */
export function summaryFor(story, meta) {
  const usable = (s) => s && sameStory(s) !== sameStory(story.title) && !/^read more on\b/i.test(s);
  return clip(usable(meta.description) ? meta.description : usable(story.summary) ? story.summary : "");
}

export function toPost(story, meta, category, now = new Date()) {
  return {
    id: story.id,
    title: clip(story.title, 160),
    excerpt: summaryFor(story, meta),
    category,
    image: meta.image || story.feed.image || "",
    publishedAt: story.published.toISOString(),
    status: "published",
    externalUrl: story.link,
    source: story.feed.name,
    auto: true,
    autoKind: story.kind,
    createdAt: now.toISOString(),
  };
}

/** Stored settings over the defaults, one level deep (same as the website). */
export function withDefaults(defaults, stored) {
  const merged = { ...defaults };
  for (const [k, v] of Object.entries(stored ?? {})) if (v !== undefined && v !== null) merged[k] = v;
  return merged;
}
