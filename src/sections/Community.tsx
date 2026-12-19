import { useState, type FormEvent } from "react";
import { useSettings } from "@/content/hooks";
import { SocialIcon } from "@/components/ui";
import { createAt } from "@/lib/db";
import { externalHref } from "@/lib/format";

export function Telegram() {
  const { data: t, ready } = useSettings("telegram");
  if (!ready || !t.url) return null;
  return (
    <section id="telegram" className="bg-white">
      <div className="shell pt-16 pb-6">
        <div className="grid items-center gap-6 rounded-[var(--radius-panel)] border border-line p-7 md:grid-cols-[auto_1fr_auto] md:p-9">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-[#229ed9] text-white"><SocialIcon name="telegram" className="h-8 w-8 -translate-x-0.5" /></span>
          <div>
            <h2 className="font-display text-[1.9rem] font-semibold text-navy">{t.title}</h2>
            <p className="mt-1 text-muted">{t.subtitle}</p>
          </div>
          <div className="flex flex-col items-start gap-2 md:items-end">
            <a href={externalHref(t.url)} target="_blank" rel="noopener noreferrer" className="btn bg-[#229ed9] text-white hover:bg-[#1b86b9]">{t.buttonLabel}</a>
            {t.handle && <span className="text-sm text-muted">{t.handle}</span>}
          </div>
        </div>
      </div>
    </section>
  );
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function Newsletter() {
  const { data: n, ready } = useSettings("newsletter");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<{ tone: "idle" | "ok" | "error"; text: string }>({ tone: "idle", text: "" });
  const [busy, setBusy] = useState(false);

  if (!ready) return null;

  async function submit(event: FormEvent) {
    event.preventDefault();
    const clean = email.trim().toLowerCase();
    if (!EMAIL.test(clean)) return setStatus({ tone: "error", text: "Enter a valid email address." });
    setBusy(true);
    try {
      // One document per address, so signing up twice can't create duplicates.
      await createAt("newsletterSubscribers", clean.replace(/[/.#$[\]]/g, "_"), { email: clean, joinedAt: new Date().toISOString() });
      setStatus({ tone: "ok", text: n.successMessage });
      setEmail("");
    } catch (error) {
      const code = (error as { code?: string }).code;
      if (code === "permission-denied") setStatus({ tone: "ok", text: "You're already subscribed with that address." });
      else setStatus({ tone: "error", text: "That didn't go through. Check your connection and try again." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section id="newsletter" className="bg-white">
      <div className="shell pt-6 pb-16 md:pb-20">
      <div className="grid items-center gap-8 rounded-[var(--radius-panel)] bg-mist p-8 md:grid-cols-2 md:p-12">
        <div>
          <h2 className="font-display text-[clamp(1.8rem,3.2vw,2.5rem)] font-semibold text-navy">{n.title}</h2>
          <p className="mt-3 max-w-md text-muted">{n.subtitle}</p>
        </div>
        <form onSubmit={submit} noValidate>
          <label htmlFor="newsletter-email" className="sr-only">Email address</label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input id="newsletter-email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)}
              className="field flex-1 py-3.5 text-base" aria-describedby="newsletter-status" />
            <button disabled={busy} className="btn-navy py-3.5 text-base">{busy ? "Subscribing…" : "Subscribe"}</button>
          </div>
          <p id="newsletter-status" role="status" className={`mt-3 text-sm ${status.tone === "error" ? "font-semibold text-loss" : "text-muted"}`}>
            {status.text || n.note}
          </p>
        </form>
      </div>
      </div>
    </section>
  );
}
