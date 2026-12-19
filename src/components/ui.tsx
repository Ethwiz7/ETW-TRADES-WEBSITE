import type { AnchorHTMLAttributes, ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { externalHref, isExternal } from "@/lib/format";

/** One link component for internal routes, in-page anchors and outside URLs. */
export function SmartLink({ href, children, ...rest }: { href: string; children: ReactNode } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  const url = externalHref(href);
  if (!url) return <span className={rest.className}>{children}</span>;
  if (isExternal(url)) {
    const newTab = /^https?:/i.test(url);
    return <a href={url} {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...rest}>{children}</a>;
  }
  if (url.includes("#")) return <HashLink href={url} {...rest}>{children}</HashLink>;
  return <Link href={url} {...rest}>{children}</Link>;
}

/** "/#section" links: move to the page without a reload, then scroll to the section. */
function HashLink({ href, children, onClick, ...rest }: { href: string; children: ReactNode } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  const [, navigate] = useLocation();
  return (
    <a
      href={href}
      {...rest}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented || event.metaKey || event.ctrlKey) return;
        event.preventDefault();
        const [path, hash] = href.split("#");
        if (path && path !== window.location.pathname) navigate(href);
        else history.replaceState(null, "", `#${hash}`);
        scrollToHash(hash);
      }}
    >
      {children}
    </a>
  );
}

/** Scrolls to an id, waiting briefly for content that is still loading. */
export function scrollToHash(hash: string, tries = 20) {
  const el = hash && document.getElementById(hash);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  else if (tries > 0) window.setTimeout(() => scrollToHash(hash, tries - 1), 100);
}

/** The logo's four rising bars, used as a quiet section marker. */
export function Bars({ className = "", animate = false }: { className?: string; animate?: boolean }) {
  const heights = [5, 8, 11, 15];
  return (
    <svg viewBox="0 0 26 16" className={className} aria-hidden="true">
      {heights.map((h, i) => (
        <rect key={i} x={i * 7} y={16 - h} width="5" height={h} rx="1" fill="currentColor" className={animate ? "rise" : undefined} style={animate ? { animationDelay: `${0.9 + i * 0.08}s` } : undefined} />
      ))}
    </svg>
  );
}

/** Meridians and parallels from the logo's globe, drawn as large line art. */
export function GlobeLines({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 600 600" fill="none" className={className} aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.2">
        <circle cx="300" cy="300" r="290" />
        <ellipse cx="300" cy="300" rx="110" ry="290" />
        <ellipse cx="300" cy="300" rx="210" ry="290" />
        <line x1="300" y1="10" x2="300" y2="590" />
        <path d="M30 190 Q300 150 570 190" />
        <line x1="10" y1="300" x2="590" y2="300" />
        <path d="M30 410 Q300 450 570 410" />
      </g>
    </svg>
  );
}

export function SectionHead({ title, subtitle, light = false, center = false, children }: { title: string; subtitle?: string; light?: boolean; center?: boolean; children?: ReactNode }) {
  return (
    <div className={`max-w-3xl ${center ? "mx-auto text-center [&_p]:mx-auto" : ""}`}>
      <h2 className={`section-title ${light ? "!text-white" : ""}`}>{title}</h2>
      {subtitle && <p className={`section-sub ${light ? "!text-white/70" : ""}`}>{subtitle}</p>}
      {children}
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="panel grid place-items-center px-6 py-16 text-center">
      <Bars className="mb-4 h-5 w-9 text-line" />
      <p className="font-display text-xl font-semibold text-navy">{title}</p>
      {children && <div className="mt-2 max-w-md text-muted">{children}</div>}
    </div>
  );
}

