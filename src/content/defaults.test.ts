import { describe, expect, it } from "vitest";
import { defaults, withDefaults } from "./defaults";
import { missingRequired, setPath } from "@/admin/schema";

describe("withDefaults", () => {
  it("keeps stored values and fills in anything missing", () => {
    const merged = withDefaults("homepage", { hero: "Stored headline" });
    expect(merged.hero).toBe("Stored headline");
    expect(merged.sections).toEqual(defaults.homepage.sections);
  });
  it("adds the YouTube section to home pages saved before it existed, and keeps it off once hidden", () => {
    const old = [{ key: "routes", enabled: true }, { key: "books", enabled: false }] as const;
    expect(withDefaults("homepage", { sections: [...old] }).sections).toEqual([old[0], { key: "youtube", enabled: true }, old[1]]);
    const hidden = [{ key: "youtube", enabled: false }, ...old] as const;
    expect(withDefaults("homepage", { sections: [...hidden] }).sections).toEqual(hidden);
  });
  it("merges nested objects one level deep, so old documents keep working", () => {
    const merged = withDefaults("mentorship", { section: { title: "Old title" } } as never);
    expect(merged.section.title).toBe("Old title");
    expect(merged.section.subtitle).toBe(defaults.mentorship.section.subtitle);
    expect(merged.form.questions.length).toBeGreaterThan(0);
  });
  it("uses the defaults when nothing is stored", () => {
    expect(withDefaults("telegram", null)).toEqual(defaults.telegram);
  });
});

describe("admin form helpers", () => {
  it("sets nested values without touching siblings", () => {
    expect(setPath({ a: { b: 1, c: 2 } }, "a.b", 5)).toEqual({ a: { b: 5, c: 2 } });
  });
  it("names the first empty required field, including empty rich text", () => {
    const fields = [{ type: "text", key: "title", label: "Title", required: true }, { type: "richtext", key: "content", label: "Article", required: true }] as const;
    expect(missingRequired([...fields], { title: "", content: "x" })).toBe("Title");
    expect(missingRequired([...fields], { title: "T", content: "<p></p>" })).toBe("Article");
    expect(missingRequired([...fields], { title: "T", content: "<p>Body</p>" })).toBeNull();
  });
});
