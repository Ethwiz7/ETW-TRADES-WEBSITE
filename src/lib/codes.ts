import { JOURNAL_ID, type Broker, type PropFirmSettings } from "@/content/types";

export type Code = { id: string; name: string; logo: string; code: string; offer: string; url: string };

const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const nice = (s: string) => (s === s.toUpperCase() ? s.toLowerCase().replace(/\b[a-z]/g, (c) => c.toUpperCase()) : s);
const expired = (d: string) => Boolean(d) && new Date(d).getTime() < Date.now() - 86_400_000;
const percent = (s = "") => s.match(/(?:up to )?\d{1,2}% off/i)?.[0] ?? "";

/** Our discount codes, read from Partners and Promotion firms in the admin, so a change there shows everywhere. ETW Journal comes first. */
export function ourCodes(promos: Pick<PropFirmSettings, "firms" | "cards">, brokers: Broker[]): Code[] {
  const list = promos.firms.map((f) => {
    const b = brokers.find((x) => key(x.name) === key(f.name)), journal = f.id === JOURNAL_ID;
    const code = f.promoCode || promos.cards.find((c) => c.firmId === f.id && c.promoCode && !expired(c.expiry))?.promoCode || b?.code || "";
    let url = f.ctaUrl || b?.url || "";
    // ETW Journal's page applies a code it finds in the link.
    if (journal && url && code && !url.includes("?")) url = `${url.replace(/\/$/, "")}/?code=${encodeURIComponent(code)}`;
    return { id: f.id, name: f.name, logo: f.logoUrl || b?.image || "", code, url, offer: b?.offer || percent(b?.note) || percent(f.note) || (journal ? "Lower price on every plan" : "") };
  });
  for (const b of brokers) if (b.code && !list.some((c) => key(c.name) === key(b.name))) list.push({ id: String(b.id), name: nice(b.name), logo: b.image || "", code: b.code, url: b.url || "", offer: b.offer || percent(b.note) });
  return list.filter((c) => c.code).sort((a, b) => Number(b.id === JOURNAL_ID) - Number(a.id === JOURNAL_ID));
}

/** Splits a lesson where "[codes]" stands on a line of its own. */
export const splitCodes = (html: string) => html.split(/<p[^>]*>\s*\[codes\]\s*<\/p>/i);
