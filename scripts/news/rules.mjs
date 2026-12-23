// Publishes firebase/firestore.rules to the live project. storage.rules is left out: the
// project's plan has no Cloud Storage, so there is nothing to publish it to.
// Run by .github/workflows/firebase-rules.yml; explained in firebase/README.md.
// This repository is public and so are its logs: never print the live rules here.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const norm = (s) => String(s || "").replace(/\r/g, "").split("\n").map((l) => l.trimEnd()).join("\n").trim();
// Comments and indentation don't change what the rules allow, so they are not compared.
const code = (s) => norm(s).split("\n").map((l) => l.replace(/(^|\s)\/\/.*$/, "").trim()).filter(Boolean).join("\n");
export const sameRules = (a, b) => code(a) === code(b);

/** Why a file must not go live, or "" when it is fine. */
export function guard(source) {
  const text = norm(source).replace(/\/\*[\s\S]*?\*\//g, " ").replace(/(^|\s)\/\/[^\n]*/g, "$1");
  const all = [...text.matchAll(/match\s+\/\{\w+=\*\*\}\s*\{([^}]*)\}/g)].map((m) => m[1].replace(/\s+/g, " ").trim());
  if (!all.length) return "the final block-everything rule is missing";
  if (all.some((b) => b !== "allow read, write: if false;")) return "the final block-everything rule is open";
  for (const m of text.matchAll(/allow\s+([a-z, ]+?)\s*(?::\s*if\s+true\s*)?;/g)) {
    if (/\b(write|update|delete)\b/.test(m[1])) return "a rule lets anyone change data";
  }
  return "";
}

/**
 * same     live already matches this repository
 * publish  safe to publish
 * differs  live is not a version from this repository, or this run may only compare
 */
export function decide({ live, repo, history, changed, force }) {
  if (sameRules(live, repo)) return "same";
  if (force) return "publish";
  return changed && history.some((h) => sameRules(h, live)) ? "publish" : "differs";
}

const git = (...args) => execFileSync("git", args, { cwd: fileURLToPath(new URL("../..", import.meta.url)), encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
const history = (path) => git("log", "--format=%H", "--", path).trim().split("\n").filter(Boolean)
  .flatMap((sha) => { try { return [git("show", `${sha}:${path}`)]; } catch { return []; } });
function changedInPush(path) {
  const { BEFORE_SHA: a, AFTER_SHA: b } = process.env;
  if (!a || !b || /^0+$/.test(a)) return false;
  try { return git("diff", "--name-only", a, b, "--", path).trim() !== ""; } catch { return false; }
}

export async function run(api, { force = false, log = console.log, files } = {}) {
  let ok = true;
  for (const f of files) {
    try {
      const verdict = decide({ live: await f.read(api), repo: f.repo, history: f.history, changed: f.changed, force });
      if (verdict === "same") { log(`${f.name}: live rules match GitHub.`); continue; }
      if (verdict === "differs") { ok = false; log(`${f.name}: live rules are different from GitHub. Nothing was changed.`); continue; }
      const bad = guard(f.repo);
      if (bad) { ok = false; log(`${f.name}: not published, ${bad}.`); continue; }
      await f.publish(api, f.repo);
      if (!sameRules(await f.read(api), f.repo)) throw new Error("the live rules did not change");
      log(`${f.name}: published.`);
    } catch (e) {
      ok = false;
      log(`${f.name}: not published. ${String(e.code || "")} ${String(e.message || e).split("\n")[0].slice(0, 200)}`);
    }
  }
  return ok;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const key = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!key) { console.log("The FIREBASE_SERVICE_ACCOUNT secret is missing."); process.exit(1); }
  const { initializeApp, cert } = await import("firebase-admin/app");
  const { getSecurityRules } = await import("firebase-admin/security-rules");
  const env = readFileSync(new URL("../../.env", import.meta.url), "utf8");
  const value = (k) => env.match(new RegExp(`^${k}=(.*)$`, "m"))?.[1].trim();
  const account = JSON.parse(key);
  if (account.project_id !== value("VITE_FIREBASE_PROJECT_ID")) { console.log("The key belongs to another Firebase project. Nothing was changed."); process.exit(1); }
  initializeApp({ credential: cert(account) });
  const file = (name, path, read, publish) => ({ name, repo: readFileSync(new URL(`../../${path}`, import.meta.url), "utf8"), history: history(path), changed: changedInPush(path), read, publish });
  const text = (set) => set.source.map((s) => s.content).join("\n");
  const ok = await run(getSecurityRules(), {
    force: process.env.PUBLISH === "true",
    files: [
      file("Firestore", "firebase/firestore.rules", async (a) => text(await a.getFirestoreRuleset()), (a, s) => a.releaseFirestoreRulesetFromSource(s)),
    ],
  });
  process.exit(ok ? 0 : 1);
}
