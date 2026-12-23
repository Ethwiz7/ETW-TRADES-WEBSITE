import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { decide, guard, run } from "./rules.mjs";

const read = (f) => readFileSync(new URL(`../../firebase/${f}`, import.meta.url), "utf8");
const FS = read("firestore.rules");

test("the files in this repository pass the guard", () => {
  assert.equal(guard(FS), "");
  assert.equal(guard(read("storage.rules")), "");
});
test("the guard refuses open or unfinished files", () => {
  assert.match(guard(FS.replace(/match \/\{document=\*\*\} \{[^}]*\}/, "")), /missing/);
  assert.match(guard(FS.replace("allow read, write: if false", "allow read, write: if true")), /open/);
  assert.match(guard(FS.replace("allow write: if isAdmin()", "allow write: if true")), /anyone/);
  assert.match(guard(FS.replace("allow write: if isAdmin()", "allow write")), /anyone/);
});
test("publishes only a changed file over a version from this repository", () => {
  const c = { live: "v1", repo: "v2", history: ["v2", "v1"], changed: true, force: false };
  assert.equal(decide(c), "publish");
  assert.equal(decide({ ...c, changed: false }), "differs");
  assert.equal(decide({ ...c, live: "edited in the console" }), "differs");
  assert.equal(decide({ ...c, live: "edited in the console", force: true }), "publish");
  assert.equal(decide({ ...c, live: "// another comment\r\n  v2\r\n" }), "same");
  assert.equal(decide({ ...c, live: "v2 'https://a.b'", repo: "v2 'https://a.c'" }), "differs");
});

const file = (o = {}) => { const s = { live: "old", ...o }; return { s, f: { name: "F", repo: FS, history: [FS, "old"], changed: true, read: async () => s.live, publish: async (_, t) => { if (o.fail) throw new Error("Compilation error"); s.live = t; }, ...o.f } }; };
test("a run publishes, and never logs the live rules", async () => {
  const { s, f } = file(); const out = [];
  assert.equal(await run({}, { files: [f], log: (l) => out.push(l) }), true);
  assert.equal(s.live, FS);
  const d = file({ live: "secret console edit" });
  assert.equal(await run({}, { files: [d.f], log: (l) => out.push(l) }), false);
  assert.equal(d.s.live, "secret console edit");
  assert.ok(!out.join().includes("secret console edit"));
});
test("a rejected or open file leaves the live rules alone, even when forced", async () => {
  const log = () => {};
  const a = file({ fail: true }); assert.equal(await run({}, { files: [a.f], log }), false); assert.equal(a.s.live, "old");
  const b = file({ f: { repo: FS.replace("if false", "if true") } }); assert.equal(await run({}, { files: [b.f], log, force: true }), false); assert.equal(b.s.live, "old");
});
