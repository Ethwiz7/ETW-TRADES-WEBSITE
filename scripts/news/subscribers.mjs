/* Sends the newsletter list to the server that emails it, and removes people
   who unsubscribed. Run by .github/workflows/newsletter-subscribers.yml.
   GitHub signs the request (OIDC), so there is no password to set up.
   Needs FIREBASE_SERVICE_ACCOUNT, the same secret the market news job uses. */
import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

const API = "https://api.etwiz.space/api/etwtrades/sync";

async function main() {
  const { FIREBASE_SERVICE_ACCOUNT: key, ACTIONS_ID_TOKEN_REQUEST_URL: url, ACTIONS_ID_TOKEN_REQUEST_TOKEN: bearer } = process.env;
  if (!key) throw new Error("FIREBASE_SERVICE_ACCOUNT secret is not set. See the README.");
  initializeApp({ credential: cert(JSON.parse(key)) });
  const list = getFirestore().collection("newsletterSubscribers");
  const subscribers = (await list.get()).docs.map((d) => ({ id: d.id, email: d.get("email"), joinedAt: d.get("joinedAt") }));

  const id = await fetch(`${url}&audience=etw-trades-newsletter`, { headers: { authorization: `Bearer ${bearer}` } });
  if (!id.ok) throw new Error(`GitHub didn't sign the request: HTTP ${id.status}`);
  const res = await fetch(API, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${(await id.json()).value}` },
    body: JSON.stringify({ subscribers }),
    signal: AbortSignal.timeout(60_000),
  });
  if (!res.ok) throw new Error(`Newsletter server: HTTP ${res.status} ${(await res.text()).slice(0, 200)}`);
  const out = await res.json();

  // Only ids that are really on the list are ever deleted.
  const known = new Set(subscribers.map((s) => s.id));
  const gone = (out.remove ?? []).filter((x) => known.has(x));
  for (const docId of gone) await list.doc(docId).delete();
  console.log(`${out.subscribers} subscribers: ${out.added} new, ${gone.length} unsubscribed.`);
}

main().catch((err) => {
  console.error(err.message);
  process.exitCode = 1;
});
