import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chooseStories, cleanLink, extractArticle, clip, hasSkipWord, importance, parseFeed, rankStories, readMeta, storyId, summaryFor, toPost, withDefaults } from "./lib.mjs";

const defaults = JSON.parse(readFileSync(new URL("../../src/content/seed/newsFeed.json", import.meta.url), "utf8"));
const now = new Date("2026-12-18T12:00:00Z");
const hoursAgo = (h) => new Date(now.getTime() - h * 3600_000).toUTCString();

const fxstreet = `<?xml version="1.0" encoding="utf-8"?><rss version="2.0"><channel><title>FXStreet</title>
<item><title>ECB raises key rates by 25 bps, as expected</title><link>https://www.fxstreet.com/news/ecb-hike-1</link><pubDate>${hoursAgo(1)}</pubDate><description><![CDATA[Read more on https://www.fxstreet.com]]></description></item>
<item><title>Gold Price Forecast: XAU/USD eyes $3,000</title><link>https://www.fxstreet.com/news/gold-forecast</link><pubDate>${hoursAgo(1)}</pubDate></item>
<item><title>NZD/USD drifts in quiet trade</title><link>https://www.fxstreet.com/news/nzd</link><pubDate>${hoursAgo(1)}</pubDate></item>
<item><title>US CPI rises 0.3%, Fed bets &amp; US Dollar jump</title><link>https://www.fxstreet.com/news/cpi</link><pubDate>${hoursAgo(2)}</pubDate></item>
<item><title>Bitcoin slips as risk sours</title><link>https://www.fxstreet.com/news/btc-old</link><pubDate>${hoursAgo(30)}</pubDate></item>
</channel></rss>`;

const ecb = `<?xml version="1.0"?><rss version="2.0"><channel><title>ECB</title>
<item><title>Monetary policy decisions</title><link>https://www.ecb.europa.eu//press/pr/date/2026/html/ecb.mp261217.en.html</link><guid>x</guid><pubDate>${hoursAgo(3)}</pubDate></item>
<item><title>ECB selects design for new euro banknotes</title><link>https://www.ecb.europa.eu//press/pr/b.en.html</link><pubDate>${hoursAgo(3)}</pubDate></item>
</channel></rss>`;

const fed = `<rss version="2.0"><channel><item><title>Federal Reserve issues FOMC statement </title><link>https://www.federalreserve.gov/newsevents/pressreleases/monetary20261218a.htm</link><pubDate>${hoursAgo(4)}</pubDate><description>Federal Reserve issues FOMC statement</description></item></channel></rss>`;

const atom = `<feed xmlns="http://www.w3.org/2005/Atom"><entry><title type="html">BoJ holds rates</title><link rel="alternate" href="https://example.com/boj"/><updated>2026-12-18T10:00:00Z</updated><summary>The Bank of Japan kept rates.</summary></entry></feed>`;

const feedsOf = () => [
  { feed: { name: "Federal Reserve", onlyKeywords: false, image: "https://img/fed.png" }, items: parseFeed(fed) },
  { feed: { name: "European Central Bank", onlyKeywords: true, image: "" }, items: parseFeed(ecb) },
  { feed: { name: "FXStreet", onlyKeywords: true, image: "" }, items: parseFeed(fxstreet) },
];

test("parses RSS, decodes entities and cleans doubled slashes", () => {
  const items = parseFeed(fxstreet);
  assert.equal(items.length, 5);
  assert.equal(items[3].title, "US CPI rises 0.3%, Fed bets & US Dollar jump");
  assert.equal(items[0].summary, "Read more on https://www.fxstreet.com");
  assert.equal(parseFeed(ecb)[0].link, "https://www.ecb.europa.eu/press/pr/date/2026/html/ecb.mp261217.en.html");
  assert.equal(parseFeed(fed)[0].title, "Federal Reserve issues FOMC statement");
  assert.equal(cleanLink("https://a.com//x///y"), "https://a.com/x/y");
});

