import { useEffect, useRef, useState, type FormEvent } from "react";
import { Check, X } from "lucide-react";
import { useSettings } from "@/content/hooks";
import { SectionHead, SectionPlaceholder } from "@/components/ui";
import { addItem } from "@/lib/db";
import { externalHref } from "@/lib/format";
import type { FormQuestion, Program } from "@/content/types";

export function Mentorship() {
  const { data, ready } = useSettings("mentorship");
  const [applying, setApplying] = useState<Program | null>(null);
  if (!ready) return <SectionPlaceholder tone="bg-mist" height="h-[640px]" />;
  if (!data.programs.length) return null;

  return (
    <section id="mentorship" className="bg-mist">
      <div className="shell py-20 md:py-28">
        <SectionHead center title={data.section.title} subtitle={data.section.subtitle} />
        <div className="mt-14 flex flex-wrap justify-center gap-5 [&>article]:w-full [&>article]:max-w-[400px] lg:[&>article]:w-[calc(33.333%-0.85rem)]">
          {data.programs.map((p, i) => {
            const featured = i === 0 && data.programs.length > 1;
            return (
              <article key={p.id} className={`flex flex-col rounded-[var(--radius-panel)] p-7 md:p-8 ${featured ? "bg-navy text-white" : "bg-white text-ink ring-1 ring-line"}`}>
                <div className="flex items-start justify-between gap-3">
                  <h3 className={`text-2xl font-semibold ${featured ? "" : "text-navy"}`}>{p.name}</h3>
                  {p.badge && <span className={`shrink-0 rounded-full px-2.5 py-1 text-[13px] font-semibold ${featured ? "bg-amber text-navy-deep" : "bg-mist text-navy"}`}>{p.badge}</span>}
                </div>
                <p className="num mt-5 font-display text-[2.6rem] font-semibold leading-none">{p.price}</p>
                <p className={`mt-1.5 text-sm ${featured ? "text-white/60" : "text-muted"}`}>{p.period}</p>
                <p className={`mt-5 ${featured ? "text-white/80" : "text-muted"}`}>{p.tagline}</p>
                <ul className="mt-6 grid flex-1 gap-3 border-t border-current/12 pt-6">
                  {p.features.map((f) => (
                    <li key={f} className="flex gap-3 text-[15px]">
                      <Check size={18} className={`mt-0.5 shrink-0 ${featured ? "text-amber" : "text-gain"}`} />{f}
                    </li>
                  ))}
                </ul>
                <button onClick={() => setApplying(p)} className={`mt-8 w-full ${featured ? "btn-amber" : "btn-navy"}`}>{p.buttonLabel || "Apply"}</button>
              </article>
            );
          })}
        </div>
      </div>
      {applying && <ApplicationDialog program={applying} onClose={() => setApplying(null)} />}
    </section>
  );
}

function ApplicationDialog({ program, onClose }: { program: Program; onClose: () => void }) {
  const { data } = useSettings("mentorship");
  const form = data.form;
  const ref = useRef<HTMLDialogElement>(null);
  const [answers, setAnswers] = useState<Record<string, string | boolean>>({});
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setState("sending");
    const payload = { ...answers, program: program.name, programId: program.id, submittedAt: new Date().toISOString(), status: "new" };
    try {
      await addItem("mentorshipApplications", payload);
      if (form.webhookUrl) {
        fetch(externalHref(form.webhookUrl), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }).catch(() => {});
      }
      setState("done");
    } catch {
      setState("idle");
      setError("Your application didn't send. Check your connection and try again.");
    }
  }

  const checkout = externalHref(program.checkoutUrl);

  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="apply-title"
      className="m-auto w-[min(640px,calc(100%-24px))] max-h-[calc(100dvh-24px)] rounded-[var(--radius-panel)] bg-white p-0 text-ink backdrop:bg-navy-deep/70">
      <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-line bg-white px-6 py-5">
        <div>
          <h2 id="apply-title" className="text-2xl font-semibold text-navy">{form.title}</h2>
          <p className="mt-1 text-sm text-muted">{program.name}, {program.price}</p>
        </div>
        <button className="btn-ghost -mr-2" onClick={() => ref.current?.close()} aria-label="Close"><X size={20} /></button>
      </div>

      {state === "done" ? (
        <div className="px-6 py-10 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-gain/12 text-gain"><Check size={28} /></span>
          <h3 className="mt-5 text-2xl font-semibold text-navy">Application sent</h3>
          <p className="mx-auto mt-2 max-w-sm text-muted">We'll be in touch within two working days using the contact details you gave.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {checkout && checkout !== "#" && <a href={checkout} target="_blank" rel="noopener noreferrer" className="btn-amber">Continue to payment</a>}
            <button className="btn-line text-navy" onClick={() => ref.current?.close()}>Close</button>
          </div>
        </div>
      ) : (
        <form onSubmit={submit} className="grid gap-5 px-6 py-6">
          {form.subtitle && <p className="text-muted">{form.subtitle}</p>}
          {form.questions.map((q) => (
            <Question key={q.id} q={q} value={answers[q.id]} onChange={(v) => setAnswers((a) => ({ ...a, [q.id]: v }))} />
          ))}
          {form.confirmNote && <p className="rounded-xl bg-paper p-4 text-sm text-muted">{form.confirmNote}</p>}
          {error && <p className="text-sm font-medium text-loss" role="alert">{error}</p>}
          <button type="submit" disabled={state === "sending"} className="btn-navy w-full py-3.5">{state === "sending" ? "Sending…" : "Send application"}</button>
        </form>
      )}
    </dialog>
  );
}

function Question({ q, value, onChange }: { q: FormQuestion; value: string | boolean | undefined; onChange: (v: string | boolean) => void }) {
  const id = `q-${q.id}`;
  if (q.type === "checkbox") {
    return (
      <label className="flex cursor-pointer items-start gap-3 text-[15px]">
        <input id={id} type="checkbox" required={q.required} checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} className="mt-1 h-4 w-4 accent-navy" />
        <span>{q.label}</span>
      </label>
    );
  }
  const common = { id, required: q.required, value: String(value ?? ""), className: "field" };
  return (
    <div>
      <label htmlFor={id} className="label">{q.label}{!q.required && <span className="font-normal text-muted"> (optional)</span>}</label>
      {q.type === "textarea" ? (
        <textarea {...common} rows={3} onChange={(e) => onChange(e.target.value)} />
      ) : q.type === "select" ? (
        <select {...common} onChange={(e) => onChange(e.target.value)}>
          <option value="" disabled>Choose one</option>
          {q.options.map((o) => <option key={o}>{o}</option>)}
        </select>
      ) : (
        <input {...common} type={q.type} autoComplete={q.type === "email" ? "email" : q.type === "tel" ? "tel" : q.id === "fullName" ? "name" : undefined} onChange={(e) => onChange(e.target.value)} />
      )}
    </div>
  );
}
