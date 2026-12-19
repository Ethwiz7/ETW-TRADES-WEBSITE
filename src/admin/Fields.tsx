import { lazy, Suspense, useId, useRef, useState } from "react";
import { ChevronDown, ChevronUp, FileUp, GripVertical, ImageUp, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { formatBytes, uploadFile, uploadImage } from "@/lib/upload";
import { fetchLinkDetails } from "@/lib/linkPreview";
import { getPath, setPath, type Field } from "./schema";

const RichText = lazy(() => import("./RichText").then((m) => ({ default: m.RichText })));

type Obj = Record<string, unknown>;

export function FieldList({ fields, value, onChange, root }: { fields: Field[]; value: Obj; onChange: (v: Obj) => void; root?: Obj }) {
  return (
    <div className="grid gap-6">
      {fields.map((field, i) =>
        field.type === "group" ? (
          <fieldset key={`g${i}`} className="grid gap-6 rounded-[var(--radius-panel)] border border-line p-5">
            <legend className="px-2 font-display text-lg font-semibold text-navy">{field.label}</legend>
            {field.hint && <p className="-mt-3 text-sm text-muted">{field.hint}</p>}
            <FieldList fields={field.fields} value={value} onChange={onChange} root={root ?? value} />
          </fieldset>
        ) : (
          <FieldInput key={field.key} field={field} value={getPath(value, field.key)} onChange={(v) => onChange(setPath(value, field.key, v))}
            onChangeMany={(patch) => onChange(Object.entries(patch).reduce((acc, [k, v]) => setPath(acc, k, v), value))} root={root ?? value} />
        ),
      )}
    </div>
  );
}

function FieldInput({ field, value, onChange, onChangeMany, root }: { field: Exclude<Field, { type: "group" }>; value: unknown; onChange: (v: unknown) => void; onChangeMany: (p: Obj) => void; root: Obj }) {
  const id = useId();
  const hint = field.hint ? <p className="hint">{field.hint}</p> : null;
  const label = (
    <label htmlFor={id} className="label">
      {field.label}
      {"required" in field && field.required && <span className="text-loss"> *</span>}
    </label>
  );

  switch (field.type) {
    case "text":
    case "url":
    case "email":
      return <div>{label}<input id={id} type={field.type === "text" ? "text" : field.type} className="field" value={String(value ?? "")} placeholder={field.placeholder} onChange={(e) => onChange(e.target.value)} />{hint}</div>;
    case "textarea":
      return <div>{label}<textarea id={id} className="field min-h-[96px]" rows={3} value={String(value ?? "")} placeholder={field.placeholder} onChange={(e) => onChange(e.target.value)} />{hint}</div>;
    case "number":
      return (
        <div>{label}
          <div className="flex max-w-[220px] items-center gap-2">
            <input id={id} type="number" className="field num" value={value === undefined || value === null ? "" : String(value)} min={field.min} max={field.max} step={field.step ?? "any"}
              onChange={(e) => onChange(e.target.value === "" ? 0 : Number(e.target.value))} />
            {field.suffix && <span className="text-muted">{field.suffix}</span>}
          </div>{hint}
        </div>
      );
    case "date":
      return <div>{label}<input id={id} type="date" className="field max-w-[220px]" value={String(value ?? "").slice(0, 10)} onChange={(e) => onChange(e.target.value)} />{hint}</div>;
    case "color":
      return (
        <div>{label}
          <div className="flex items-center gap-3">
            <input id={id} type="color" className="h-11 w-14 cursor-pointer rounded-lg border border-line bg-white p-1" value={String(value || "#13285c")} onChange={(e) => onChange(e.target.value)} />
            <input className="field max-w-[140px] font-mono" value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} aria-label={`${field.label} hex value`} />
          </div>{hint}
        </div>
      );
    case "toggle":
      return (
        <label htmlFor={id} className="flex cursor-pointer items-start justify-between gap-6 rounded-[var(--radius-control)] border border-line bg-white px-4 py-3">
          <span><span className="block text-sm font-semibold">{field.label}</span>{field.hint && <span className="text-[13px] text-muted">{field.hint}</span>}</span>
          <input id={id} type="checkbox" role="switch" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
          <span aria-hidden="true" className="relative mt-0.5 h-6 w-11 shrink-0 rounded-full bg-line transition-colors peer-checked:bg-gain peer-focus-visible:ring-3 peer-focus-visible:ring-amber after:absolute after:top-0.5 after:left-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-5" />
        </label>
      );
    case "select": {
      const raw = typeof field.options === "function" ? field.options({ root }) : field.options;
      const options = raw.map((o) => (typeof o === "string" ? { value: o, label: o } : o));
      const current = String(value ?? "");
      const custom = current && !options.some((o) => o.value === current);
      return (
        <div>{label}
          <select id={id} className="field" value={custom ? "__custom" : current} onChange={(e) => onChange(e.target.value === "__custom" ? window.prompt(`New ${field.label.toLowerCase()}`)?.trim() || current : e.target.value)}>
            <option value="">Choose…</option>
            {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            {custom && <option value="__custom">{current}</option>}
            {field.allowCustom && <option value="__custom">{custom ? "Change…" : "Add a new one…"}</option>}
          </select>{hint}
        </div>
      );
    }
    case "linkImport":
      return <div>{label}<LinkImport id={id} value={String(value ?? "")} onChange={onChange} onFill={onChangeMany} root={root} />{hint}</div>;
    case "image":
      return <div><span className="label">{field.label}</span><ImageInput id={id} value={String(value ?? "")} onChange={onChange} folder={field.folder} aspect={field.aspect} />{hint}</div>;
    case "file":
      return <div><span className="label">{field.label}</span><FileInput field={field} url={String(value ?? "")} name={String(getPath(root, field.nameKey) ?? "")} size={Number(getPath(root, field.sizeKey) ?? 0)} onChange={onChangeMany} />{hint}</div>;
    case "richtext":
      return (
        <div>{label}{hint && <div className="-mt-1 mb-2">{hint}</div>}
          <Suspense fallback={<div className="field min-h-[380px] text-muted">Loading editor…</div>}>
            <RichText id={id} value={String(value ?? "")} onChange={onChange} />
          </Suspense>
        </div>
      );
    case "list":
      return <div><span className="label">{field.label}</span>{field.chips
        ? <ChipInput value={(value as string[]) ?? []} onChange={onChange} placeholder={field.placeholder} label={field.label} />
        : <ListInput value={(value as string[]) ?? []} onChange={onChange} placeholder={field.placeholder} label={field.label} />}{hint}</div>;
    case "repeater":
      return <div><span className="label">{field.label}</span>{hint && <div className="-mt-1 mb-2">{hint}</div>}<Repeater field={field} value={(value as Obj[]) ?? []} onChange={onChange} root={root} /></div>;
  }
}

/** A link field with a button that fills in the title, summary and image from that page. */
function LinkImport({ id, value, onChange, onFill, root }: { id: string; value: string; onChange: (v: string) => void; onFill: (p: Obj) => void; root: Obj }) {
  const [busy, setBusy] = useState(false);
  async function load() {
    if (!/^https?:\/\/|\./.test(value)) return toast.error("Paste the full link to the article first.");
    setBusy(true);
    try {
      const d = await fetchLinkDetails(value.trim());
      // Only fill what's still empty, so nothing you typed is overwritten.
      const patch: Obj = {};
      if (d.title && !root.title) patch.title = d.title;
      if (d.excerpt && !root.excerpt) patch.excerpt = d.excerpt;
      if (d.image && !root.image) patch.image = d.image;
      if (d.source && !root.source) patch.source = d.source;
      if (d.publishedAt && !root.publishedAt) patch.publishedAt = d.publishedAt;
      if (Object.keys(patch).length) {
        onFill(patch);
        toast.success("Details filled in. Check them before publishing.");
      } else toast.info("Nothing new to fill in. The fields already have content.");
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <input id={id} type="url" className="field flex-1" placeholder="https://etwjournal.com/blog/…" value={value} onChange={(e) => onChange(e.target.value.trim())} />
      <button type="button" className="btn-navy shrink-0" onClick={load} disabled={busy || !value}>{busy ? "Fetching…" : "Fetch details"}</button>
    </div>
  );
}

export function ImageInput({ id, value, onChange, folder = "content", aspect }: { id?: string; value: string; onChange: (v: string) => void; folder?: string; aspect?: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);

  async function handle(file?: File) {
    if (!file) return;
    setBusy(true);
    try {
      onChange(await uploadImage(file, folder));
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(false);
      if (ref.current) ref.current.value = "";
    }
  }

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => { e.preventDefault(); setDrag(false); handle(e.dataTransfer.files[0]); }}
      className={`rounded-[var(--radius-control)] border border-dashed p-3 transition-colors ${drag ? "border-navy bg-navy/5" : "border-line bg-white"}`}
    >
      <div className="flex flex-wrap items-center gap-4">
        {value ? (
          <img src={value} alt="" className={`h-24 rounded-lg object-cover ring-1 ring-line ${aspect === "square" ? "w-24" : aspect === "portrait" ? "w-[72px]" : "w-36"}`} />
        ) : (
          <div className={`grid h-24 place-items-center rounded-lg bg-paper text-muted ${aspect === "square" ? "w-24" : aspect === "portrait" ? "w-[72px]" : "w-36"}`}><ImageUp size={24} /></div>
        )}
        <div className="flex flex-col items-start gap-2">
          <div className="flex gap-2">
            <button type="button" className="btn-navy btn-sm" disabled={busy} onClick={() => ref.current?.click()}>{busy ? "Uploading…" : value ? "Replace" : "Upload image"}</button>
            {value && <button type="button" className="btn-ghost btn-sm text-loss" onClick={() => onChange("")}>Remove</button>}
          </div>
          <p className="text-[13px] text-muted">Drag an image here, or paste a link below. Up to 8 MB.</p>
        </div>
      </div>
      <input id={id} className="field mt-3 text-sm" placeholder="https://…" value={value} onChange={(e) => onChange(e.target.value.trim())} aria-label="Image link" />
      <input ref={ref} type="file" accept="image/*" className="hidden" onChange={(e) => handle(e.target.files?.[0])} />
    </div>
  );
}

