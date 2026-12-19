import { parseFeed, readMeta } from "./lib.mjs";
const UA = "Mozilla/5.0 (compatible; ETWTradesNews/1.0; +https://ethwiz.it.com)";
const urls = process.argv.slice(2);
for (const url of urls) {
  try {
    const res = await fetch(url, { headers: { "user-agent": UA }, signal: AbortSignal.timeout(15000) });
    const body = await res.text();
    if (!res.ok) { console.log(`RESULT ${res.status} ${url}`); continue; }
    const items = parseFeed(body);
    const first = items[0];
    let meta = {};
    if (first) { try { const r = await fetch(first.link, { headers: { "user-agent": UA }, signal: AbortSignal.timeout(15000) }); meta = r.ok ? readMeta(await r.text(), first.link) : { status: r.status }; } catch (e) { meta = { err: e.message }; } }
    const fresh = items.filter((i) => i.published && Date.now() - i.published < 86400e3).length;
    console.log(`RESULT 200 ${url} items=${items.length} fresh24h=${fresh} first="${first?.title}" summary=${!!first?.summary} meta=${JSON.stringify(meta).slice(0, 160)}`);
  } catch (e) { console.log(`RESULT ERR ${url} ${e.message}`); }
}
