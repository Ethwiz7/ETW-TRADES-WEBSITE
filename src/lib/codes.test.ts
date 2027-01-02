import { describe, expect, it } from "vitest";
import type { Broker, Firm, PromoCard } from "@/content/types";
import { ourCodes, splitCodes } from "./codes";

const firm = (o: Partial<Firm>) => ({ id: "", name: "", logoUrl: "", note: "", ctaLabel: "", ctaUrl: "", promoCode: "", ...o }) as Firm;
const card = (o: Partial<PromoCard>) => ({ id: "c", firmId: "", category: "", title: "", imageUrl: "", expiry: "", promoCode: "", linkUrl: "", ...o }) as PromoCard;
const broker = (o: object) => o as Broker;

describe("our codes", () => {
  const promos = { firms: [firm({ id: "fundednext", name: "FundedNext", promoCode: "AAA", ctaUrl: "https://f/?r=1" }), firm({ id: "etw-journal", name: "ETW Journal", ctaUrl: "https://j.space" })], cards: [card({ firmId: "etw-journal", promoCode: "OLD", expiry: "2020-01-01" }), card({ firmId: "etw-journal", promoCode: "JJJ" })] };
  const brokers = [broker({ id: 1, name: "PEPPERSTONE", url: "https://p" }), broker({ id: 2, name: "FUNDEDNEXT", note: "Get 30% off any account with the code AAA" }), broker({ id: 3, name: "FUNDED TRADER MARKETS", code: "TTT", offer: "Up to 75% off", url: "https://t" })];
  const list = ourCodes(promos, brokers);
  it("lists each code once, ETW Journal first, and leaves out partners without one", () => expect(list.map((c) => [c.name, c.code])).toEqual([["ETW Journal", "JJJ"], ["FundedNext", "AAA"], ["Funded Trader Markets", "TTT"]]));
  it("takes the offer from what the admin wrote", () => expect(list.map((c) => c.offer)).toEqual(["Lower price on every plan", "30% off", "Up to 75% off"]));
  it("puts the code in ETW Journal's link only", () => expect(list.map((c) => c.url)).toEqual(["https://j.space/?code=JJJ", "https://f/?r=1", "https://t"]));
  it("splits only on a line of its own", () => {
    expect(splitCodes("<p>a</p><p> [codes] </p><p>b</p>")).toEqual(["<p>a</p>", "<p>b</p>"]);
    expect(splitCodes("<p>see [codes] here</p>")).toHaveLength(1);
  });
});
