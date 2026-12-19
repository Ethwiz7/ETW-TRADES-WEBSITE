import { useSettings } from "@/content/hooks";
import { Bars, GlobeLines, SmartLink } from "@/components/ui";

export function Hero() {
  const { data: home } = useSettings("homepage");

  return (
    <section className="relative overflow-hidden bg-navy text-white">
      <div className="shell relative grid items-center gap-10 py-16 md:grid-cols-[1.15fr_.85fr] md:py-24 lg:py-28">
        <div className="relative z-10">
          <h1 className="font-display text-[clamp(2.9rem,7.4vw,6rem)] font-bold leading-[.95] tracking-[-0.035em]">{home.hero}</h1>
          <p className="mt-7 max-w-[34rem] text-lg leading-relaxed text-white/75 md:text-xl">{home.heroSubtitle}</p>
          <div className="mt-10 flex flex-wrap gap-3">
            {home.primaryCta.label && <SmartLink href={home.primaryCta.href} className="btn-amber px-6 py-3.5 text-base">{home.primaryCta.label}</SmartLink>}
            {home.secondaryCta.label && <SmartLink href={home.secondaryCta.href} className="btn-line px-6 py-3.5 text-base text-white">{home.secondaryCta.label}</SmartLink>}
          </div>
        </div>

        {home.heroImage ? (
          <img src={home.heroImage} alt="" className="relative z-10 w-full rounded-[var(--radius-panel)] shadow-2xl shadow-black/30" />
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
      <GlobeLines className="absolute inset-0 h-full w-full text-meridian/35" />
      <svg viewBox="0 0 600 600" className="absolute inset-0 h-full w-full" fill="none">
        <path d="M40 380 C 200 340, 330 270, 470 120" stroke="var(--color-amber)" strokeWidth="16" strokeLinecap="round" pathLength={1} className="trace" />
        <path d="M410 108 L505 82 L478 178 Z" fill="var(--color-amber)" className="fade-late" />
      </svg>
      <Bars animate className="absolute bottom-[17%] left-[24%] h-auto w-[52%] text-white" />
    </div>
  );
}
