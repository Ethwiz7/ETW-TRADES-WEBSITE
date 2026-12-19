import { useSettings } from "@/content/hooks";
import { Bars, GlobeLines, SmartLink } from "@/components/ui";

export function Hero() {
  const { data: home, ready } = useSettings("homepage");

  return (
    <section className="relative overflow-hidden bg-mist text-navy">
      <div className="shell relative grid items-center gap-10 py-16 md:grid-cols-[1.15fr_.85fr] md:py-24 lg:py-28">
        {!ready ? (
          <div className="relative z-10" aria-busy="true">
            <div className="h-14 w-4/5 animate-pulse rounded-xl bg-white/70" />
            <div className="mt-4 h-14 w-3/5 animate-pulse rounded-xl bg-white/70" />
            <div className="mt-8 h-5 w-full max-w-md animate-pulse rounded bg-white/60" />
            <div className="mt-3 h-5 w-4/5 max-w-sm animate-pulse rounded bg-white/60" />
          </div>
        ) : (
        <div className="relative z-10">
          <h1 className="font-display text-[clamp(2.6rem,6vw,4.75rem)] font-semibold leading-[1.02] tracking-[-0.025em]">{home.hero}</h1>
          <p className="mt-7 max-w-[34rem] text-lg leading-relaxed text-muted md:text-xl">{home.heroSubtitle}</p>
          <div className="mt-10 flex flex-wrap gap-3">
            {home.primaryCta.label && <SmartLink href={home.primaryCta.href} className="btn-navy px-6 py-3.5 text-base">{home.primaryCta.label}</SmartLink>}
            {home.secondaryCta.label && <SmartLink href={home.secondaryCta.href} className="btn-soft px-6 py-3.5 text-base">{home.secondaryCta.label}</SmartLink>}
          </div>
        </div>
        )}

        {!ready ? <div className="aspect-square w-full max-w-[280px] sm:max-w-[400px] md:max-w-none" /> : home.heroImage ? (
          <img src={home.heroImage} alt="" className="relative z-10 w-full rounded-[var(--radius-panel)] shadow-[0_30px_60px_-30px_rgba(19,40,92,.35)]" />
        ) : (
          <HeroMark />
        )}
      </div>
    </section>
  );
}

/** The logo, rebuilt as line art: the globe sits still, the arrow traces in once. */
function HeroMark() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[280px] sm:max-w-[400px] md:max-w-none" aria-hidden="true">
      <div className="absolute inset-[6%] rounded-full bg-white/70" />
      <GlobeLines className="absolute inset-0 h-full w-full text-navy/15" />
      <svg viewBox="0 0 600 600" className="absolute inset-0 h-full w-full" fill="none">
        <path d="M40 380 C 200 340, 330 270, 470 120" stroke="var(--color-amber)" strokeWidth="13" strokeLinecap="round" pathLength={1} className="trace" />
        <path d="M410 108 L505 82 L478 178 Z" fill="var(--color-amber)" className="fade-late" />
      </svg>
      <Bars animate className="absolute bottom-[17%] left-[24%] h-auto w-[52%] text-navy" />
    </div>
  );
}
