import { describe, expect, it } from "vitest";
import { img } from "./image";
import { safeHtml } from "./format";

const raw = "https://res.cloudinary.com/yy4rtegv/image/upload/v1787431840/etw-trades/education/bz11.png";

describe("img", () => {
  it("asks Cloudinary for a resized, compressed copy", () => {
    expect(img(raw, 640)).toBe("https://res.cloudinary.com/yy4rtegv/image/upload/f_auto,q_auto,c_limit,w_640/v1787431840/etw-trades/education/bz11.png");
  });
  it("leaves other hosts and already-transformed links alone", () => {
    expect(img("/brand/logo-mark.png", 64)).toBe("/brand/logo-mark.png");
    const done = img(raw, 640);
    expect(img(done, 1200)).toBe(done);
  });
});

describe("article clean-up", () => {
  it("drops pasted fonts and sizes, and lazy-loads resized images", () => {
    const out = safeHtml(`<h4 style="font-family: Arial">Bullish IFVG</h4><p><font face="Arial">Text</font></p><img src="${raw}" width="900">`);
    expect(out).not.toMatch(/style=|font-family|<font|width=/);
    expect(out).toContain("<h4>Bullish IFVG</h4>");
    expect(out).toContain('loading="lazy"');
    expect(out).toContain("w_1400");
  });
});

import { hostOf } from "./linkPreview";
describe("hostOf", () => {
  it("names the site an article lives on", () => {
    expect(hostOf("https://www.etwjournal.com/blog/how-to")).toBe("etwjournal.com");
    expect(hostOf("etwiz.space/post")).toBe("etwiz.space");
    expect(hostOf("not a url")).toBe("");
  });
});
