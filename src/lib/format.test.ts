import { describe, expect, it } from "vitest";
import { externalHref, formatDate, readingMinutes, safeHtml, slugify, youtubeEmbed } from "./format";

describe("safeHtml", () => {
  it("strips scripts and inline handlers", () => {
    const out = safeHtml('<p onclick="x()">Hi</p><script>alert(1)</script><img src=x onerror="y()">');
    expect(out).not.toMatch(/script|onclick|onerror/);
    expect(out).toContain("<p>Hi</p>");
  });
  it("opens outside links in a new tab and fixes links typed without https", () => {
    const out = safeHtml('<a href="example.com">a</a><a href="/education">b</a>');
    expect(out).toContain('href="https://example.com" target="_blank" rel="noopener noreferrer"');
    expect(out).toContain('<a href="/education">b</a>');
  });
  it("keeps YouTube embeds and drops other iframes", () => {
    expect(safeHtml('<iframe src="https://www.youtube-nocookie.com/embed/abc"></iframe>')).toContain("iframe");
    expect(safeHtml('<iframe src="https://evil.example/x"></iframe>')).not.toContain("iframe");
  });
});

describe("safeHtml clips", () => {
  it("keeps the site's own clips, with controls and no autoplay", () => {
    const out = safeHtml('<video src="/lessons/a.mp4" poster="/lessons/a.jpg" autoplay loop onplay="x()"></video>');
    expect(out).toContain('src="/lessons/a.mp4"');
    expect(out).toMatch(/controls/);
    expect(out).not.toMatch(/autoplay|loop|onplay/);
  });
  it("drops clips from other sites", () => {
    for (const src of ["https://evil.example/a.mp4", "//evil.example/a.mp4"]) expect(safeHtml(`<video src="${src}"></video>`)).not.toContain("video");
  });
});

describe("helpers", () => {
  it("works out reading time, never below a minute", () => {
    expect(readingMinutes("")).toBe(1);
    expect(readingMinutes(`<p>${"word ".repeat(660)}</p>`)).toBe(3);
  });
  it("reads every common YouTube link format", () => {
    for (const url of ["https://www.youtube.com/watch?v=abcdefghijk", "https://youtu.be/abcdefghijk", "https://www.youtube.com/shorts/abcdefghijk"]) {
      expect(youtubeEmbed(url)).toBe("https://www.youtube-nocookie.com/embed/abcdefghijk");
    }
    expect(youtubeEmbed("https://vimeo.com/1")).toBeNull();
  });
  it("keeps older ready-made date labels as they are", () => {
    expect(formatDate("Aug 10, 2026")).toBe("10 Aug 2026");
    expect(formatDate("Draft")).toBe("Draft");
  });
  it("normalises links and slugs", () => {
    expect(externalHref("t.me/x")).toBe("https://t.me/x");
    expect(externalHref("/#books")).toBe("/#books");
    expect(slugify("FundedNext Stellar!")).toBe("fundednext-stellar");
  });
});

describe("safeHtml blocks script links", () => {
  it("removes javascript: hrefs", () => {
    expect(safeHtml('<a href="javascript:alert(1)">x</a>')).not.toContain("javascript");
  });
});