/** Holds a section's space while its content loads. */
export function SectionPlaceholder({ tone = "bg-white", height = "h-[420px]" }: { tone?: string; height?: string }) {
  return (
    <section className={tone} aria-busy="true">
      <div className={`shell ${height} py-20`}>
        <div className="h-9 w-2/5 animate-pulse rounded-lg bg-line/60" />
        <div className="mt-5 h-4 w-3/5 animate-pulse rounded bg-line/50" />
      </div>
    </section>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-[var(--radius-media)] bg-line/60 ${className}`} />;
}

const socialPaths: Record<string, string> = {
  x: "M17.8 3h3.2l-7 8 8.3 10h-6.5l-5-6.6L5 21H1.8l7.5-8.6L1.3 3H8l4.6 6.1L17.8 3Zm-1.1 16.2h1.8L7.4 4.7H5.5l11.2 14.5Z",
  youtube: "M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .6 12a31 31 0 0 0 .4 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1c.3-1.6.4-3.2.4-4.8s-.1-3.2-.4-4.8ZM9.7 15V9l5.8 3-5.8 3Z",
  instagram: "M12 7.2a4.8 4.8 0 1 0 0 9.6 4.8 4.8 0 0 0 0-9.6Zm0 7.9a3.1 3.1 0 1 1 0-6.2 3.1 3.1 0 0 1 0 6.2Zm6.1-8.1a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0ZM21.4 8c-.1-1.6-.4-3-1.6-4.2S17.2 2.3 15.6 2.2C14 2.1 10 2.1 8.4 2.2c-1.6.1-3 .4-4.2 1.6S2.3 6.4 2.2 8C2.1 9.6 2.1 14.4 2.2 16c.1 1.6.4 3 1.6 4.2s2.6 1.5 4.2 1.6c1.6.1 5.6.1 7.2 0 1.6-.1 3-.4 4.2-1.6s1.5-2.6 1.6-4.2c.1-1.6.1-6.4 0-8Zm-2.1 10.3a2.9 2.9 0 0 1-1.6 1.6c-1.1.4-3.8.3-5 .3s-3.9.1-5-.3a2.9 2.9 0 0 1-1.6-1.6c-.4-1.1-.3-3.8-.3-5s-.1-3.9.3-5a2.9 2.9 0 0 1 1.6-1.6c1.1-.4 3.8-.3 5-.3s3.9-.1 5 .3a2.9 2.9 0 0 1 1.6 1.6c.4 1.1.3 3.8.3 5s.1 3.9-.3 5Z",
  telegram: "M21.9 4.4 18.7 19.3c-.2 1-.9 1.3-1.7.8l-4.8-3.5-2.3 2.2c-.3.3-.5.5-1 .5l.3-4.9 8.9-8c.4-.3-.1-.5-.6-.2L6.4 13.1l-4.7-1.5c-1-.3-1-1 .2-1.5L20.5 3c.9-.3 1.6.2 1.4 1.4Z",
  discord: "M20.3 4.4A19.8 19.8 0 0 0 15.4 3l-.6 1.3a18.4 18.4 0 0 0-5.6 0L8.6 3a19.7 19.7 0 0 0-4.9 1.5C.6 9.1-.3 13.6.1 18.1A20 20 0 0 0 6.1 21l1.3-2.1c-.7-.3-1.4-.6-2-1l.5-.4a14.2 14.2 0 0 0 12.2 0l.5.4c-.6.4-1.3.7-2 1l1.3 2.1a20 20 0 0 0 6-3c.5-5.2-.8-9.7-3.6-13.6ZM8 15.3c-1.2 0-2.2-1.1-2.2-2.4s1-2.4 2.2-2.4 2.2 1.1 2.2 2.4-1 2.4-2.2 2.4Zm8 0c-1.2 0-2.2-1.1-2.2-2.4s1-2.4 2.2-2.4 2.2 1.1 2.2 2.4-1 2.4-2.2 2.4Z",
  tiktok: "M16.6 2h-3.4v13.4a2.9 2.9 0 1 1-2.1-2.8V9.2a6.3 6.3 0 1 0 5.5 6.2V8.6a7.9 7.9 0 0 0 4.6 1.5V6.7a4.6 4.6 0 0 1-4.6-4.7Z",
  whatsapp: "M12 2a9.9 9.9 0 0 0-8.6 14.9L2 22l5.3-1.4A9.9 9.9 0 1 0 12 2Zm0 18.1c-1.5 0-2.9-.4-4.2-1.1l-.3-.2-3.1.8.8-3-.2-.3A8.2 8.2 0 1 1 12 20.1Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.4-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 2.9 2.9 0 0 0-.9 2.1c0 1.2.9 2.4 1 2.6.1.2 1.8 2.7 4.2 3.7 1.6.7 2.2.7 3 .6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.2-.4Z",
};

export function SocialIcon({ name, className = "h-5 w-5" }: { name: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d={socialPaths[name] ?? ""} />
    </svg>
  );
}

export const socialLabels: Record<string, string> = { x: "X", youtube: "YouTube", instagram: "Instagram", telegram: "Telegram", discord: "Discord", tiktok: "TikTok", whatsapp: "WhatsApp" };
