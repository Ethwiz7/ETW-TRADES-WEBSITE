import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Download, Mail, RefreshCw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { listCollection, putItem, removeItem } from "@/lib/db";
import { downloadCsv, formatDate } from "@/lib/format";
import { useSettings } from "@/content/hooks";
import type { Application, Subscriber } from "@/content/types";

const STATUSES = ["new", "contacted", "accepted", "declined"] as const;
const statusStyle: Record<string, string> = { new: "bg-amber/25 text-navy-deep", contacted: "bg-navy/10 text-navy", accepted: "bg-gain/15 text-gain", declined: "bg-ink/8 text-muted" };

export function useApplications() {
  return useQuery({
    queryKey: ["inbox", "applications"],
    queryFn: async () => (await listCollection<Application>("mentorshipApplications")).sort((a, b) => String(b.submittedAt ?? "").localeCompare(String(a.submittedAt ?? ""))),
    refetchInterval: 60_000,
  });
}

export function useSubscribers() {
  return useQuery({
    queryKey: ["inbox", "subscribers"],
    queryFn: async () => (await listCollection<Subscriber>("newsletterSubscribers")).sort((a, b) => String(b.joinedAt).localeCompare(String(a.joinedAt))),
  });
}

export function ApplicationsScreen() {
  const { data = [], isLoading, refetch, isFetching } = useApplications();
  const { data: mentorship } = useSettings("mentorship");
  const client = useQueryClient();
  const [filter, setFilter] = useState("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const labels = useMemo(() => Object.fromEntries(mentorship.form.questions.map((q) => [q.id, q.label])), [mentorship.form.questions]);
  const visible = filter === "all" ? data : data.filter((a) => (a.status ?? "new") === filter);

  async function setStatus(app: Application, status: string) {
    const next = { ...app, status, id: app._docId! };
    try {
      await putItem("mentorshipApplications", next);
      client.setQueryData<Application[]>(["inbox", "applications"], (old = []) => old.map((a) => (a._docId === app._docId ? { ...a, status } : a)));
    } catch (e) {
      toast.error(`Couldn't update: ${(e as Error).message}`);
    }
  }

  async function remove(app: Application) {
    if (!window.confirm(`Delete the application from ${String(app.fullName ?? app.email ?? "this person")}? This can't be undone.`)) return;
    try {
      await removeItem("mentorshipApplications", { id: app._docId!, _docId: app._docId });
      client.setQueryData<Application[]>(["inbox", "applications"], (old = []) => old.filter((a) => a._docId !== app._docId));
      toast.success("Application deleted");
    } catch (e) {
      toast.error(`Couldn't delete: ${(e as Error).message}`);
    }
  }

  const hidden = new Set(["_docId", "id", "status", "program", "programId", "submittedAt"]);

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-[2.4rem] font-semibold text-navy">Applications</h1>
          <p className="mt-1 text-muted">Mentorship applications from the site. Mark each one as you work through it.</p>
        </div>
        <div className="flex gap-2">
          <button className="btn-ghost" onClick={() => refetch()} disabled={isFetching}><RefreshCw size={16} className={isFetching ? "animate-spin" : ""} />Refresh</button>
          <button className="btn-line text-navy" disabled={!data.length} onClick={() => downloadCsv(`etw-applications-${new Date().toISOString().slice(0, 10)}.csv`, data.map(({ _docId, ...rest }) => rest))}><Download size={16} />Export CSV</button>
        </div>
      </div>

      <div role="group" aria-label="Filter by status" className="mt-6 flex flex-wrap gap-2">
        {["all", ...STATUSES].map((s) => {
          const count = s === "all" ? data.length : data.filter((a) => (a.status ?? "new") === s).length;
          return <button key={s} aria-pressed={filter === s} onClick={() => setFilter(s)} className={`rounded-full px-3.5 py-1.5 text-sm font-medium capitalize ${filter === s ? "bg-navy text-white" : "bg-white ring-1 ring-line"}`}>{s} <span className="num opacity-60">{count}</span></button>;
        })}
      </div>

      <div className="panel mt-5 divide-y divide-line">
        {isLoading && <p className="p-6 text-muted">Loading…</p>}
        {!isLoading && !visible.length && <p className="p-8 text-center text-muted">{data.length ? "No applications with this status." : "No applications yet. They appear here as soon as someone applies."}</p>}
        {visible.map((app) => {
          const open = openId === app._docId;
          const status = app.status ?? "new";
          return (
            <div key={app._docId}>
              <button className="flex w-full flex-wrap items-center gap-x-4 gap-y-1 px-5 py-4 text-left hover:bg-paper/60" onClick={() => setOpenId(open ? null : app._docId!)} aria-expanded={open}>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${statusStyle[status] ?? statusStyle.new}`}>{status}</span>
                <span className="font-semibold">{String(app.fullName ?? app.email ?? "Unnamed")}</span>
                <span className="text-muted">{String(app.program ?? "")}</span>
                <span className="ml-auto text-sm text-muted">{formatDate(app.submittedAt)}</span>
              </button>
              {open && (
                <div className="border-t border-line bg-paper/50 px-5 py-5">
                  <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
                    {Object.entries(app).filter(([k, v]) => !hidden.has(k) && v !== "" && v !== undefined).map(([k, v]) => (
                      <div key={k}>
                        <dt className="text-sm text-muted">{labels[k] ?? k}</dt>
                        <dd className="font-medium break-words">{typeof v === "boolean" ? (v ? "Yes" : "No") : String(v)}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="mt-5 flex flex-wrap items-center gap-2">
                    <label className="text-sm font-semibold" htmlFor={`st-${app._docId}`}>Status</label>
                    <select id={`st-${app._docId}`} className="field w-auto py-2 capitalize" value={status} onChange={(e) => setStatus(app, e.target.value)}>
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                    {typeof app.email === "string" && <a className="btn-navy btn-sm" href={`mailto:${app.email}?subject=${encodeURIComponent(`Your ${app.program ?? "mentorship"} application`)}`}><Mail size={15} />Email</a>}
                    <span className="flex-1" />
                    <button className="btn-ghost btn-sm text-loss" onClick={() => remove(app)}><Trash2 size={15} />Delete</button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function SubscribersScreen() {
  const { data = [], isLoading } = useSubscribers();
  const client = useQueryClient();
  const [query, setQuery] = useState("");
  const visible = data.filter((s) => s.email.includes(query.trim().toLowerCase()));

  async function remove(sub: Subscriber) {
    if (!window.confirm(`Remove ${sub.email} from the list?`)) return;
    try {
      await removeItem("newsletterSubscribers", { id: sub._docId!, _docId: sub._docId });
      client.setQueryData<Subscriber[]>(["inbox", "subscribers"], (old = []) => old.filter((s) => s._docId !== sub._docId));
      toast.success(`Removed ${sub.email}`);
    } catch (e) {
      toast.error(`Couldn't remove: ${(e as Error).message}`);
    }
  }

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-[2.4rem] font-semibold text-navy">Subscribers</h1>
          <p className="mt-1 text-muted"><span className="num font-semibold text-ink">{data.length}</span> people on the newsletter list. Export the list to import into your email tool.</p>
        </div>
        <button className="btn-line text-navy" disabled={!data.length} onClick={() => downloadCsv(`etw-subscribers-${new Date().toISOString().slice(0, 10)}.csv`, data.map(({ email, joinedAt }) => ({ email, joinedAt })))}><Download size={16} />Export CSV</button>
      </div>
      {data.length > 8 && <input type="search" className="field mt-6 max-w-sm" placeholder="Search emails" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search emails" />}
      <div className="panel mt-5 divide-y divide-line">
        {isLoading && <p className="p-6 text-muted">Loading…</p>}
        {!isLoading && !data.length && <p className="p-8 text-center text-muted">No subscribers yet. Sign-ups from the newsletter form land here.</p>}
        {visible.map((s) => (
          <div key={s._docId} className="flex items-center gap-4 px-5 py-3">
            <a href={`mailto:${s.email}`} className="min-w-0 flex-1 truncate font-medium hover:text-navy">{s.email}</a>
            <span className="text-sm text-muted">{formatDate(s.joinedAt)}</span>
            <button className="btn-ghost p-2 text-loss" onClick={() => remove(s)} aria-label={`Remove ${s.email}`}><Trash2 size={16} /></button>
          </div>
        ))}
      </div>
    </div>
  );
}