test("parses Atom feeds", () => {
  const [item] = parseFeed(atom);
  assert.equal(item.link, "https://example.com/boj");
  assert.equal(item.summary, "The Bank of Japan kept rates.");
  assert.equal(item.published.toISOString(), "2026-12-18T10:00:00.000Z");
  assert.throws(() => parseFeed("<html></html>"));
});

test("scores headlines by whole-word topic matches", () => {
  assert.equal(importance("US CPI rises, Fed bets & US Dollar jump", defaults.keywords), 3);
  assert.equal(importance("Federal Reserve issues statement", ["Fed"]), 0);
  assert.equal(importance("ECB holds interest rates, eyes rate cuts", ["interest rate", "rate cut"]), 2);
  assert.equal(importance("NZD/USD drifts", defaults.keywords), 0);
  assert.equal(hasSkipWord("Gold Price Forecast: XAU/USD", defaults.skipWords), true);
});

test("ranks fresh, relevant stories and drops old, skipped and duplicate ones", () => {
  const ranked = rankStories(feedsOf(), defaults, now);
  const titles = ranked.map((s) => s.title);
  assert.ok(titles.includes("Federal Reserve issues FOMC statement"));
  assert.ok(titles.includes("Monetary policy decisions"));
  assert.ok(!titles.some((t) => /banknotes|Forecast|NZD|Bitcoin/.test(t)));
  assert.equal(ranked.find((s) => s.feed.name === "FXStreet").title, "US CPI rises 0.3%, Fed bets & US Dollar jump");
  assert.equal(ranked.find((s) => s.feed.name === "Federal Reserve").kind, "source");
});

test("always adds official releases and spaces topic stories through the day", () => {
  const ranked = rankStories(feedsOf(), defaults, now);
  const first = chooseStories(ranked, { exists: new Set(), lastTopicAt: null, settings: defaults, now });
  assert.deepEqual(first.map((s) => s.title), ["Federal Reserve issues FOMC statement", "US CPI rises 0.3%, Fed bets & US Dollar jump"]);

  // The daily limit counts everything added in the last 24 hours.
  assert.equal(chooseStories(ranked, { exists: new Set(), lastTopicAt: null, addedLastDay: 2, settings: defaults, now }).length, 1);
  assert.equal(chooseStories(ranked, { exists: new Set(), lastTopicAt: null, addedLastDay: 3, settings: defaults, now }).length, 0);

  // An hour later (3 a day means one topic story about every 8 hours): nothing is due.
  const exists = new Set(first.map((s) => s.id));
  const soon = chooseStories(ranked, { exists, lastTopicAt: new Date(now.getTime() - 3600_000), settings: defaults, now });
  assert.equal(soon.length, 0);

  const later = chooseStories(ranked, { exists, lastTopicAt: new Date(now.getTime() - 8 * 3600_000), addedLastDay: 2, settings: defaults, now });
  assert.equal(later.length, 1);
  assert.equal(later[0].kind, "topic");

  // A quiet weekend: the newest topic story is 20 hours old. The first run still adds it.
  const quiet = rankStories([{ feed: { name: "FX", onlyKeywords: true, image: "" }, items: [{ title: "Gold ends the week higher", link: "https://x/g", published: new Date(now.getTime() - 20 * 3600_000), summary: "" }] }], defaults, now);
  assert.equal(chooseStories(quiet, { exists: new Set(), lastTopicAt: null, settings: defaults, now }).length, 1);
  assert.equal(chooseStories(quiet, { exists: new Set(), lastTopicAt: new Date(now.getTime() - 4 * 3600_000), settings: defaults, now }).length, 0);
});

