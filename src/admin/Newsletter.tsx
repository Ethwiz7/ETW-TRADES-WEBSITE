import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Pause, Play, Send } from "lucide-react";
import { toast } from "sonner";
import { useContentMutations, useSettings } from "@/content/hooks";
import type { NewsletterCampaign, Subscriber } from "@/content/types";
import { adminToken } from "@/lib/auth";
import { listCollection, removeItem } from "@/lib/db";
import { useSubscribers } from "./Inbox";

type Status = {
  week: string; sendsAt: number; draft: boolean; status: "draft" | "ready" | "sending" | "sent"; paused: boolean; enabled: boolean;
  subject: string; html: string; problems: string[]; upcoming: { subject: string; category: string }[]; topicsLeft: number;
  last: { at: number; sent: number; failed: number } | null; syncedAt: number | null;
};

const when = (t: number) => new Date(t).toLocaleString("en-GB", { timeZone: "Africa/Nairobi", weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

/** The weekly newsletter: what goes out next, a pause button and a personal note. */
export function NewsletterCampaignScreen() {
  const { data: config, ready } = useSettings("newsletterCampaign");
  const { saveSettings } = useContentMutations();
  const { data: s, error, isLoading, refetch } = useQuery({
    queryKey: ["newsletter-status"],
    queryFn: async () => {
      const res = await fetch("https://api.etwiz.space/api/etwtrades/newsletter");
      if (!res.ok) throw new Error("The newsletter server didn't answer.");
      return (await res.json()) as Status;
    },
    staleTime: 30_000,
  });
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState(false);
  const { data: people } = useSubscribers();
  const week = s?.week;
  const savedNote = week && config.noteWeek === week ? config.note : "";
  useEffect(() => setNote(savedNote), [savedNote]);

  async function save(change: Partial<NewsletterCampaign>, done: string) {
    setBusy(true);
    try {
      await saveSettings("newsletterCampaign", { ...config, ...change });
      await refetch();
      toast.success(done);
    } catch (e) {
      toast.error(`Couldn't save: ${(e as Error).message}`);
    } finally {
      setBusy(false);
    }
  }

  async function sendNow() {
    setBusy(true);
    try {
      const list = await listCollection<Subscriber>("newsletterSubscribers");
      const res = await fetch("https://api.etwiz.space/api/etwtrades/send-now", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${await adminToken()}` },
        body: JSON.stringify({ subscribers: list.map((p) => ({ id: p._docId, email: p.email, joinedAt: p.joinedAt })) }),
      });
      const out = await res.json();
      if (!res.ok) throw new Error(out.error);
      // People who unsubscribed come off the site's own list too.
      for (const id of out.remove ?? []) if (list.some((p) => p._docId === id)) await removeItem("newsletterSubscribers", { id, _docId: id });
      toast.success(`Sent “${out.subject}” to ${out.sent} subscribers.${out.failed ? ` ${out.failed} failed.` : ""}`, { duration: 20_000 });
      setAsking(false);
      await refetch();
    } catch (e) {
      toast.error((e as Error).message, { duration: 20_000 });
    } finally {
      setBusy(false);
    }
  }

  const sent = s?.status === "sent";
  return (
    <div className="max-w-4xl">
      <h1 className="font-display text-[2.4rem] font-semibold text-navy">Weekly newsletter</h1>
      <p className="mt-1 text-muted">One topic a week, plus the NQ and ES outlook. You get a preview by email on Sunday at 9:00. It goes to every subscriber on Monday at 9:00, Nairobi time.</p>

      {(isLoading || !ready) && <p className="mt-8 text-muted">Loading…</p>}
      {error && !s && <p role="alert" className="panel mt-8 p-6 text-ink">{(error as Error).message} Your subscribers aren't affected. <button className="font-semibold text-navy underline" onClick={() => refetch()}>Try again</button></p>}
      {s && ready && (
        <>
          <div className="panel mt-8 flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xl font-semibold text-navy">{s.subject}</p>
              <p className="mt-1 text-muted">
                {!s.enabled ? "The newsletter is switched off." : s.paused ? `Paused. Nothing will be sent for ${when(s.sendsAt)}.` : sent && s.last ? `Sent to ${s.last.sent} subscribers.` : s.status === "sending" ? "Sending now." : `Goes out ${when(s.sendsAt)}.`}
              </p>
            </div>
            {s.enabled && !sent && (s.paused ? (
              <button className="btn-navy shrink-0" disabled={busy} onClick={() => save({ pausedWeek: `resumed:${s.week}` }, "Resumed. This issue will be sent.")}><Play size={16} />Resume</button>
            ) : (
              <button className="btn-soft shrink-0" disabled={busy} onClick={() => save({ pausedWeek: s.week }, "Paused. This issue won't be sent.")}><Pause size={16} />Pause this issue</button>
            ))}
          </div>
          {s.enabled && s.draft && (
            <div className="mt-3 flex flex-wrap items-center gap-3">
              {asking ? (
                <>
                  <p className="text-ink">Send “{s.subject}” to {people?.length ?? "all"} subscribers now?</p>
                  <button className="btn-navy btn-sm" disabled={busy} onClick={sendNow}><Send size={15} />{busy ? "Sending…" : "Yes, send it"}</button>
                  <button className="btn-ghost btn-sm" disabled={busy} onClick={() => setAsking(false)}>Cancel</button>
                </>
              ) : (
                <button className="btn-line btn-sm text-navy" disabled={busy} onClick={() => setAsking(true)}><Send size={15} />Send now instead</button>
              )}
              {s.last && <p className="text-sm text-muted">Last issue: {s.last.sent} sent on {when(s.last.at)}.</p>}
            </div>
          )}
          {s.problems.length > 0 && <p className="mt-3 text-sm text-muted">Market data notes: {s.problems.join("; ")}</p>}

          {!sent && (
            <div className="mt-8">
              <label className="label" htmlFor="nl-note">Your note for this issue</label>
              <textarea id="nl-note" className="field" rows={4} maxLength={1500} value={note} onChange={(e) => setNote(e.target.value)} />
              <p className="hint">Optional. Shown at the top, signed Vincent. It's used for this issue only.</p>
              <button className="btn-navy mt-3" disabled={busy || note === savedNote} onClick={() => save({ note: note.trim(), noteWeek: s.week }, "Note saved.")}>Save note</button>
            </div>
          )}

          <h2 className="mt-10 text-xl font-semibold text-navy">Preview</h2>
          {s.draft && <p className="mt-1 text-sm text-muted">An early look. Prices and news are updated on Sunday.</p>}
          <iframe title="Newsletter preview" srcDoc={s.html} sandbox="" className="mt-4 h-[720px] w-full rounded-[var(--radius-media)] border border-line bg-mist" />

          <h2 className="mt-10 text-xl font-semibold text-navy">Coming up</h2>
          {s.upcoming.length ? (
            <ol className="panel mt-4 divide-y divide-line">
              {s.upcoming.map((u) => <li key={u.subject} className="flex flex-col gap-x-6 px-5 py-3 sm:flex-row sm:justify-between"><span className="font-medium">{u.subject}</span><span className="text-sm text-muted">{u.category}</span></li>)}
            </ol>
          ) : <p className="mt-2 text-muted">No topics left after this one. Later issues will have the NQ and ES outlook only.</p>}

          <div className="mt-10 flex items-center justify-between gap-6 border-t border-line pt-6">
            <p className="text-muted">{s.enabled ? "The newsletter is on." : "The newsletter is off. No previews or issues are sent."}</p>
            <button className="btn-line btn-sm shrink-0 text-navy" disabled={busy} onClick={() => save({ enabled: !s.enabled }, s.enabled ? "Newsletter switched off." : "Newsletter switched on.")}>{s.enabled ? "Switch off" : "Switch on"}</button>
          </div>
        </>
      )}
    </div>
  );
}
