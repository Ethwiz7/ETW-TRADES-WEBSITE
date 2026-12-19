import { Check, Minus } from "lucide-react";
import { useSettings } from "@/content/hooks";
import { SocialIcon } from "@/components/ui";
import { externalHref } from "@/lib/format";

export function Accountability() {
  const { data: a } = useSettings("accountability");

  return (
    <section id="accountability" className="bg-paper">
      <div className="shell py-20 md:py-28">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_.9fr]">
          <div>
            <div className="flex items-center gap-3">
              {a.logo && <img src={a.logo} alt="" className="h-12 w-12 rounded-xl object-contain ring-1 ring-line" />}
              <p className="text-sm font-medium text-muted">{a.partner}</p>
            </div>
            <h2 className="section-title mt-6">{a.title}</h2>
            <p className="mt-3 font-display text-xl font-medium text-navy-soft">{a.tagline}</p>
            <p className="mt-6 max-w-[62ch] text-muted">{a.body}</p>
          </div>
          {a.includes.length > 0 && (
            <ul className="panel self-start p-7">
              {a.includes.map((item) => (
                <li key={item} className="flex gap-3 border-b border-line py-3 last:border-0">
                  <Check size={19} className="mt-0.5 shrink-0 text-gain" />{item}
                </li>
              ))}
            </ul>
          )}
        </div>

        {a.steps.length > 0 && (
          <div className="mt-16">
            <h3 className="font-display text-[clamp(1.7rem,3vw,2.4rem)] font-semibold text-navy">{a.stepsTitle}</h3>
            <p className="mt-2 text-muted">{a.stepsSubtitle}</p>
            <ol className="mt-8 grid gap-8 md:grid-cols-3">
              {a.steps.map((s, i) => (
                <li key={s.title} className="border-t-2 border-navy pt-5">
                  <span className="num font-display text-sm font-semibold text-amber-deep">Step {i + 1}</span>
                  <h4 className="mt-1 text-xl font-semibold text-navy">{s.title}</h4>
                  <p className="mt-2 text-muted">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        )}

        <div className="mt-16 grid gap-10 rounded-[var(--radius-panel)] bg-white p-7 ring-1 ring-line md:grid-cols-2 md:p-10">
          {a.excludes.length > 0 && (
            <div>
              <h3 className="text-xl font-semibold text-navy">{a.excludesTitle}</h3>
              <ul className="mt-4 grid gap-2.5">
                {a.excludes.map((item) => <li key={item} className="flex gap-3 text-muted"><Minus size={18} className="mt-1 shrink-0 text-loss" />{item}</li>)}
              </ul>
            </div>
          )}
          <div className="self-center">
            <p className="text-muted">{a.ctaNote}</p>
            {a.whatsappUrl && (
              <a href={externalHref(a.whatsappUrl)} target="_blank" rel="noopener noreferrer" className="btn mt-5 bg-[#1fa855] text-white hover:bg-[#178a45]">
                <SocialIcon name="whatsapp" className="h-5 w-5" />{a.buttonLabel}
              </a>
            )}
            {a.footnote && <p className="mt-4 text-[13px] text-muted">{a.footnote}</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