test("reads the preview image and summary in any attribute order", () => {
  const html = `<head><meta content="Lagarde explains the hike &amp; answers questions." property="og:description">
  <meta property='og:image' content='/images/lagarde.jpg'><meta name="description" content="other"></head>`;
  assert.deepEqual(readMeta(html, "https://www.fxstreet.com/news/x"), { image: "https://www.fxstreet.com/images/lagarde.jpg", description: "Lagarde explains the hike & answers questions." });
  assert.equal(readMeta(`<meta property="og:image" content="http://insecure/x.jpg">`, "https://a.com").image, "");
  assert.deepEqual(readMeta("<p>none</p>", "https://a.com"), { image: "", description: "" });
});

test("builds a linked News post, falling back to the source's image", () => {
  const fedStory = rankStories(feedsOf(), defaults, now).find((s) => s.feed.name === "Federal Reserve");
  const post = toPost(fedStory, { image: "", description: "Federal Reserve issues FOMC statement" }, "News", now);
  assert.equal(post.image, "https://img/fed.png");
  assert.equal(post.excerpt, "", "a summary that repeats the headline is dropped");
  assert.equal(post.status, "published");
  assert.equal(post.auto, true);
  assert.equal(post.category, "News");
  assert.equal(post.source, "Federal Reserve");
  assert.equal(post.externalUrl, fedStory.link);
  assert.equal(summaryFor({ title: "A", summary: "Read more on https://x" }, { description: "" }), "");
});

test("ids are stable whole numbers and text is clipped at a word", () => {
  const id = storyId("https://a.com//x");
  assert.equal(id, storyId("https://a.com/x"));
  assert.ok(Number.isSafeInteger(id));
  const long = "word ".repeat(80);
  assert.ok(clip(long).length <= 221 && clip(long).endsWith("word…"));
  assert.equal(clip("short"), "short");
});

test("stored settings override the defaults", () => {
  assert.equal(withDefaults(defaults, { dailyLimit: 5, keywords: null }).dailyLimit, 5);
  assert.deepEqual(withDefaults(defaults, { keywords: null }).keywords, defaults.keywords);
});

const fedPage = `<html><head><title>FOMC statement</title></head><body>
<nav><a href="/">Home</a> <a href="/news">News</a></nav>
<div id="article"><h3 class="title">Federal Reserve issues FOMC statement</h3>
<p class="article__time">December 18, 2026</p>
<div class="col-xs-12"><p style="color:red">Recent indicators suggest that economic activity has continued to expand at a solid pace. Job gains have slowed, and the unemployment rate has edged up but remains low. Inflation has made progress toward the Committee's 2 percent objective but remains somewhat elevated.</p>
<p>In support of its goals, the Committee decided to lower the target range for the federal funds rate by 1/4 percentage point to 3-1/2 to 3-3/4 percent. See the <a href="/monetarypolicy/files/implementation.htm">implementation note</a>.</p>
<p>Voting for the monetary policy action were the Chair and eleven members of the Committee, who agreed the outlook remains uncertain and risks are roughly balanced over the coming months.</p>
<script>track()</script></div></div><footer>Board of Governors footer links and legal notices</footer></body></html>`;

test("copies an official release's text, cleaned, with links made absolute", () => {
  const html = extractArticle(fedPage, "https://www.federalreserve.gov/newsevents/pressreleases/monetary20261218a.htm");
  assert.match(html, /lower the target range for the federal funds rate/);
  assert.match(html, /href="https:\/\/www\.federalreserve\.gov\/monetarypolicy\/files\/implementation\.htm"/);
  assert.doesNotMatch(html, /style=|class=|<script|track\(|footer links|<nav/);
});

test("cuts a long release and returns nothing for a page with no article", () => {
  const long = `<html><body><main><h1>CPI</h1><pre>${"CPI line of the release with numbers 0.3 percent\n".repeat(400)}</pre></main></body></html>`;
  const html = extractArticle(long, "https://www.bls.gov/news.release/cpi.nr0.htm", 2000);
  assert.ok(html.length < 2600 && html.endsWith("…</pre>"), html.slice(-60));
  assert.equal(extractArticle("<html><body><p>Hi</p></body></html>", "https://a.com"), "");
});
