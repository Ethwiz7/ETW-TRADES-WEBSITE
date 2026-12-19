import { useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { useContentMutations, useSettings } from "@/content/hooks";
import type { SettingsKey, SettingsMap } from "@/content/types";
import { FieldList } from "./Fields";
import type { Field } from "./schema";

/** Top-level keys a form edits, so saving never overwrites fields managed elsewhere. */
function topKeys(fields: Field[]): string[] {
  return [...new Set(fields.flatMap((f) => (f.type === "group" ? topKeys(f.fields) : [f.key.split(".")[0]])))];
}

/** One settings document, edited as a form with a sticky save bar. */
export function SettingsForm<K extends SettingsKey>({ settingsKey, title, description, fields, viewUrl }: { settingsKey: K; title: string; description?: string; fields: Field[]; viewUrl?: string }) {
  const { data, isLoading } = useSettings(settingsKey);
  const { saveSettings } = useContentMutations();
  const [value, setValue] = useState<SettingsMap[K]>(data);
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const keys = topKeys(fields);
  const pick = (o: unknown) => JSON.stringify(keys.map((k) => (o as Record<string, unknown>)[k]));
  const dirty = pick(value) !== pick(data);

  useEffect(() => {
    if (!isLoading && !loaded) {
      setValue(data);
      setLoaded(true);
    }
  }, [isLoading, loaded, data]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  async function save() {
    setBusy(true);
    try {
      const edited = Object.fromEntries(keys.map((k) => [k, (value as Record<string, unknown>)[k]]));
      const next = { ...data, ...edited } as SettingsMap[K];
      await saveSettings(settingsKey, next);
      setValue(next);
      toast.success("Saved. The site is updated.");
    } catch (error) {
      toast.error(`Couldn't save: ${(error as Error).message}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="pb-28">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-[2.4rem] font-semibold text-navy">{title}</h1>
          {description && <p className="mt-1 max-w-2xl text-muted">{description}</p>}
        </div>
        {viewUrl && <a href={viewUrl} target="_blank" rel="noopener noreferrer" className="btn-line btn-sm shrink-0 text-navy">View on site<ExternalLink size={15} /></a>}
      </div>
      <div className="mt-8 max-w-3xl">
        {isLoading ? <p className="text-muted">Loading…</p> : <FieldList fields={fields} value={value as Record<string, unknown>} onChange={(v) => setValue(v as SettingsMap[K])} />}
      </div>
      <div className={`fixed right-0 bottom-0 left-0 z-20 border-t border-line bg-white/95 backdrop-blur transition-transform lg:left-[264px] ${dirty ? "translate-y-0" : "translate-y-full"}`} aria-hidden={!dirty}>
        <div className="flex max-w-[calc(48rem+4rem)] items-center gap-3 px-5 py-3.5 sm:px-8">
          <p className="flex-1 text-sm font-medium">You have unsaved changes</p>
          <button className="btn-ghost" onClick={() => setValue(data)} disabled={busy} tabIndex={dirty ? 0 : -1}>Discard</button>
          <button className="btn-navy" onClick={save} disabled={busy} tabIndex={dirty ? 0 : -1}>{busy ? "Saving…" : "Save changes"}</button>
        </div>
      </div>
    </div>
  );
}