function FileInput({ field, url, name, size, onChange }: { field: Extract<Field, { type: "file" }>; url: string; name: string; size: number; onChange: (p: Obj) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);

  async function handle(file?: File) {
    if (!file) return;
    setProgress(0);
    try {
      const { url: fileUrl } = await uploadFile(file, field.folder, setProgress);
      onChange({ [field.key]: fileUrl, [field.nameKey]: file.name, [field.sizeKey]: file.size });
    } catch (error) {
      toast.error((error as Error).message || "The upload failed. Try again.");
    } finally {
      setProgress(null);
      if (ref.current) ref.current.value = "";
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-[var(--radius-control)] border border-dashed border-line bg-white p-3">
      <FileUp className="text-muted" size={22} />
      <div className="min-w-0 flex-1">
        {url ? <a href={url} target="_blank" rel="noopener noreferrer" className="block truncate font-medium text-navy underline">{name || "Current file"}</a> : <p className="text-muted">No file yet</p>}
        {size > 0 && <p className="text-[13px] text-muted">{formatBytes(size)}</p>}
        {progress !== null && <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line"><div className="h-full bg-navy transition-all" style={{ width: `${progress}%` }} /></div>}
      </div>
      <button type="button" className="btn-navy btn-sm" disabled={progress !== null} onClick={() => ref.current?.click()}>{progress !== null ? `Uploading ${progress}%` : url ? "Replace file" : "Upload file"}</button>
      <input ref={ref} type="file" accept={field.accept} className="hidden" onChange={(e) => handle(e.target.files?.[0])} />
    </div>
  );
}

function ListInput({ value, onChange, placeholder, label }: { value: string[]; onChange: (v: string[]) => void; placeholder?: string; label: string }) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const v = draft.trim();
    if (!v) return;
    onChange([...value, v]);
    setDraft("");
  };
  const move = (i: number, d: number) => {
    const next = [...value];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };
  return (
    <div className="rounded-[var(--radius-control)] border border-line bg-white">
      {value.length > 0 && (
        <ul className="divide-y divide-line">
          {value.map((item, i) => (
            <li key={i} className="flex items-center gap-1 py-1 pr-1 pl-3">
              <input className="min-w-0 flex-1 bg-transparent py-1.5 focus:outline-none" value={item} aria-label={`${label} ${i + 1}`} onChange={(e) => onChange(value.map((v, j) => (j === i ? e.target.value : v)))} />
              <button type="button" className="btn-ghost p-1.5 disabled:opacity-30" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up"><ChevronUp size={16} /></button>
              <button type="button" className="btn-ghost p-1.5 disabled:opacity-30" disabled={i === value.length - 1} onClick={() => move(i, 1)} aria-label="Move down"><ChevronDown size={16} /></button>
              <button type="button" className="btn-ghost p-1.5 text-loss" onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label="Remove"><X size={16} /></button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex gap-2 border-t border-line p-2 first:border-0">
        <input className="field flex-1 py-2" value={draft} placeholder={placeholder ?? "Type and press Enter"} aria-label={`Add to ${label}`}
          onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }} />
        <button type="button" className="btn-navy btn-sm" onClick={add} disabled={!draft.trim()}><Plus size={16} />Add</button>
      </div>
    </div>
  );
}

/** Short words where order doesn't matter, shown as removable chips. */
function ChipInput({ value, onChange, placeholder, label }: { value: string[]; onChange: (v: string[]) => void; placeholder?: string; label: string }) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const words = draft.split(",").map((w) => w.trim()).filter((w) => w && !value.some((v) => v.toLowerCase() === w.toLowerCase()));
    if (words.length) onChange([...value, ...words]);
    setDraft("");
  };
  return (
    <div className="rounded-[var(--radius-control)] border border-line bg-white p-2">
      {value.length > 0 && (
        <ul className="flex flex-wrap gap-1.5 p-1 pb-2.5">
          {value.map((item, i) => (
            <li key={item + i} className="inline-flex items-center gap-0.5 rounded-full bg-mist py-1 pr-1 pl-3 text-sm text-navy">
              {item}
              <button type="button" className="rounded-full p-0.5 text-muted hover:bg-white hover:text-loss" onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label={`Remove ${item}`}><X size={14} /></button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex gap-2">
        <input className="field flex-1 py-2" value={draft} placeholder={placeholder ?? "Type and press Enter"} aria-label={`Add to ${label}`}
          onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }} />
        <button type="button" className="btn-navy btn-sm" onClick={add} disabled={!draft.trim()}><Plus size={16} />Add</button>
      </div>
    </div>
  );
}

function Repeater({ field, value, onChange, root }: { field: Extract<Field, { type: "repeater" }>; value: Obj[]; onChange: (v: Obj[]) => void; root: Obj }) {
  const [open, setOpen] = useState<number | null>(null);
  const move = (i: number, d: number) => {
    const next = [...value];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
    setOpen(open === i ? i + d : open);
  };
  return (
    <div className="grid gap-2">
      {value.map((item, i) => {
        const title = String(getPath(item, field.titleKey) || `${field.itemLabel} ${i + 1}`);
        const expanded = open === i;
        return (
          <div key={i} className="rounded-[var(--radius-control)] border border-line bg-white">
            <div className="flex items-center gap-1 pr-1">
              <button type="button" onClick={() => setOpen(expanded ? null : i)} aria-expanded={expanded} className="flex min-w-0 flex-1 items-center gap-2 px-3 py-3 text-left">
                <GripVertical size={16} className="shrink-0 text-muted" />
                <span className="truncate font-medium">{title}</span>
              </button>
              <button type="button" className="btn-ghost p-1.5 disabled:opacity-30" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up"><ChevronUp size={16} /></button>
              <button type="button" className="btn-ghost p-1.5 disabled:opacity-30" disabled={i === value.length - 1} onClick={() => move(i, 1)} aria-label="Move down"><ChevronDown size={16} /></button>
              <button type="button" className="btn-ghost p-1.5 text-loss" aria-label={`Remove ${title}`}
                onClick={() => { if (window.confirm(`Remove "${title}"?`)) { onChange(value.filter((_, j) => j !== i)); setOpen(null); } }}>
                <Trash2 size={16} />
              </button>
            </div>
            {expanded && (
              <div className="border-t border-line bg-paper/50 p-4">
                <FieldList fields={field.fields} value={item} onChange={(v) => onChange(value.map((x, j) => (j === i ? v : x)))} root={root} />
              </div>
            )}
          </div>
        );
      })}
      <button type="button" className="btn-line btn-sm justify-self-start text-navy" onClick={() => { onChange([...value, field.newItem()]); setOpen(value.length); }}>
        <Plus size={16} />Add {field.itemLabel.toLowerCase()}
      </button>
    </div>
  );
}
