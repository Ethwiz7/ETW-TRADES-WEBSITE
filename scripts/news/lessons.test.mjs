import { test } from "node:test";
import assert from "node:assert/strict";
import { fillPartner, filesLive, hasPartner, newLesson, plan, planPictures } from "./lessons.mjs";

const u = { titleIncludes: "NAS100", skipIfIncludes: "/clip.mp4", insertBefore: "<h2>Next</h2>", html: ["<p>new</p>", '<video src="/clip.mp4"></video>'], image: "/a.webp" };
const lesson = { title: "nas100 breakdown", content: "<p>mine</p><h2>Next</h2><p>end</p>", image: "old" };

test("adds the passage in place and keeps the rest", () => {
  const p = plan(lesson, u);
  assert.equal(p.content, '<p>mine</p><p>new</p><video src="/clip.mp4"></video><h2>Next</h2><p>end</p>');
  assert.deepEqual(Object.keys(p).sort(), ["content", "image"]);
  assert.deepEqual(plan({ ...lesson, ...p, image: "changed in the admin" }, u), {});
});
test("stops rather than guess", () => {
  assert.throws(() => plan(undefined, u), /not found/);
  assert.throws(() => plan({ ...lesson, title: "Order blocks" }, u), /another title/);
  assert.throws(() => plan({ ...lesson, content: "<p>rewritten</p>" }, u), /exactly once/);
});
test("a page served in place of a missing file does not count as live", async () => {
  const get = (type) => async () => ({ headers: new Headers({ "content-type": type }) });
  assert.equal(await filesLive("", ["/a"], { tries: 1, get: get("text/html") }), false);
  assert.equal(await filesLive("", ["/a"], { tries: 1, get: get("video/mp4") }), true);
});
test("a new lesson sits before its neighbour and in the same topic", () => {
  const c = { id: "17", lesson: { title: "New", category: "x", status: "published" }, html: ["<p>one two</p>", "<p>three</p>"] };
  assert.deepEqual(newLesson(c, { order: 3, category: "Fractal model" }), { id: 17, title: "New", category: "Fractal model", status: "published", content: "<p>one two</p><p>three</p>", minutes: 1, order: 2.5 });
  assert.equal("order" in newLesson(c, undefined), false);
  assert.equal(newLesson(c, undefined).category, "x");
});
test("card pictures: keeps the old one, stops on a wrong or missing lesson", () => {
  const c = { pictures: [{ id: "1", titleIncludes: "fvg", image: "/n.webp" }] };
  assert.deepEqual(planPictures(c, { 1: { title: "BULLISH FVG", image: "old" } }), [{ id: "1", image: "/n.webp", before: "old" }]);
  assert.throws(() => planPictures(c, { 1: { title: "AMD" } }), /another title/);
  assert.throws(() => planPictures(c, {}), /not found/);
});
test("a partner already listed is not added twice", () => {
  const p = { id: 5, name: "FUNDED TRADER MARKETS", url: "https://x/ref/a" };
  assert.equal(hasPartner([{ id: 1, name: "FUNDEDNEXT", url: "https://y" }], p), false);
  assert.equal(hasPartner([{ id: 2, name: "Funded Trader Markets ", url: "" }], p), true);
  assert.equal(hasPartner([{ id: 3, name: "FTM", url: "https://x/ref/a" }], p), true);
});
test("a partner update fills empty fields only, on the right partner", () => {
  const u = { nameIncludes: "Funded Trader", set: { offer: "Up to 75% off" } };
  assert.deepEqual(fillPartner({ name: "FUNDED TRADER MARKETS" }, u), { offer: "Up to 75% off" });
  assert.deepEqual(fillPartner({ name: "FUNDED TRADER MARKETS", offer: "mine" }, u), {});
  assert.throws(() => fillPartner({ name: "PEPPERSTONE" }, u), /another name/);
  assert.throws(() => fillPartner(undefined, u), /not found/);
});
