import { useState } from "react";
import { Check, Download, ExternalLink } from "lucide-react";
import { Link } from "wouter";
import { useSettings } from "@/content/hooks";
import { externalHref, formatDate } from "@/lib/format";

const money = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

export function AlphaQuant() {
  const { data: aq } = useSettings("alphaQuant");
  const [balance, setBalance] = useState(String(aq.minCapital || 1000));
  const [agreed, setAgreed] = useState(false);

  const amount = Math.max(0, Number(balance.replace(/[^\d.]/g, "")) || 0);
  const risk = aq.riskPerTrade / 100;
  const streaks = [3, 5, 10].map((n) => ({ n, left: amount * Math.pow(1 - risk, n) }));
  const record = aq.record;
  const stats = [
    { label: "Total profit", value: record.totalProfit, tone: "gain" },
    { label: "Growth", value: record.growth, tone: "gain" },
    { label: "Max drawdown", value: record.maxDrawdown, tone: "loss" },
    { label: "Balance", value: record.balance, tone: "" },
  ].filter((s) => s.value);

  return (
    <section id="alpha-quant" className="bg-paper">
      <div className="shell py-20 md:py-28">
        <div className="max-w-3xl">
          <p className="tag mb-5">{aq.symbol} on {aq.platform}</p>
          <h2 className="section-title">{aq.title}</h2>
          <p className="section-sub">{aq.intro}</p>
        </div>

        {aq.pains.length > 0 && (
          <div className="mt-14 grid gap-x-10 gap-y-8 border-t border-line pt-10 md:grid-cols-3">
            {aq.pains.map((p) => (
              <div key={p.title}>
                <h3 className="text-xl font-semibold text-navy">{p.title}</h3>
                <p className="mt-2 text-muted">{p.body}</p>
              </div>
            ))}
          </div>
        )}

        <div className="mt-16 grid gap-6 lg:grid-cols-[1.1fr_.9fr]">
          <div className="panel p-7 md:p-9">
            <h3 className="text-2xl font-semibold text-navy">{aq.howTitle}</h3>
            <ul className="mt-6 grid gap-5">
              {aq.features.map((f) => (
                <li key={f.title} className="grid grid-cols-[auto_1fr] gap-3.5">
                  <span className="mt-0.5 grid h-6 w-6 place-items-center rounded-full bg-gain/12 text-gain"><Check size={15} strokeWidth={3} /></span>
                  <span><strong className="font-semibold text-ink">{f.title}.</strong> <span className="text-muted">{f.body}</span></span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[var(--radius-panel)] bg-navy-deep p-7 text-white md:p-9">
            <p className="text-sm text-white/60">Public track record, {record.account}</p>
            <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-white/10">
              {stats.map((s) => (
                <div key={s.label} className="bg-navy-deep p-4">
                  <dt className="text-sm text-white/55">{s.label}</dt>
                  <dd className={`num mt-1 font-display text-[1.9rem] font-semibold ${s.tone === "gain" ? "text-[#3ddc97]" : s.tone === "loss" ? "text-[#ff7a7f]" : "text-white"}`}>{s.value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 text-sm leading-relaxed text-white/60">
              {record.asOf && <>Snapshot from {formatDate(record.asOf)}{record.trackedSince && <>, tracked since {formatDate(record.trackedSince)}</>}. </>}
              {record.note}
            </p>
            {record.trackerUrl && (
              <a href={externalHref(record.trackerUrl)} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-2 font-semibold text-amber hover:underline">
                Check the live tracker <ExternalLink size={15} />
              </a>
            )}
          </div>
        </div>

        {aq.riskPerTrade > 0 && (
          <div className="panel mt-6 grid gap-8 p-7 md:grid-cols-2 md:p-9">
            <div>
              <h3 className="text-2xl font-semibold text-navy">What {aq.riskPerTrade}% a trade means for your account</h3>
              <p className="mt-3 text-muted">Type the amount you'd fund. Every system has losing streaks. This is what one looks like before you live through it.</p>
              <label className="label mt-6" htmlFor="aq-balance">Account size in dollars</label>
              <input id="aq-balance" className="field num max-w-[220px] text-lg" inputMode="decimal" value={balance} onChange={(e) => setBalance(e.target.value)} />
              {aq.minCapital > 0 && amount > 0 && amount < aq.minCapital && (
                <p className="mt-3 text-sm text-loss">That's below the {money(aq.minCapital)} minimum we recommend. Smaller accounts leave too little room for normal losing streaks.</p>
              )}
            </div>
            <table className="num w-full self-center text-left">
              <tbody>
                <tr className="border-b border-line"><th className="py-3 font-normal text-muted">At risk on one trade</th><td className="py-3 text-right text-lg font-semibold">{money(amount * risk)}</td></tr>
                {streaks.map((s) => (
                  <tr key={s.n} className="border-b border-line">
                    <th className="py-3 font-normal text-muted">After {s.n} losses in a row</th>
                    <td className="py-3 text-right text-lg font-semibold">{money(s.left)} <span className="ml-2 text-sm font-medium text-loss">−{amount ? (((amount - s.left) / amount) * 100).toFixed(1) : "0.0"}%</span></td>
                  </tr>
                ))}
              </tbody>
              <caption className="caption-bottom pt-3 text-left text-[13px] text-muted">Assumes each loss hits the full stop at {aq.riskPerTrade}% of the current balance. Slippage and gaps can make it worse.</caption>
            </table>
          </div>
        )}

        {aq.finePrint.length > 0 && (
          <div className="mt-16">
            <h3 className="font-display text-[clamp(1.7rem,3vw,2.4rem)] font-semibold text-navy">{aq.finePrintTitle}</h3>
            <p className="mt-2 text-muted">{aq.finePrintSubtitle}</p>
            <div className="mt-8 grid gap-px overflow-hidden rounded-[var(--radius-panel)] border border-line bg-line md:grid-cols-2 lg:grid-cols-3">
              {aq.finePrint.map((f) => (
                <div key={f.title} className="bg-white p-6">
                  <p className="text-sm font-semibold text-amber-deep">{f.tag}</p>
                  <h4 className="mt-2 text-lg font-semibold text-navy">{f.title}</h4>
                  <p className="mt-2 text-[15px] text-muted">{f.body}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 grid gap-8 rounded-[var(--radius-panel)] bg-navy p-7 text-white md:grid-cols-[1.2fr_.8fr] md:p-10">
          <div>
            <h3 className="font-display text-3xl font-semibold">{aq.ctaTitle}</h3>
            <p className="mt-3 text-white/65">Minimum capital {money(aq.minCapital)}. Platform: {aq.platform}. Symbol: {aq.symbol}. Risk: {aq.riskPerTrade}% a trade.</p>
            <label className="mt-6 flex cursor-pointer items-start gap-3 rounded-xl bg-white/6 p-4 text-[15px] text-white/85">
              <input type="checkbox" className="mt-1 h-4 w-4 accent-amber" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
              <span>I understand automated trading can lose some or all of my capital, that past results don't predict future ones, and I've read the <Link href="/legal/disclaimer" className="underline">trading disclaimer</Link> and <Link href="/legal/terms-of-service" className="underline">terms</Link>.</span>
            </label>
          </div>
          <div className="self-center">
            {agreed && aq.requestUrl ? (
              <a href={externalHref(aq.requestUrl)} target={aq.requestUrl.startsWith("mailto:") ? undefined : "_blank"} rel="noopener noreferrer" className="btn-amber w-full py-3.5 text-base">{aq.buttonLabel}</a>
            ) : (
              <button disabled className="btn w-full cursor-not-allowed bg-white/10 py-3.5 text-base text-white/45">{aq.buttonLabel}</button>
            )}
            {!agreed && <p className="mt-2 text-center text-sm text-white/55">Tick the box to continue.</p>}
            {aq.files.length > 0 && (
              <div className="mt-6">
                <p className="text-sm text-white/55">What you'll receive</p>
                <ul className="mt-2 grid gap-2">
                  {aq.files.map((f) => (
                    <li key={f.name} className="flex items-center gap-3 rounded-lg bg-white/6 px-3.5 py-2.5">
                      <Download size={17} className="text-amber" />
                      <span><span className="font-semibold">{f.name}</span> <span className="text-white/55">{f.meta}</span></span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
        {aq.disclaimer && <p className="mx-auto mt-6 max-w-3xl text-center text-[13px] text-muted">{aq.disclaimer}</p>}
      </div>
    </section>
  );
}
