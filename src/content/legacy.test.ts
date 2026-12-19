import { describe, expect, it } from "vitest";
import { normalizeLegacy } from "./hooks";
type P = { id: number; date?: string; status?: string; publishedAt?: string };

describe("normalizeLegacy", () => {
  it("treats the old site's 'Draft' date as a real draft", () => {
    expect(normalizeLegacy({ id: 1, date: "Draft" })).toEqual({ id: 1, status: "draft" });
    expect(normalizeLegacy<P>({ id: 1, date: " draft " }).status).toBe("draft");
  });
  it("leaves real dates and published posts alone", () => {
    expect(normalizeLegacy({ id: 1, date: "Aug 10, 2026" })).toEqual({ id: 1, date: "Aug 10, 2026" });
    expect(normalizeLegacy({ id: 1, date: "Draft", status: "published" }).status).toBe("published");
    expect(normalizeLegacy<P>({ id: 1, date: "Draft", publishedAt: "2026-12-01T00:00:00Z" }).status).toBeUndefined();
  });
});
