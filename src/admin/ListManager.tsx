import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, ChevronUp, ExternalLink, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { FieldList } from "./Fields";
import { missingRequired, type Field } from "./schema";

type Obj = Record<string, unknown>;

export type Row = { title: string; subtitle?: string; image?: string; status?: "draft" | "published" | "expired"; meta?: string };

export type ListConfig<T extends Obj> = {
  title: string;
  description?: string;
  singular: string;
  fields: Field[] | ((item: T) => Field[]);
  row: (item: T) => Row;
  newItem: () => T;
  /** Extra "add" buttons, e.g. "Add a link" next to "New post". */
  extraNew?: { label: string; newItem: () => T }[];
  /** Posts and lessons can be kept as drafts. */
  draftable?: boolean;
  prepare?: (item: T, previous?: T) => T;
  viewUrl?: (item: T) => string | null;
  emptyText?: string;
};

export type ListSource<T extends Obj> = {
  items: T[];
  loading: boolean;
  key: (item: T) => string;
  save: (item: T, previous?: T) => Promise<void>;
  remove: (item: T) => Promise<void>;
  move?: (from: number, to: number) => Promise<void>;
};

export function ListManager<T extends Obj>({ config, source }: { config: ListConfig<T>; source: ListSource<T> }) {
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<{ item: T; isNew: boolean } | null>(null);
  const q = query.trim().toLowerCase();
  const rows = useMemo(
    () => source.items.map((item, index) => ({ item, index, row: config.row(item) })).filter(({ row }) => !q || `${row.title} ${row.subtitle ?? ""} ${row.meta ?? ""}`.toLowerCase().includes(q)),
    [source.items, q, config],
  );

  async function remove(item: T) {
    const title = config.row(item).title || `this ${config.singular}`;
    if (!window.confirm(`Delete "${title}"? It disappears from the site straight away.`)) return;
    try {
      await source.remove(item);
      toast.success(`Deleted "${title}"`, {
        action: { label: "Undo", onClick: () => source.save(item).then(() => toast.success("Restored")).catch(() => toast.error("Couldn't restore it. Add it again by hand.")) },
        duration: 8000,
      });
    } catch (error) {
      toast.error(`Couldn't delete: ${(error as Error).message}`);
    }
  }

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-[2.4rem] font-semibold text-navy">{config.title}</h1>
          {config.description && <p className="mt-1 max-w-2xl text-muted">{config.description}</p>}
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          {config.extraNew?.map((x) => <button key={x.label} className="btn-soft" onClick={() => setEditing({ item: x.newItem(), isNew: true })}><Plus size={18} />{x.label}</button>)}
          <button className="btn-amber" onClick={() => setEditing({ item: config.newItem(), isNew: true })}><Plus size={18} />New {config.singular}</button>
        </div>
      </div>

      {source.items.length > 5 && (
        <label className="relative mt-6 block max-w-sm">
          <span className="sr-only">Search</span>
          <Search size={17} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
          <input type="search" className="field pl-10" placeholder={`Search ${config.title.toLowerCase()}`} value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
      )}

      <div className="panel mt-6 overflow-hidden">
        {source.loading && <p className="p-6 text-muted">Loading…</p>}
        {!source.loading && !source.items.length && (
          <div className="px-6 py-14 text-center">
            <p className="font-display text-xl font-semibold text-navy">No {config.title.toLowerCase()} yet</p>
            <p className="mx-auto mt-1 max-w-md text-muted">{config.emptyText ?? `Add your first ${config.singular} and it appears on the site as soon as you save.`}</p>
            <button className="btn-navy mt-5" onClick={() => setEditing({ item: config.newItem(), isNew: true })}><Plus size={17} />New {config.singular}</button>
          </div>
        )}
        {!source.loading && source.items.length > 0 && !rows.length && <p className="p-6 text-muted">Nothing matches "{query}".</p>}
        <ul className="divide-y divide-line">
          {rows.map(({ item, index, row }) => {
            const url = config.viewUrl?.(item);
            return (
              <li key={source.key(item)} className="group flex items-center gap-4 px-4 py-3 hover:bg-paper/60 sm:px-5">
                {row.image !== undefined && (row.image ? <img src={row.image} alt="" className="h-12 w-16 shrink-0 rounded-md object-cover ring-1 ring-line" /> : <span className="h-12 w-16 shrink-0 rounded-md bg-paper ring-1 ring-line" />)}
                <button className="min-w-0 flex-1 text-left" onClick={() => setEditing({ item, isNew: false })}>
                  <span className="flex items-center gap-2">
                    <span className="truncate font-semibold text-ink group-hover:text-navy">{row.title || "Untitled"}</span>
                    {row.status === "draft" && <span className="shrink-0 rounded-full bg-amber/25 px-2 py-0.5 text-xs font-semibold text-navy-deep">Draft</span>}
                    {row.status === "expired" && <span className="shrink-0 rounded-full bg-loss/12 px-2 py-0.5 text-xs font-semibold text-loss">Expired</span>}
                  </span>
                  {(row.subtitle || row.meta) && <span className="block truncate text-sm text-muted">{[row.subtitle, row.meta].filter(Boolean).join(", ")}</span>}
                </button>
                <div className="flex shrink-0 items-center">
                  {source.move && !q && (
                    <>
                      <button className="btn-ghost p-2 disabled:opacity-25" disabled={index === 0} onClick={() => source.move!(index, index - 1)} aria-label="Move up"><ChevronUp size={17} /></button>
                      <button className="btn-ghost p-2 disabled:opacity-25" disabled={index === source.items.length - 1} onClick={() => source.move!(index, index + 1)} aria-label="Move down"><ChevronDown size={17} /></button>
                    </>
                  )}
                  {url && row.status !== "draft" && <a href={url} target="_blank" rel="noopener noreferrer" className="btn-ghost hidden p-2 sm:inline-flex" aria-label="View on site" title="View on site"><ExternalLink size={17} /></a>}
                  <button className="btn-ghost p-2" onClick={() => setEditing({ item, isNew: false })} aria-label="Edit" title="Edit"><Pencil size={17} /></button>
                  <button className="btn-ghost p-2 text-loss" onClick={() => remove(item)} aria-label="Delete" title="Delete"><Trash2 size={17} /></button>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {editing && (
        <Editor
          key={source.key(editing.item)}
          config={config}
          initial={editing.item}
          isNew={editing.isNew}
          onClose={() => setEditing(null)}
          onSave={async (item, previous) => {
            await source.save(item, previous);
            setEditing({ item, isNew: false });
          }}
          onDelete={editing.isNew ? undefined : async () => { await remove(editing.item); setEditing(null); }}
        />
      )}
    </div>
  );
}

function Editor<T extends Obj>({ config, initial, isNew, onClose, onSave, onDelete }: {
  config: ListConfig<T>; initial: T; isNew: boolean; onClose: () => void; onSave: (item: T, previous?: T) => Promise<void>; onDelete?: () => Promise<void>;
}) {
  const [value, setValue] = useState<T>(initial);
  const [saved, setSaved] = useState<T>(initial);
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const dirty = JSON.stringify(value) !== JSON.stringify(saved) || isNew;

  // A plain overlay rather than a native modal <dialog>, so save messages
  // (rendered by the toaster) stay visible above it.
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>("input, textarea, select, [contenteditable]")?.focus();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
      previous?.focus();
    };
  }, []);

  // Warn before leaving the page with unsaved work.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  // Escape closes the editor wherever focus is (it can land on <body> after saving).
  const closeRef = useRef(() => {});
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !e.defaultPrevented && closeRef.current();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function requestClose() {
    if (dirty && !isNewAndEmpty(value, initial) && !window.confirm("Close without saving? Your changes will be lost.")) return;
    onClose();
  }

  closeRef.current = requestClose;

  async function save(status?: "draft" | "published") {
    let next = (status ? { ...value, status } : value) as T;
    if (status !== "draft") {
      const missing = missingRequired(fieldsFor(config, next), next);
      if (missing) return toast.error(`Fill in "${missing}" before saving.`);
    } else if (!String(next.title ?? "").trim()) {
      return toast.error("Give it a title before saving the draft.");
    }
    next = config.prepare ? config.prepare(next, isNew ? undefined : saved) : next;
    setBusy(true);
    try {
      await onSave(next, isNew ? undefined : saved);
      setValue(next);
      setSaved(next);
      toast.success(status === "published" && saved.status !== "published" ? "Published. It's live on the site." : status === "draft" ? "Saved as a draft. Only admins can see it." : "Saved. The site is updated.");
    } catch (error) {
      toast.error(`Couldn't save: ${(error as Error).message}`);
    } finally {
      setBusy(false);
    }
  }

  const isDraft = (value as { status?: string }).status === "draft";
  const url = config.viewUrl?.(value);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-navy-deep/55" onClick={requestClose} aria-hidden="true" />
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby="editor-title" className="relative flex h-dvh w-full max-w-[760px] flex-col bg-paper text-ink shadow-2xl">
        <header className="flex items-center justify-between gap-4 border-b border-line bg-white px-5 py-4 sm:px-7">
          <div className="min-w-0">
            <p className="text-sm text-muted">{isNew ? `New ${config.singular}` : `Edit ${config.singular}`}{dirty && !isNew && <span className="ml-2 font-medium text-amber-deep">Unsaved changes</span>}</p>
            <h2 id="editor-title" className="truncate font-display text-2xl font-semibold text-navy">{config.row(value).title || "Untitled"}</h2>
          </div>
          <div className="flex items-center gap-1">
            {url && !isNew && !isDraft && <a href={url} target="_blank" rel="noopener noreferrer" className="btn-ghost btn-sm hidden sm:inline-flex">View<ExternalLink size={15} /></a>}
            <button className="btn-ghost p-2" onClick={requestClose} aria-label="Close"><X size={22} /></button>
          </div>
        </header>
        <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-7">
          <FieldList fields={fieldsFor(config, value)} value={value} onChange={(v) => setValue(v as T)} />
        </div>
        <footer className="flex items-center gap-2 border-t border-line bg-white px-5 py-4 sm:px-7">
          {onDelete && <button className="btn-ghost text-loss" onClick={onDelete} disabled={busy} aria-label="Delete"><Trash2 size={17} /><span className="hidden sm:inline">Delete</span></button>}
          <span className="flex-1" />
          <button className="btn-ghost hidden sm:inline-flex" onClick={requestClose} disabled={busy}>Cancel</button>
          {config.draftable ? (
            <>
              <button className="btn-line text-navy" onClick={() => save("draft")} disabled={busy}>{isDraft || isNew ? "Save draft" : "Unpublish"}</button>
              <button className="btn-navy" onClick={() => save("published")} disabled={busy || (!dirty && !isDraft)}>{busy ? "Saving…" : isDraft || isNew ? "Publish" : "Update"}</button>
            </>
          ) : (
            <button className="btn-navy" onClick={() => save()} disabled={busy || !dirty}>{busy ? "Saving…" : "Save"}</button>
          )}
        </footer>
      </div>
    </div>
  );
}

function fieldsFor<T extends Obj>(config: ListConfig<T>, item: T) {
  return typeof config.fields === "function" ? config.fields(item) : config.fields;
}

function isNewAndEmpty(value: Obj, initial: Obj) {
  return JSON.stringify(value) === JSON.stringify(initial);
}
