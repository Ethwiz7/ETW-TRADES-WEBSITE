import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { ChevronDown, ChevronRight, Menu, X } from "lucide-react";
import { useSettings } from "@/content/hooks";
import type { NavItem } from "@/content/types";
import { externalHref } from "@/lib/format";
import { SmartLink, SocialIcon, socialLabels } from "./ui";

export function usePageMeta(title?: string, description?: string) {
  const { data: site } = useSettings("site");
  useEffect(() => {
    document.title = title ? `${title} | ${site.name}` : `${site.name}: ${site.description}`;
    document.querySelector('meta[name="description"]')?.setAttribute("content", description || site.description);
  }, [title, description, site.name, site.description]);
}

function isActive(href: string, location: string) {
  if (href.startsWith("/#")) return false;
  return href === "/" ? location === "/" : location === href || location.startsWith(`${href}/`);
}

const itemActive = (item: NavItem, location: string) =>
  item.children?.length ? item.children.some((c) => isActive(c.href, location)) : isActive(item.href, location);

/** Every link in the menu, flattened (used by the footer). */
export const flatNav = (nav: NavItem[]) => nav.flatMap((i) => (i.children?.length ? i.children : [i]));

/** A menu item with a small panel of sub-links. Opens on hover or click, closes on Escape. */
function NavDropdown({ item, active }: { item: NavItem; active: boolean }) {
  const [open, setOpen] = useState(false);
  const [location] = useLocation();
  const ref = useRef<HTMLDivElement>(null);
  const timer = useRef<number>();
  useEffect(() => setOpen(false), [location]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);
  return (
    <div ref={ref} className="relative" onMouseEnter={() => { window.clearTimeout(timer.current); setOpen(true); }} onMouseLeave={() => { timer.current = window.setTimeout(() => setOpen(false), 150); }}>
      <button aria-expanded={open} aria-haspopup="true" onClick={() => setOpen(!open)}
        className={`relative flex items-center gap-1 rounded-md px-3 py-2 text-[16px] font-medium transition-colors hover:text-navy ${active || open ? "text-navy" : "text-muted"}`}>
        {item.label}<ChevronDown size={16} className={`transition-transform ${open ? "rotate-180" : ""}`} />
        {active && <span className="absolute inset-x-3 -bottom-[23px] h-[3px] rounded-full bg-amber" />}
      </button>
      {open && (
        <div className="absolute top-full left-1/2 z-50 w-[300px] -translate-x-1/2 pt-3">
          <ul className="rounded-[var(--radius-panel)] border border-line bg-white p-2 shadow-[0_18px_40px_-18px_rgba(19,40,92,.35)]">
            {item.children!.map((c) => (
              <li key={c.href + c.label}>
                <SmartLink href={c.href} onClick={() => setOpen(false)} className="block rounded-xl px-4 py-3 hover:bg-mist">
                  <span className="block font-semibold text-navy">{c.label}</span>
                  {c.description && <span className="block text-sm text-muted">{c.description}</span>}
                </SmartLink>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function Header() {
  const { data: site, ready } = useSettings("site");
  const [location] = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [location]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white shadow-[0_1px_12px_rgba(19,40,92,.06)]">
      <div className="shell flex h-[68px] items-center justify-between gap-6 lg:h-[88px]">
        <Link href="/" className="flex shrink-0 items-center gap-3" aria-label={`${site.name} home`}>
          <img src="/brand/logo-mark.png" alt="" width="52" height="52" className="h-11 w-11 rounded-full lg:h-[52px] lg:w-[52px]" />
          <span className="font-display text-[22px] font-bold tracking-tight text-navy lg:text-[26px]">{site.name}</span>
        </Link>
        <nav className="hidden items-center gap-2 lg:flex" aria-label="Main">
          {ready && site.nav.map((item) => {
            const active = itemActive(item, location);
            if (item.children?.length) return <NavDropdown key={item.label} item={item} active={active} />;
            return (
              <SmartLink key={item.href + item.label} href={item.href} aria-current={active ? "page" : undefined}
                className={`relative whitespace-nowrap rounded-md px-3 py-2 text-[16px] font-medium transition-colors hover:text-navy ${active ? "text-navy" : "text-muted"}`}>
                {item.label}
                {active && <span className="absolute inset-x-3 -bottom-[23px] h-[3px] rounded-full bg-amber" />}
              </SmartLink>
            );
          })}
        </nav>
        <div className="flex items-center gap-2">
          <SmartLink href="/#mentorship" className="btn-navy hidden sm:inline-flex">Apply for mentorship</SmartLink>
          <button className="btn-ghost lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? "Close menu" : "Open menu"}>
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
      {open && (
        <div id="mobile-nav" className="fixed inset-x-0 top-[68px] bottom-0 overflow-y-auto border-t border-line bg-white lg:hidden">
          <nav className="shell grid py-4" aria-label="Main">
            {site.nav.map((item) => item.children?.length ? (
              <div key={item.label} className="border-b border-line py-4">
                <p className="text-sm font-medium text-muted">{item.label}</p>
                {item.children.map((c) => (
                  <SmartLink key={c.href + c.label} href={c.href} onClick={() => setOpen(false)}
                    className={`block py-2 font-display text-2xl font-semibold ${isActive(c.href, location) ? "text-navy" : "text-ink"}`}>
                    {c.label}
                  </SmartLink>
                ))}
              </div>
            ) : (
              <SmartLink key={item.href + item.label} href={item.href} onClick={() => setOpen(false)}
                className={`border-b border-line py-4 font-display text-2xl font-semibold ${isActive(item.href, location) ? "text-navy" : "text-ink"}`}>
                {item.label}
              </SmartLink>
            ))}
            <SmartLink href="/#mentorship" onClick={() => setOpen(false)} className="btn-navy mt-6">Apply for mentorship</SmartLink>
          </nav>
        </div>
      )}
    </header>
  );
}

export function Footer() {
  const { data: site } = useSettings("site");
  const { data: socials, ready: socialsReady } = useSettings("socials");
  const { data: legal } = useSettings("legal");
  const links = socialsReady ? Object.entries(socials).filter(([, url]) => url && url.trim()) : [];

  return (
    <footer className="bg-navy text-white/75">
      <div className="shell grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Link href="/" className="inline-flex items-center gap-3">
            <img src="/brand/logo-mark.png" alt="" width="44" height="44" className="h-11 w-11 rounded-full ring-1 ring-white/15" />
            <span className="font-display text-2xl font-semibold text-white">{site.name}</span>
          </Link>
          <p className="mt-4 max-w-sm">{site.footerNote}</p>
          {links.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-2">
              {links.map(([key, url]) => (
                <li key={key}>
                  <a href={externalHref(url)} target="_blank" rel="noopener noreferrer" aria-label={socialLabels[key] ?? key}
                    className="grid h-10 w-10 place-items-center rounded-full bg-white/8 text-white transition-colors hover:bg-white hover:text-navy">
                    <SocialIcon name={key} className="h-[18px] w-[18px]" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <p className="font-semibold text-white">Explore</p>
          <ul className="mt-4 grid gap-2.5">
            {flatNav(site.nav).map((item) => <li key={item.href + item.label}><SmartLink href={item.href} className="hover:text-white">{item.label}</SmartLink></li>)}
            {!flatNav(site.nav).some((i) => i.href === "/#mentorship") && <li><SmartLink href="/#mentorship" className="hover:text-white">Mentorship</SmartLink></li>}
          </ul>
        </div>
        <div>
          <p className="font-semibold text-white">Legal</p>
          <ul className="mt-4 grid gap-2.5">
            <li><Link href="/legal" className="hover:text-white">{legal.title}</Link></li>
            {legal.pages.map((p) => <li key={p.slug}><Link href={`/legal/${p.slug}`} className="hover:text-white">{p.title}</Link></li>)}
            {site.contactEmail && <li><a href={`mailto:${site.contactEmail}`} className="hover:text-white">{site.contactEmail}</a></li>}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="shell grid gap-3 py-6 text-[13px] text-white/50 md:grid-cols-[auto_1fr] md:gap-10">
          <p>© {new Date().getFullYear()} {site.name}</p>
          <p className="md:text-right">{site.riskWarning}</p>
        </div>
      </div>
    </footer>
  );
}

export function PageShell({ children }: { children: ReactNode }) {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-white focus:px-4 focus:py-2">Skip to content</a>
      <Header />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}

export type Crumb = { label: string; href?: string };

/** "Home › Education › Lesson" trail, so every page has an obvious way back. */
export function Breadcrumbs({ items, className = "" }: { items: Crumb[]; className?: string }) {
  const trail: Crumb[] = [{ label: "Home", href: "/" }, ...items];
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted">
        {trail.map((c, i) => (
          <li key={i} className="flex min-w-0 items-center gap-1.5">
            {i > 0 && <ChevronRight size={14} className="shrink-0 text-muted/60" aria-hidden="true" />}
            {c.href && i < trail.length - 1 ? (
              <Link href={c.href} className="font-medium text-navy hover:underline">{c.label}</Link>
            ) : (
              <span aria-current="page" className="truncate">{c.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Page heading band shared by the inner pages. */
export function PageHero({ title, subtitle, crumbs, ready = true, children }: { title: string; subtitle?: string; crumbs?: Crumb[]; ready?: boolean; children?: ReactNode }) {
  return (
    <section className="bg-mist">
      <div className="shell py-12 md:py-16">
        {crumbs && <Breadcrumbs items={crumbs} className="mb-6" />}
        {ready ? (
          <>
            <h1 className="max-w-4xl font-display text-[clamp(2.2rem,5vw,3.8rem)] font-semibold text-navy">{title}</h1>
            {subtitle && <p className="mt-5 max-w-2xl text-lg text-muted md:text-xl">{subtitle}</p>}
          </>
        ) : (
          <div aria-busy="true"><div className="h-12 w-1/2 animate-pulse rounded-xl bg-white/70" /><div className="mt-5 h-5 w-2/3 max-w-xl animate-pulse rounded bg-white/60" /></div>
        )}
        {children}
      </div>
    </section>
  );
}
