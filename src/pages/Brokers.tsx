import { useEffect, useMemo, useState } from "react";
import { Check, Copy, Download, ExternalLink, X } from "lucide-react";
import { PageHero, PageShell, usePageMeta } from "@/components/layout";
import { EmptyState, Skeleton } from "@/components/ui";
import { useCollection, useSettings } from "@/content/hooks";
import { externalHref } from "@/lib/format";
import { img } from "@/lib/image";
import { JOURNAL_ID, type Broker, type Firm, type PromoCard } from "@/content/types";
import { Filters } from "./Education";

function CopyCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(code);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1800);
        } catch {
          window.prompt("Copy this code:", code);
        }
      }}
      className="inline-flex items-center gap-2 rounded-lg border border-dashed border-navy/40 bg-paper px-3 py-1.5 font-mono text-[15px] font-semibold text-navy hover:border-navy"
      aria-label={`Copy code ${code}`}
    >
      {code}{copied ? <Check size={15} className="text-gain" /> : <Copy size={15} />}
      <span className="sr-only" role="status">{copied ? "Copied" : ""}</span>
    </button>
  );
}

export default function Brokers() {
  const { data: page, ready } = useSettings("brokersPage");
  const { items, isLoading } = useCollection("brokers");
  usePageMeta(page.title, page.subtitle);

  return (
    <PageShell>
      <PageHero ready={ready} title={page.title} subtitle={page.subtitle} crumbs={[{ label: "Partners" }]} />
      <section className="shell py-12 md:py-16">
        {isLoading && <div className="grid gap-4">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-28" />)}</div>}
        {!isLoading && !items.length && <EmptyState title="Partners are being added">Our broker and prop firm partners will be listed here shortly.</EmptyState>}
        <ul className="grid gap-4">
          {items.map((b) => <BrokerRow key={b.id} broker={b} />)}
        </ul>
      </section>
      <JournalSection />
      <PromoGallery />
    </PageShell>
  );
}

function BrokerRow({ broker }: { broker: Broker }) {
  const initials = broker.initials || broker.name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  return (
    <li className="panel grid items-center gap-5 p-5 md:grid-cols-[auto_1fr_auto] md:p-6">
      {broker.image ? (
        <img src={img(broker.image, 160)} alt={`${broker.name} logo`} loading="lazy" decoding="async" className="h-16 w-16 rounded-xl bg-white object-contain p-1 ring-1 ring-line" />
      ) : (
        <span className="grid h-16 w-16 place-items-center rounded-xl font-display text-xl font-semibold text-white" style={{ background: broker.color || "var(--color-navy)" }}>{initials}</span>
      )}
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-2xl font-semibold text-navy">{broker.name}</h2>
          {broker.kind && <span className="tag">{broker.kind}</span>}
          {broker.badge && <span className="rounded-full bg-amber px-2.5 py-0.5 text-[13px] font-semibold text-navy-deep">{broker.badge}</span>}
        </div>
        <p className="mt-1 text-muted">{broker.note}</p>
        {(broker.offer || broker.code) && (
          <div className="mt-3 flex flex-wrap items-center gap-3">
            {broker.offer && <span className="font-semibold text-gain">{broker.offer}</span>}
            {broker.code && <CopyCode code={broker.code} />}
          </div>
        )}
      </div>
      {broker.url && <a href={externalHref(broker.url)} target="_blank" rel="noopener noreferrer sponsored" className="btn-navy">Visit {broker.name}<ExternalLink size={16} /></a>}
    </li>
  );
}

function isExpired(expiry: string) {
  if (!expiry) return false;
  const d = new Date(expiry);
  return !Number.isNaN(d.getTime()) && d.getTime() < Date.now() - 86_400_000;
}

/** The prop firm offers: one tab per firm that has live cards. */
function PromoGallery() {
  const { data, ready } = useSettings("propFirmCards");
  const firms = data.firms.filter((f) => f.id !== JOURNAL_ID && data.cards.some((c) => c.firmId === f.id && isLive(c)));
  if (!ready || !data.section.enabled || !firms.length) return null;
  return <OfferSection id="promotions" title={data.section.title} subtitle={data.section.subtitle} disclaimer={data.section.disclaimer} firms={firms} cards={data.cards} tone="bg-white" />;
}

/** ETW Journal's own section, shown once it has a link or an ad card. */
function JournalSection() {
  const { data, ready } = useSettings("propFirmCards");
  const journal = data.firms.find((f) => f.id === JOURNAL_ID);
  const hasCards = data.cards.some((c) => c.firmId === JOURNAL_ID && isLive(c));
  if (!ready || !journal || (!journal.ctaUrl && !hasCards)) return null;
  return (
    <OfferSection id="journal" title={journal.sectionTitle || "ETW Journal"} subtitle={journal.sectionSubtitle || "Our own trading journal. Current offers and what's new."}
      firms={[journal]} cards={data.cards} tone="bg-mist" />
  );
}

const isLive = (c: PromoCard) => !isExpired(c.expiry) && Boolean(c.imageUrl);

function OfferSection({ id, title, subtitle, disclaimer, firms, cards, tone }: { id: string; title: string; subtitle: string; disclaimer?: string; firms: Firm[]; cards: PromoCard[]; tone: string }) {
  const [firmId, setFirmId] = useState("");
  const [category, setCategory] = useState("All");
  const [open, setOpen] = useState<PromoCard | null>(null);
  const activeFirm = firms.find((f) => f.id === firmId) ?? firms[0];
  const firmCards = useMemo(() => cards.filter((c) => c.firmId === activeFirm.id && isLive(c)), [cards, activeFirm]);
  const categories = [...new Set(firmCards.map((c) => c.category || "Other"))];
  const visible = category === "All" ? firmCards : firmCards.filter((c) => (c.category || "Other") === category);
  const isJournal = activeFirm.id === JOURNAL_ID;

  useEffect(() => setCategory("All"), [firmId]);

  return (
    <section id={id} className={`border-t border-line ${tone}`}>
      <div className="shell py-16 md:py-20">
        <h2 className="section-title">{title}</h2>
        {subtitle && <p className="section-sub">{subtitle}</p>}

        {firms.length > 1 && (
          <div role="tablist" aria-label="Prop firms" className="mt-10 flex flex-wrap gap-2 border-b border-line">
            {firms.map((f) => (
              <button key={f.id} role="tab" aria-selected={f.id === activeFirm.id} onClick={() => setFirmId(f.id)}
                className={`-mb-px flex items-center gap-2 border-b-[3px] px-4 py-3 font-semibold ${f.id === activeFirm.id ? "border-amber text-navy" : "border-transparent text-muted hover:text-navy"}`}>
                {f.logoUrl && <img src={img(f.logoUrl, 64)} alt="" className="h-6 w-6 rounded object-contain" />}{f.name}
              </button>
            ))}
          </div>
        )}

        <div className={`mt-8 grid gap-6 rounded-[var(--radius-panel)] p-6 md:grid-cols-[1fr_auto] md:items-center ${isJournal ? "bg-white ring-1 ring-line" : "bg-paper"}`}>
          <div className="flex items-start gap-4">
            {activeFirm.logoUrl && <img src={img(activeFirm.logoUrl, 128)} alt={`${activeFirm.name} logo`} className="h-14 w-14 shrink-0 rounded-xl bg-white object-contain p-1 ring-1 ring-line" />}
            <div>
              <h3 className="text-2xl font-semibold text-navy">{activeFirm.name}</h3>
              {activeFirm.note && <p className="mt-1 text-muted">{activeFirm.note}</p>}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {activeFirm.promoCode && <CopyCode code={activeFirm.promoCode} />}
            {activeFirm.ctaUrl && <a href={externalHref(activeFirm.ctaUrl)} target="_blank" rel={isJournal ? "noopener noreferrer" : "noopener noreferrer sponsored"} className="btn-navy">{activeFirm.ctaLabel || `Visit ${activeFirm.name}`}</a>}
          </div>
        </div>

        {visible.length > 0 && (
          <>
            <div className="mt-8"><Filters label={`Filter ${activeFirm.name} offers`} options={categories} value={category} onChange={setCategory} /></div>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((card) => (
                <figure key={card.id} className="group">
                  <button onClick={() => setOpen(card)} className="block w-full overflow-hidden rounded-[var(--radius-media)] ring-1 ring-line" aria-label={`Preview ${card.title || "offer"}`}>
                    <img src={img(card.imageUrl, 640)} alt={card.title} loading="lazy" decoding="async" className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                  </button>
                  <figcaption className="mt-3 flex items-start justify-between gap-3">
                    <span>
                      <span className="block font-semibold text-navy">{card.title}</span>
                      {card.expiry && <span className="text-sm text-muted">Ends {new Date(card.expiry).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span>}
                    </span>
                    {(card.promoCode || activeFirm.promoCode) && <CopyCode code={card.promoCode || activeFirm.promoCode} />}
                  </figcaption>
                </figure>
              ))}
            </div>
          </>
        )}
        {disclaimer && <p className="mt-10 max-w-3xl text-sm text-muted">{disclaimer}</p>}
      </div>
      {open && <Lightbox card={open} link={open.linkUrl || activeFirm.ctaUrl} onClose={() => setOpen(null)} />}
    </section>
  );
}

function Lightbox({ card, link, onClose }: { card: PromoCard; link: string; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div role="dialog" aria-modal="true" aria-label={card.title} className="fixed inset-0 z-50 grid place-items-center bg-navy-deep/85 p-4" onClick={onClose}>
      <div className="w-full max-w-2xl" onClick={(e) => e.stopPropagation()}>
        <img src={img(card.imageUrl, 1400)} alt={card.title} className="max-h-[75dvh] w-full rounded-[var(--radius-media)] object-contain" />
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="font-semibold text-white">{card.title}</p>
          <div className="flex gap-2">
            <a href={card.imageUrl} download target="_blank" rel="noopener noreferrer" className="btn-line text-white"><Download size={16} />Download</a>
            {link && <a href={externalHref(link)} target="_blank" rel="noopener noreferrer sponsored" className="btn-amber">Claim offer</a>}
            <button onClick={onClose} className="btn-line text-white" aria-label="Close preview"><X size={18} /></button>
          </div>
        </div>
      </div>
    </div>
  );
}
