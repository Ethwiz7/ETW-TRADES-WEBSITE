/* Field definitions drive every admin form, so adding a field to the site
   means adding one line here rather than building a new screen. */

export type Field =
  | { type: "text" | "textarea" | "url" | "email"; key: string; label: string; hint?: string; required?: boolean; placeholder?: string; wide?: boolean }
  | { type: "number"; key: string; label: string; hint?: string; min?: number; max?: number; step?: number; suffix?: string }
  | { type: "toggle"; key: string; label: string; hint?: string }
  | { type: "select"; key: string; label: string; hint?: string; options: Option[] | ((ctx: FieldContext) => Option[]); allowCustom?: boolean }
  | { type: "date"; key: string; label: string; hint?: string }
  | { type: "color"; key: string; label: string; hint?: string }
  | { type: "image"; key: string; label: string; hint?: string; folder?: string; aspect?: string }
  | { type: "file"; key: string; label: string; hint?: string; folder: string; accept: string; nameKey: string; sizeKey: string }
  | { type: "richtext"; key: string; label: string; hint?: string; required?: boolean }
  | { type: "list"; key: string; label: string; hint?: string; placeholder?: string; chips?: boolean }
  | { type: "repeater"; key: string; label: string; hint?: string; itemLabel: string; titleKey: string; fields: Field[]; newItem: () => Record<string, unknown> }
  | { type: "linkImport"; key: string; label: string; hint?: string; required?: boolean }
  | { type: "group"; label: string; hint?: string; fields: Field[] };

export type Option = string | { value: string; label: string };
export type FieldContext = { root: Record<string, unknown> };

export function getPath(obj: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((o, k) => (o == null ? undefined : (o as Record<string, unknown>)[k]), obj);
}

export function setPath<T extends Record<string, unknown>>(obj: T, path: string, value: unknown): T {
  const [head, ...rest] = path.split(".");
  if (!rest.length) return { ...obj, [head]: value };
  const child = (obj[head] as Record<string, unknown> | undefined) ?? {};
  return { ...obj, [head]: setPath(child, rest.join("."), value) };
}

/** Returns the label of the first required field left empty, if any. */
export function missingRequired(fields: Field[], value: Record<string, unknown>): string | null {
  for (const f of fields) {
    if (f.type === "group") {
      const inner = missingRequired(f.fields, value);
      if (inner) return inner;
    } else if ("required" in f && f.required) {
      const v = getPath(value, f.key);
      if (v === undefined || v === null || String(v).trim() === "" || (f.type === "richtext" && String(v).replace(/<[^>]+>/g, "").trim() === "")) return f.label;
    }
  }
  return null;
}

export const uid = (prefix = "") => `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
