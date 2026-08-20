import { type FormEvent, type ReactNode, useEffect, useMemo, useState } from "react";
import { Link, Route, Switch, useLocation, useParams } from "wouter";
import { ArrowRight, ArrowUpRight, BadgeCheck, BarChart3, BookOpen, CalendarDays, Check, ChevronRight, Clock3, ExternalLink, FileText, Globe2, GraduationCap, LayoutDashboard, Landmark, List as ListIcon, Lock, LogOut, Mail, Menu, Pencil, Play, Plus, Quote, Search, Send, ShieldCheck, SlidersHorizontal, Tag, Target, Trash2, Users, Video, X } from "lucide-react";
import { FaDiscord, FaInstagram, FaTelegram, FaXTwitter, FaYoutube } from "react-icons/fa6";
import { QueryClient, QueryClientProvider, useQuery, useQueryClient } from "@tanstack/react-query";
import { ErrorBoundary } from "@/components/error-boundary";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import logo from "@assets/image_1787251466797.png";
import educationArt from "@assets/image_1787251410456.png";
import articleArt from "@assets/image_1787251439023.png";
import homeReference from "@assets/image_1787251282925.png";
import { newsletterPersistence } from "@/lib/persistence";
import { uploadEducationImage } from "@/lib/cloudinary";
import { fetchCollection, saveItem, deleteItem, fetchSettings, saveSettings, isFirebaseConfigured } from "@/lib/content";
import { onAdminAuthChanged, adminSignIn, adminSignOut, isAuthConfigured } from "@/lib/auth";

const queryClient = new QueryClient();

type Lesson = { id: number; title: string; category: string; description: string; image: string; minutes: number; type: "Article" | "Video"; youtube?: string; badge: string; tone: "green" | "red" | "mixed" };
type BlogPost = { id: number; title: string; excerpt: string; category: string; date: string; minutes: number; image: string; chartTone: "green" | "red" | "mixed"; chartLabel: string };
const blogCategories = ["All", "Market Analysis", "Strategy", "Psychology", "News"] as const;
type Broker = { id: number; name: string; initials: string; color: string; note: string; offer: string; code: string; badge?: string; url: string };

const lessons: Lesson[] = [
  { id: 1, title: "How to Trade Asia Using the ETW Fractal Model", category: "Fractal model", description: "A patient framework for reading the Asia session without forcing a setup.", image: educationArt, minutes: 12, type: "Video", youtube: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", badge: "ASIA\nENTRIES", tone: "green" },
  { id: 2, title: "Positional Entries — Enter Before the Expansion", category: "Core concepts", description: "Learn where a protected swing gives you permission to participate before momentum arrives.", image: articleArt, minutes: 9, type: "Article", badge: "POSITIONAL\nENTRIES", tone: "mixed" },
  { id: 3, title: "Using PSP to Confirm Swing Points", category: "Core concepts", description: "A clear checklist for separating meaningful swing points from market noise.", image: educationArt, minutes: 8, type: "Video", youtube: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", badge: "HOW TO USE\nPSP", tone: "mixed" },
  { id: 4, title: "Quiet Moving Your Stop Loss Before You Know This", category: "Risk management", description: "Why a stop belongs where the trade idea is wrong, not where the emotion feels comfortable.", image: homeReference, minutes: 7, type: "Article", badge: "STOP LOSS\nRULES", tone: "red" },
  { id: 5, title: "The Only Points of Interest That Matter", category: "Fractal model", description: "Reduce chart clutter with a hierarchy of levels that deserve your attention.", image: educationArt, minutes: 10, type: "Article", badge: "KEY\nLEVELS", tone: "green" },
  { id: 6, title: "How to Confirm Daily Profile", category: "Advanced concepts", description: "Use the high and low of day as context, never as a standalone signal.", image: articleArt, minutes: 11, type: "Video", youtube: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", badge: "DAILY\nPROFILE", tone: "mixed" },
];

const posts: BlogPost[] = [
  { id: 1, title: "Understanding Market Structure: A Complete Guide", excerpt: "Learn how to read market structure like an institutional trader — identifying swing highs, swing lows, and the shifts that signal real reversals.", category: "Strategy", date: "Aug 10, 2026", minutes: 8, image: articleArt, chartTone: "mixed", chartLabel: "Swing High" },
  { id: 2, title: "Weekly Market Recap: Dollar Strength and Key Levels to Watch", excerpt: "A look back at the week's biggest moves and the levels worth marking on your charts before Monday's open.", category: "Market Analysis", date: "Aug 15, 2026", minutes: 5, image: homeReference, chartTone: "red", chartLabel: "Key Level" },
  { id: 3, title: "Positional Entries — Enter Before the Expansion", excerpt: "A practical look at protected swings, timing, and the discipline to wait for the market to prove your read.", category: "Strategy", date: "Aug 08, 2026", minutes: 6, image: articleArt, chartTone: "green", chartLabel: "Entry Zone" },
  { id: 4, title: "The Journal Entry That Exposed My Best Trade", excerpt: "What changes when you study execution quality instead of only studying the outcome.", category: "Psychology", date: "Jul 27, 2026", minutes: 5, image: educationArt, chartTone: "mixed", chartLabel: "Swing Low" },
  { id: 5, title: "Three Questions Before You Touch the Chart", excerpt: "A pre-market ritual for traders who want fewer decisions and better ones.", category: "Psychology", date: "Jul 14, 2026", minutes: 4, image: homeReference, chartTone: "green", chartLabel: "Reversal" },
  { id: 6, title: "ETWTrades Launches an Updated Trading Journal", excerpt: "New session tagging, faster entry logging, and a cleaner weekly review — here's what changed and why.", category: "News", date: "Aug 05, 2026", minutes: 3, image: educationArt, chartTone: "red", chartLabel: "Update" },
];

const brokers: Broker[] = [
  { id: 1, name: "Pepperstone", initials: "P", color: "#1a4a8a", note: "Ultra-low spreads for serious traders. Regulated by FCA, ASIC, CySEC.", offer: "20% OFF Commission", code: "ETWPEP20", badge: "Most Popular", url: "https://pepperstone.com" },
  { id: 2, name: "IC Markets", initials: "IM", color: "#0f5f3e", note: "Raw spreads from 0.0 pips. Regulated by ASIC, CySEC, SCB.", offer: "Exclusive Rebates", code: "ETWIC", url: "https://www.icmarkets.com" },
  { id: 3, name: "FTMO", initials: "F", color: "#14151a", note: "Trade funded capital up to $200k with up to 90% profit split.", offer: "10% OFF Challenge", code: "ETWFTMO", url: "https://ftmo.com" },
  { id: 4, name: "Exness", initials: "E", color: "#b8302a", note: "Instant withdrawals and ultra-fast execution on every major pair.", offer: "15% OFF Spreads", code: "ETWEXN", url: "https://www.exness.com" },
  { id: 5, name: "OANDA", initials: "O", color: "#1f4fd8", note: "Straightforward pricing and a clean path for FX learners.", offer: "Zero Commission Trading", code: "ETWOANDA", url: "https://www.oanda.com" },
  { id: 6, name: "Vantage", initials: "V", color: "#14151a", note: "Flexible leverage and fast funding for active intraday traders.", offer: "$50 Deposit Bonus", code: "ETWVAN", url: "https://www.vantagemarkets.com" },
];

const categories = ["Library", "Fractal model", "Core concepts", "Risk management", "Advanced concepts"];

type HomepageSettings = { hero: string };
type CtaItem = { label: string; href: string };
type CtaSettings = { items: CtaItem[] };
const defaultCtas: CtaItem[] = [{ label: "Start with the library", href: "/education" }, { label: "Open the trading journal", href: "/trading-journal" }, { label: "Browse all lessons", href: "/education" }];
const defaultHomepage: HomepageSettings = { hero: "Trade less. See more." };

/**
 * Live content hooks. Each reads from Firestore (via src/lib/content.ts) when
 * Firebase is configured, and falls back to the local seed/demo data above
 * otherwise (or if a collection is still empty). The Admin page writes
 * through these same collections, so edits made in /admin appear on the
 * public pages immediately after a save.
 */
function useBrokers() {
  return useQuery({ queryKey: ["content", "brokers"], queryFn: async () => { const remote = await fetchCollection<Broker>("brokers"); return remote && remote.length > 0 ? remote : brokers; }, staleTime: 30_000 });
}
function useLessons() {
  return useQuery({ queryKey: ["content", "lessons"], queryFn: async () => { const remote = await fetchCollection<Lesson>("lessons"); return remote && remote.length > 0 ? remote : lessons; }, staleTime: 30_000 });
}
function usePosts() {
  return useQuery({ queryKey: ["content", "posts"], queryFn: async () => { const remote = await fetchCollection<BlogPost>("posts"); return remote && remote.length > 0 ? remote : posts; }, staleTime: 30_000 });
}
function useHomepageSettings() {
  return useQuery({ queryKey: ["content", "settings", "homepage"], queryFn: async () => (await fetchSettings<HomepageSettings>("homepage")) ?? defaultHomepage, staleTime: 30_000 });
}
function useCtaSettings() {
  return useQuery({ queryKey: ["content", "settings", "ctas"], queryFn: async () => (await fetchSettings<CtaSettings>("ctas")) ?? { items: defaultCtas }, staleTime: 30_000 });
}

function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-3" data-testid="link-logo">
      <img src={logo} alt="ETW Trades" className={compact ? "h-9 w-9 rounded-full object-cover" : "h-11 w-11 rounded-full object-cover"} />
      {!compact && <span className="hidden text-sm font-semibold tracking-[.18em] text-[hsl(var(--foreground))] sm:block">ETW <span className="text-[hsl(var(--secondary))]">TRADES</span></span>}
    </Link>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const [location] = useLocation();
  const nav = [
    { href: "/trading-journal", label: "Trading Journal" },
    { href: "/brokers", label: "Brokers" },
    { href: "/education", label: "Education" },
    { href: "/blog", label: "Field Notes" },
  ];
  return (
    <header className="sticky top-0 z-30 border-b border-[hsl(var(--foreground)/.1)] bg-[hsl(var(--background)/.9)] backdrop-blur-md">
      <div className="etw-shell flex h-[74px] items-center justify-between">
        <Logo />
        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary navigation">
          {nav.map((item) => <Link key={item.href} href={item.href} className={`etw-link text-sm font-medium ${location.startsWith(item.href) ? "text-[hsl(var(--secondary))]" : "text-[hsl(var(--muted-foreground))]"}`} data-testid={`link-nav-${item.label.toLowerCase().replaceAll(" ", "-")}`}>{item.label}</Link>)}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          <Link href="/education" className="etw-btn etw-btn-ghost !px-4 !py-2 text-sm" data-testid="link-browse-library">Browse library <ArrowUpRight size={15} /></Link>
          <Link href="/trading-journal" className="etw-btn etw-btn-primary !px-4 !py-2 text-sm" data-testid="link-open-journal">Open journal <ArrowRight size={15} /></Link>
        </div>
        <button className="rounded-md p-2 md:hidden" onClick={() => setOpen(!open)} aria-label={open ? "Close menu" : "Open menu"} data-testid="button-mobile-menu">{open ? <X size={22} /> : <Menu size={22} />}</button>
      </div>
      {open && <div className="etw-shell border-t border-[hsl(var(--foreground)/.1)] py-4 md:hidden">
        <nav className="grid gap-1" aria-label="Mobile navigation">
          {nav.map((item) => <Link key={item.href} onClick={() => setOpen(false)} href={item.href} className="rounded-lg px-3 py-3 text-sm font-semibold hover:bg-[hsl(var(--muted))]" data-testid={`link-mobile-${item.label.toLowerCase().replaceAll(" ", "-")}`}>{item.label}</Link>)}
          <Link onClick={() => setOpen(false)} href="/trading-journal" className="mt-2 etw-btn etw-btn-primary" data-testid="link-mobile-journal">Open journal <ArrowRight size={15} /></Link>
        </nav>
      </div>}
    </header>
  );
}

function Newsletter() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<{ type: "idle" | "loading" | "success" | "error"; message: string }>({ type: "idle", message: "" });
  async function submit(event: FormEvent) {
    event.preventDefault();
    setStatus({ type: "loading", message: "Saving your seat..." });
    const result = await newsletterPersistence.subscribe(email);
    setStatus({ type: result.ok ? "success" : "error", message: result.message });
    if (result.ok) setEmail("");
  }
  return <section className="border-y border-[#dde5f7] bg-[#edf1fb] text-[#1a1a2e]">
    <div className="etw-shell py-16 text-center md:py-20">
      <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Join the ETWTrades Newsletter</h2>
      <p className="mx-auto mt-3 max-w-md text-sm text-[hsl(var(--muted-foreground))]">Subscribe to get our latest content by email.</p>
      <form onSubmit={submit} className="mx-auto mt-7 flex max-w-md flex-col gap-2.5 sm:flex-row" noValidate>
        <label htmlFor="newsletter-email" className="sr-only">Email address</label>
        <input id="newsletter-email" className="etw-input !rounded-full !border-transparent !bg-white !text-[#2b2b2b] shadow-sm placeholder:!text-[#8a8a8a]" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email Address" required data-testid="input-newsletter-email" />
        <button disabled={status.type === "loading"} className="etw-btn etw-btn-primary !rounded-full shrink-0" type="submit" data-testid="button-newsletter-submit">{status.type === "loading" ? "Saving..." : "Subscribe"}</button>
      </form>
      <p className={`mt-4 text-xs ${status.type === "error" ? "text-[#c24747]" : "text-[hsl(var(--muted-foreground))]"}`} role="status" data-testid="status-newsletter">{status.message || "We won't send you spam. Unsubscribe at any time."}</p>
    </div>
  </section>;
}

function Footer() {
  return <footer className="etw-footer">
    <Newsletter />
    <div className="etw-footer-bar !bg-white !border-[#e9edf6]">
      <div className="etw-shell flex flex-col items-center justify-between gap-5 py-5 text-xs text-[#6d6d6d] sm:flex-row">
        <div className="flex items-center gap-2.5">
          <img src={logo} alt="ETWTrades" className="h-7 w-7 rounded-full object-cover" />
          <span className="font-semibold text-[hsl(var(--foreground))]">ETWTrades</span>
          <span className="text-[#8a8a8a]">© 2026 ETWTrades. All Rights Reserved</span>
          <span className="text-[#c3c9d6]">—</span>
          <a href="#" className="text-[hsl(var(--secondary))] hover:underline" data-testid="link-legal">Legal</a>
        </div>
        <div className="flex items-center gap-4 text-[#6b7280]">
          <a href="https://x.com" target="_blank" rel="noreferrer" aria-label="X" data-testid="link-social-x"><FaXTwitter size={19} /></a>
          <a href="https://www.youtube.com" target="_blank" rel="noreferrer" aria-label="YouTube" data-testid="link-social-youtube"><FaYoutube size={19} /></a>
          <a href="https://www.instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram" data-testid="link-social-instagram"><FaInstagram size={19} /></a>
          <a href="https://t.me" target="_blank" rel="noreferrer" aria-label="Telegram" data-testid="link-social-telegram"><FaTelegram size={19} /></a>
          <a href="https://discord.com" target="_blank" rel="noreferrer" aria-label="Discord" data-testid="link-social-discord"><FaDiscord size={19} /></a>
        </div>
      </div>
    </div>
  </footer>;
}

function PageFrame({ children, footer = true }: { children: ReactNode; footer?: boolean }) {
  return <div className="etw-noise min-h-[100dvh] bg-[hsl(var(--background))] text-[hsl(var(--foreground))]"><Header />{children}{footer && <Footer />}</div>;
}

function SectionLabel({ children, number }: { children: ReactNode; number?: string }) {
  return <div className="mb-4 flex items-center gap-3"><span className="etw-mono text-[hsl(var(--secondary))]">{number ?? "—"}</span><span className="h-px w-8 bg-[hsl(var(--accent))]" /><span className="etw-mono text-[hsl(var(--muted-foreground))]">{children}</span></div>;
}

function HomeHeader() {
  const [open, setOpen] = useState(false);
  const nav = [
    { href: "/brokers", label: "Brokers" },
    { href: "/trading-journal", label: "Trading Journal" },
    { href: "/education", label: "Trading Education" },
    { href: "/blog", label: "Blog" },
  ];
  return (
    <header className="sticky top-0 z-30 border-b border-[hsl(var(--foreground)/.08)] bg-white/90 backdrop-blur-md">
      <div className="etw-shell flex h-[74px] items-center justify-between">
        <Link href="/" className="flex items-center gap-3" data-testid="link-logo">
          <img src={logo} alt="ETWTrades" className="h-10 w-10 rounded-full object-cover" />
          <span className="text-xl font-bold text-[hsl(var(--foreground))]">ETWTrades</span>
        </Link>
        <nav className="hidden items-center gap-9 md:flex" aria-label="Primary navigation">
          {nav.map((item) => <Link key={item.href} href={item.href} className="text-sm font-medium text-[hsl(var(--foreground))] transition hover:text-[hsl(var(--secondary))]" data-testid={`link-nav-${item.label.toLowerCase().replaceAll(" ", "-")}`}>{item.label}</Link>)}
        </nav>
        <button className="rounded-md p-2 md:hidden" onClick={() => setOpen(!open)} aria-label={open ? "Close menu" : "Open menu"} data-testid="button-mobile-menu">{open ? <X size={22} /> : <Menu size={22} />}</button>
      </div>
      {open && <div className="etw-shell border-t border-[hsl(var(--foreground)/.08)] py-4 md:hidden">
        <nav className="grid gap-1" aria-label="Mobile navigation">
          {nav.map((item) => <Link key={item.href} onClick={() => setOpen(false)} href={item.href} className="rounded-lg px-3 py-3 text-sm font-semibold hover:bg-[hsl(var(--muted))]" data-testid={`link-mobile-${item.label.toLowerCase().replaceAll(" ", "-")}`}>{item.label}</Link>)}
        </nav>
      </div>}
    </header>
  );
}

function HomeCard({ eyebrow, dark, icons, icon: Icon, title }: { eyebrow: string; dark?: boolean; icons?: typeof ArrowRight[]; icon?: typeof ArrowRight; title: string }) {
  return (
    <div className="text-left">
      <p className="etw-mono mb-3 text-[11px] font-medium uppercase tracking-[.12em] text-[hsl(var(--muted-foreground))]">{eyebrow}</p>
      <div className={`flex h-[150px] flex-col justify-between rounded-2xl p-5 ${dark ? "bg-[hsl(var(--primary))]" : "bg-[hsl(var(--muted))]"}`}>
        {icons ? (
          <div className="flex items-center gap-3 text-[hsl(var(--primary-foreground)/.7)]">
            {icons.map((IconItem, index) => <IconItem key={index} size={16} />)}
          </div>
        ) : Icon ? (
          <div className="text-[hsl(var(--secondary))]"><Icon size={22} /></div>
        ) : null}
        <p className={`text-sm font-extrabold uppercase leading-tight ${dark ? "text-[hsl(var(--primary-foreground))]" : "text-[hsl(var(--foreground))]"}`}>
          {title.split("\n").map((line, index) => <span key={index} className="block">{line}</span>)}
        </p>
      </div>
    </div>
  );
}

function Home() {
  const features = [
    { icon: Landmark, copy: "Discover our trusted Broker partners with exclusive discounts for ETWTrades members.", href: "/brokers" },
    { icon: BookOpen, copy: "An automatic tool to spot high-probability setups and track your trading performance.", href: "/trading-journal" },
    { icon: GraduationCap, copy: "The standard of trading education and guidance for consistent, profitable traders.", href: "/education" },
    { icon: Mail, copy: "Trading concepts, strategies, techniques, and insights delivered to your inbox.", href: "/blog" },
  ];
  return <div className="etw-noise min-h-[100dvh] bg-white text-[hsl(var(--foreground))]">
    <HomeHeader />
    <main>
      <section className="relative overflow-hidden bg-gradient-to-b from-[hsl(var(--muted)/.5)] to-white">
        <div className="etw-shell py-16 md:py-24">
          <div className="mx-auto max-w-3xl text-center">
            <div className="grid grid-cols-3 gap-4 sm:gap-6">
              <HomeCard eyebrow="Brokers" dark icons={[ArrowRight, Landmark, ShieldCheck, ListIcon]} title={"BEST BROKERS\nDISCOUNT"} />
              <HomeCard eyebrow="Trading Journal" icon={BookOpen} title={"TRADING\nJOURNAL"} />
              <HomeCard eyebrow="Trading Education" icon={GraduationCap} title={"TRADING\nEDUCATION"} />
            </div>
            <h1 className="mt-14 text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl md:text-6xl">Master the Market with ETWTrades</h1>
            <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-[hsl(var(--muted-foreground))] md:text-lg">Cut through the noise with a simple, repeatable trading system built around how the markets actually reverse. ETWTrades' private trading system, now available to the world.</p>
            <div className="mt-9">
              <Link href="/education" className="etw-btn etw-btn-primary !rounded-full !px-7 !py-3.5" data-testid="link-hero-education">Explore the Education Center</Link>
            </div>
          </div>
        </div>
      </section>
      <section className="border-t border-[hsl(var(--foreground)/.08)] bg-white">
        <div className="etw-shell divide-y divide-[hsl(var(--foreground)/.08)] py-14 sm:grid sm:grid-cols-4 sm:divide-x sm:divide-y-0 md:py-16">
          {features.map(({ icon: Icon, copy, href }) => <div key={copy} className="flex flex-col items-center px-4 py-8 text-center sm:py-0">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[hsl(var(--muted))] text-[hsl(var(--secondary))]"><Icon size={20} /></span>
            <p className="mt-5 max-w-[220px] text-sm leading-6 text-[hsl(var(--muted-foreground))]">{copy}</p>
            <Link href={href} className="mt-5 flex items-center gap-1.5 text-sm font-semibold text-[hsl(var(--secondary))]" data-testid={`link-home-feature-${href.replace("/", "")}`}>Explore <ArrowRight size={14} /></Link>
          </div>)}
        </div>
      </section>
    </main>
    <Footer />
  </div>;
}

function ChartThumb({ tone, seed }: { tone: "green" | "red" | "mixed"; seed: number }) {
  const bars = Array.from({ length: 22 }, (_, index) => {
    const n = Math.sin(seed * 12.9898 + index * 78.233) * 43758.5453;
    const frac = n - Math.floor(n);
    const height = 14 + frac * 58;
    const bullish = tone === "green" ? frac > 0.28 : tone === "red" ? frac > 0.72 : index % 2 === 0 ? frac > 0.4 : frac > 0.6;
    return { height, bullish };
  });
  return (
    <svg viewBox="0 0 320 160" className="h-full w-full" preserveAspectRatio="none" aria-hidden="true">
      <rect width="320" height="160" fill="#0e1220" />
      {Array.from({ length: 5 }, (_, index) => <line key={index} x1={0} x2={320} y1={20 + index * 30} y2={20 + index * 30} stroke="#ffffff" strokeOpacity="0.05" strokeWidth="1" />)}
      {bars.map((bar, index) => {
        const x = 10 + index * 14;
        const color = bar.bullish ? "#34c88a" : "#e5615f";
        const midY = 150 - bar.height;
        return <g key={index}>
          <line x1={x + 5} x2={x + 5} y1={midY - 12} y2={midY + bar.height + 10} stroke={color} strokeOpacity="0.55" strokeWidth="1.5" />
          <rect x={x} y={midY} width="10" height={bar.height} rx="1.5" fill={color} />
        </g>;
      })}
    </svg>
  );
}

function LessonCard({ lesson }: { lesson: Lesson }) {
  return <Link href={`/education/${lesson.id}`} className="etw-card group block overflow-hidden rounded-2xl" data-testid={`card-lesson-${lesson.id}`}>
    <div className="relative h-44 overflow-hidden">
      <ChartThumb tone={lesson.tone} seed={lesson.id} />
      <span className="absolute left-4 top-4 rounded-xl bg-[hsl(var(--secondary))] px-3.5 py-2 text-xs font-extrabold uppercase leading-tight text-white shadow-lg">
        {lesson.badge.split("\n").map((line, index) => <span key={index} className="block">{line}</span>)}
      </span>
      <span className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-xs text-[hsl(var(--muted-foreground))] shadow-sm"><Clock3 size={12} /> {lesson.minutes} min</span>
    </div>
    <div className="p-5"><p className="etw-mono text-[hsl(var(--secondary))]">{lesson.category}</p><h3 className="mt-3 text-lg font-semibold leading-snug">{lesson.title}</h3><p className="mt-2 line-clamp-2 text-sm leading-6 text-[hsl(var(--muted-foreground))]">{lesson.description}</p><span className="mt-5 flex items-center gap-2 text-sm font-semibold text-[hsl(var(--secondary))]">Open lesson <ChevronRight size={15} className="transition group-hover:translate-x-1" /></span></div>
  </Link>;
}

function PageIntro({ eyebrow, title, children }: { eyebrow: string; title: ReactNode; children: ReactNode }) {
  return <section className="etw-grid border-b border-[hsl(var(--foreground)/.12)] py-20 md:py-28"><div className="etw-shell"><SectionLabel>{eyebrow}</SectionLabel><h1 className="etw-display max-w-5xl text-6xl leading-[.9] md:text-8xl">{title}</h1><div className="mt-7 max-w-2xl text-base leading-7 text-[hsl(var(--muted-foreground))]">{children}</div></div></section>;
}

function CenteredIntro({ eyebrow, titleStart, titleEnd, children }: { eyebrow?: string; titleStart: string; titleEnd: ReactNode; children: ReactNode }) {
  return <section className="bg-white py-16 text-center md:py-24">
    <div className="etw-shell">
      {eyebrow && <p className="mb-4 flex items-center justify-center gap-2 text-sm font-semibold text-[hsl(var(--secondary))]"><span className="h-1.5 w-1.5 rounded-full bg-[hsl(var(--secondary))]" />{eyebrow}</p>}
      <h1 className="mx-auto max-w-4xl text-4xl font-extrabold leading-[1.1] tracking-tight text-[hsl(var(--foreground))] sm:text-5xl md:text-6xl">{titleStart} <span className="text-[hsl(var(--secondary))]">{titleEnd}</span></h1>
      <div className="mx-auto mt-6 max-w-2xl text-base leading-7 text-[hsl(var(--muted-foreground))]">{children}</div>
    </div>
  </section>;
}

function JournalPage() {
  const rows = ["The setup", "The context", "The execution", "The review"];
  const stats = [{ value: "18k+", label: "Sessions logged" }, { value: "4.8/5", label: "Average rating" }, { value: "3 min", label: "To log a trade" }];
  return <PageFrame><main>
    <PageIntro eyebrow="The ETW Trading Journal" title={<>Your trades,<br /><em className="text-[hsl(var(--secondary))]">in context.</em></>}>
      <p>The ETW Trading Journal is a focused workspace for documenting the decisions around a trade — before, during, and after the click. It is live today and already used by traders building a repeatable process.</p>
      <div className="mt-7 flex flex-col gap-3 sm:flex-row">
        <a href="https://app.etwtrades.com" target="_blank" rel="noreferrer" className="etw-btn etw-btn-primary w-fit" data-testid="link-journal-open">Open the journal <ArrowUpRight size={16} /></a>
        <a href="#journal-features" className="etw-btn etw-btn-ghost w-fit" data-testid="link-journal-features">See what is inside <ArrowRight size={16} /></a>
      </div>
      <div className="mt-9 flex flex-wrap gap-8">{stats.map((stat) => <div key={stat.label}><p className="etw-display text-3xl">{stat.value}</p><p className="etw-mono mt-1 text-[hsl(var(--muted-foreground))]">{stat.label}</p></div>)}</div>
    </PageIntro>
    <section id="journal-features" className="etw-shell py-24 md:py-32"><div className="grid gap-14 md:grid-cols-[.7fr_1.3fr]"><div><SectionLabel number="01">Designed for review</SectionLabel><h2 className="etw-display text-5xl leading-none md:text-7xl">A record you can actually use.</h2></div><div className="divide-y divide-[hsl(var(--foreground)/.12)]">{rows.map((row, index) => <div key={row} className="group flex gap-5 py-7 first:pt-0"><span className="etw-mono pt-1 text-[hsl(var(--accent-foreground))]">{String(index + 1).padStart(2, "0")}</span><div><h3 className="text-2xl font-semibold">{row}</h3><p className="mt-2 max-w-xl text-sm leading-6 text-[hsl(var(--muted-foreground))]">{["Define the idea before the chart starts negotiating with you.", "Capture the session, levels, and reason this trade is worth your attention.", "Log the parts you controlled, not just whether the position won.", "Tag the lesson so your next week has something concrete to improve."][index]}</p></div><ArrowUpRight size={19} className="ml-auto shrink-0 text-[hsl(var(--muted-foreground))] transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[hsl(var(--secondary))]" /></div>)}</div></div></section>
    <section className="bg-[hsl(var(--primary))] py-20 text-[hsl(var(--primary-foreground))] md:py-28"><div className="etw-shell grid gap-10 md:grid-cols-2 md:items-center"><div><SectionLabel number="02">Inside the workspace</SectionLabel><h2 className="etw-display text-5xl leading-none md:text-7xl">Make the invisible work visible.</h2><p className="mt-6 max-w-lg leading-7 text-[hsl(var(--primary-foreground)/.65)]">A precise template for the parts of trading that rarely make it into a screenshot: conviction, invalidation, attention, and the decision to stand down.</p><a href="https://app.etwtrades.com" target="_blank" rel="noreferrer" className="etw-btn etw-btn-gold mt-7 w-fit" data-testid="link-journal-open-secondary">Open the journal <ArrowUpRight size={15} /></a></div><div className="rounded-2xl border border-[hsl(var(--primary-foreground)/.15)] bg-[hsl(var(--primary-foreground)/.06)] p-5"><div className="flex items-center justify-between border-b border-[hsl(var(--primary-foreground)/.12)] pb-4"><span className="etw-mono text-[hsl(var(--accent))]">Session / 14 Aug</span><span className="rounded-full bg-[hsl(var(--secondary)/.3)] px-2 py-1 text-xs text-[hsl(var(--primary-foreground)/.7)]">Reviewing</span></div><div className="mt-6 grid gap-3">{["Bias: range expansion after protected low", "Risk: 0.45R · Patience: 8 / 10", "What changed: waited for the second confirmation"].map((text) => <div key={text} className="flex items-start gap-3 rounded-lg bg-[hsl(var(--primary-foreground)/.06)] p-3 text-sm text-[hsl(var(--primary-foreground)/.72)]"><Check size={15} className="mt-0.5 text-[hsl(var(--accent))]" />{text}</div>)}</div><div className="mt-6 h-24 rounded-lg border border-[hsl(var(--primary-foreground)/.12)] bg-[linear-gradient(135deg,transparent_48%,hsl(var(--accent)/.7)_49%,hsl(var(--accent)/.7)_51%,transparent_52%)] opacity-70" /></div></div></section>
    <section className="etw-shell py-24 md:py-32"><SectionLabel number="03">Works where you already trade</SectionLabel><h2 className="etw-display max-w-2xl text-5xl leading-[.95] md:text-7xl">One tab open next to your charts.</h2><div className="mt-14 grid gap-5 md:grid-cols-3">{[{ icon: Globe2, title: "Web-based", copy: "No install. Log in from any desk, laptop, or trading machine and pick up where you left off." }, { icon: ShieldCheck, title: "Private by default", copy: "Your entries stay yours. Export your history any time, in full." }, { icon: CalendarDays, title: "Built for daily use", copy: "A three-minute entry after every session is enough to keep the record honest." }].map(({ icon: Icon, title, copy }) => <div key={title} className="etw-card rounded-2xl p-7"><Icon size={22} className="text-[hsl(var(--secondary))]" /><h3 className="mt-5 text-xl font-semibold">{title}</h3><p className="mt-3 text-sm leading-6 text-[hsl(var(--muted-foreground))]">{copy}</p></div>)}</div></section>
    <section className="bg-[hsl(var(--muted)/.4)] py-24 md:py-32"><div className="etw-shell mx-auto max-w-3xl text-center"><SectionLabel number="04">Start today</SectionLabel><h2 className="etw-display text-5xl md:text-7xl">Your next trade deserves a better record.</h2><p className="mx-auto mt-5 max-w-xl leading-7 text-[hsl(var(--muted-foreground))]">The journal is live now. Bring your next session and see what changes when review becomes routine.</p><a href="https://app.etwtrades.com" target="_blank" rel="noreferrer" className="etw-btn etw-btn-primary mt-8 w-fit" data-testid="link-journal-open-footer">Open the journal <ArrowUpRight size={16} /></a></div></section>
  </main></PageFrame>;
}

function BrokerCard({ broker }: { broker: Broker }) {
  return <article className="flex flex-col rounded-2xl border border-[hsl(var(--foreground)/.1)] bg-white p-6 shadow-sm" data-testid={`card-broker-${broker.id}`}>
    <div className="flex items-start justify-between gap-3">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white" style={{ backgroundColor: broker.color }}>{broker.initials}</span>
        <div className="flex items-center gap-1.5">
          <h3 className="font-semibold leading-tight">{broker.name}</h3>
          <BadgeCheck size={15} className="text-[hsl(var(--secondary))]" />
        </div>
      </div>
      {broker.badge && <span className="shrink-0 rounded-full bg-[hsl(var(--secondary))] px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-white">{broker.badge}</span>}
    </div>
    <p className="mt-3 text-sm leading-6 text-[hsl(var(--muted-foreground))]">{broker.note}</p>
    <div className="mt-5 flex items-center justify-between gap-2 rounded-full border border-[hsl(var(--foreground)/.1)] px-4 py-2.5 text-xs sm:text-sm">
      <span className="text-[hsl(var(--secondary))]">{broker.offer} — Code: <strong>{broker.code}</strong></span>
      <Tag size={14} className="shrink-0 text-[hsl(var(--muted-foreground))]" />
    </div>
    <a href={broker.url} target="_blank" rel="noreferrer" className="etw-btn etw-btn-primary !rounded-full mt-4 w-full justify-center" data-testid={`link-broker-${broker.id}`}>Get Discount <ArrowRight size={15} /></a>
  </article>;
}

function BrokersPage() {
  const [query, setQuery] = useState("");
  const { data: brokerList = brokers } = useBrokers();
  const visible = brokerList.filter((broker) => `${broker.name} ${broker.note}`.toLowerCase().includes(query.toLowerCase()));
  return <PageFrame><main>
    <CenteredIntro eyebrow="Verified Partners" titleStart="Trusted" titleEnd="Broker Partners">
      <p>ETWTrades has partnered with industry-leading brokers to give our members exclusive discounts, better spreads, and the trading conditions you need to execute your edge.</p>
    </CenteredIntro>
    <section className="etw-shell pb-24 md:pb-32">
      <div className="mx-auto mb-8 max-w-sm">
        <div className="relative"><Search size={16} className="absolute left-4 top-3.5 text-[hsl(var(--muted-foreground))]" /><input className="etw-input !rounded-full pl-10" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by broker name" aria-label="Search brokers" data-testid="input-broker-search" /></div>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{visible.map((broker) => <BrokerCard key={broker.id} broker={broker} />)}</div>
      {visible.length === 0 && <div className="etw-card mt-6 rounded-2xl p-12 text-center"><Globe2 className="mx-auto text-[hsl(var(--muted-foreground))]" /><h3 className="mt-4 text-xl font-semibold">No matches yet</h3><p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">Try a different broker name.</p></div>}
      <div className="mt-12 flex gap-3 rounded-2xl border border-[hsl(var(--accent)/.55)] bg-[hsl(var(--accent)/.13)] p-5 text-sm leading-6 text-[hsl(var(--foreground))]"><ShieldCheck className="mt-0.5 shrink-0 text-[hsl(var(--secondary))]" /><p><strong>Do your own due diligence.</strong> Availability, regulation, fees, spreads, and protections vary by country and account type. ETWTrades does not receive payment for these listings.</p></div>
    </section>
  </main></PageFrame>;
}

function EducationPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Library");
  const { data: lessonList = lessons } = useLessons();
  const visible = useMemo(() => lessonList.filter((lesson) => (category === "Library" || lesson.category === category) && `${lesson.title} ${lesson.description} ${lesson.category}`.toLowerCase().includes(query.toLowerCase())), [category, query, lessonList]);
  return <PageFrame><main>
    <CenteredIntro titleStart="Trading" titleEnd={<>Education<br />Center</>}>
      <p>The ETWTrades Trading Education Center unlocks premium trading concepts, strategies, techniques, and market insights that aim to provide aspiring traders with a path towards consistency.</p>
    </CenteredIntro>
    <section className="etw-shell pb-8">
      <div className="mx-auto max-w-2xl"><div className="relative"><Search size={17} className="absolute left-4 top-3.5 text-[hsl(var(--muted-foreground))]" /><input className="etw-input !rounded-full pl-11" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search education content..." aria-label="Search education lessons" data-testid="input-education-search" /></div></div>
      <div className="mt-6 flex flex-wrap justify-center gap-2.5">{categories.map((item) => <button key={item} className={`rounded-full border px-5 py-2.5 text-sm font-semibold transition ${category === item ? "border-[hsl(var(--secondary))] bg-[hsl(var(--secondary))] text-white" : "border-[hsl(var(--foreground)/.12)] text-[hsl(var(--secondary))] hover:border-[hsl(var(--secondary))]"}`} onClick={() => setCategory(item)} data-testid={`button-category-${item.toLowerCase().replaceAll(" ", "-")}`}>{item}</button>)}</div>
    </section>
    <section className="etw-shell border-t border-[hsl(var(--foreground)/.1)] py-14 md:py-20">
      <div className="mt-2 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{visible.map((lesson) => <LessonCard key={lesson.id} lesson={lesson} />)}</div>
      {visible.length === 0 && <div className="etw-card mt-6 rounded-2xl p-12 text-center"><BookOpen className="mx-auto text-[hsl(var(--muted-foreground))]" /><h3 className="mt-4 text-xl font-semibold">The library is quiet here</h3><p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">Change the search or choose another category.</p></div>}
    </section>
    <section className="bg-[hsl(var(--muted)/.4)] py-20"><div className="etw-shell grid gap-8 md:grid-cols-[1fr_auto] md:items-center"><div><SectionLabel number="02">Prefer to watch?</SectionLabel><h2 className="etw-display text-4xl md:text-6xl">Lessons with a play button.</h2><p className="mt-3 max-w-xl text-sm leading-6 text-[hsl(var(--muted-foreground))]">Video lessons open on YouTube, so you can study the session read alongside your own charts.</p></div><a href={lessons[0].youtube} target="_blank" rel="noreferrer" className="etw-btn etw-btn-primary" data-testid="link-youtube-lessons"><Video size={16} /> Open video lessons <ArrowUpRight size={15} /></a></div></section>
  </main></PageFrame>;
}

function EducationDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { data: lessonList = lessons } = useLessons();
  const lesson = lessonList.find((item) => item.id === Number(slug)) ?? lessonList[0] ?? lessons[0];
  return <PageFrame><main><div className="etw-shell py-16 md:py-24"><Link href="/education" className="mb-12 inline-flex items-center gap-2 text-sm font-semibold text-[hsl(var(--secondary))]" data-testid="link-back-education"><ArrowRight size={15} className="rotate-180" /> Back to education</Link><div className="grid gap-12 lg:grid-cols-[1.15fr_.85fr]"><article><div className="flex flex-wrap items-center gap-3"><span className="etw-mono text-[hsl(var(--secondary))]">{lesson.category}</span><span className="etw-pill flex items-center gap-1.5"><Clock3 size={12} /> {lesson.minutes} minutes</span>{lesson.type === "Video" && <span className="etw-pill flex items-center gap-1.5"><Video size={12} /> YouTube lesson</span>}</div><h1 className="etw-display mt-6 text-6xl leading-[.9] md:text-8xl">{lesson.title}</h1><p className="mt-7 max-w-2xl text-lg leading-8 text-[hsl(var(--muted-foreground))]">{lesson.description}</p>{lesson.youtube && <a href={lesson.youtube} target="_blank" rel="noreferrer" className="etw-btn etw-btn-primary mt-8" data-testid="link-lesson-youtube"><Play size={16} /> Watch the lesson <ArrowUpRight size={15} /></a>}<div className="etw-prose mt-12 max-w-2xl"><p>Trading education earns its place when it changes what you notice. This lesson is a study prompt, not a signal: bring a clean chart, mark the session, and write down what would make the idea invalid before looking for an entry.</p><h2>Start with the context</h2><p>Most avoidable mistakes happen before the order is placed. Identify the time window, the protected swing, and the level that would change your read. If those three pieces do not agree, the best trade may be no trade.</p><blockquote>Precision is not more lines on a chart. It is fewer lines with a job.</blockquote><h2>Use the review prompt</h2><p>After the session, save a screenshot and answer: What did I expect? What did price actually do? Where did my decision drift from the plan? Keep the language plain. Your future self is the audience.</p></div></article><aside className="lg:pt-14"><div className="overflow-hidden rounded-2xl border border-[hsl(var(--foreground)/.14)] bg-[hsl(var(--primary))]"><div className="h-72 w-full"><ChartThumb tone={lesson.tone} seed={lesson.id} /></div><div className="p-6 text-[hsl(var(--primary-foreground))]"><p className="etw-mono text-[hsl(var(--accent))]">Desk note</p><p className="mt-4 text-xl leading-7">Do not add this concept to your system until you can explain its invalidation in one sentence.</p><Link href="/trading-journal" className="etw-link mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[hsl(var(--accent))]" data-testid="link-detail-journal">Log a practice session <ArrowRight size={15} /></Link></div></div></aside></div></div></main></PageFrame>;
}

function BlogChartArt({ tone, seed, label }: { tone: "green" | "red" | "mixed"; seed: number; label: string }) {
  const bars = Array.from({ length: 26 }, (_, index) => {
    const n = Math.sin(seed * 12.9898 + index * 78.233) * 43758.5453;
    const frac = n - Math.floor(n);
    const height = 18 + frac * 70;
    const bullish = tone === "green" ? frac > 0.32 : tone === "red" ? frac > 0.68 : index % 2 === 0 ? frac > 0.42 : frac > 0.58;
    return { height, bullish };
  });
  const peakIndex = Math.max(6, Math.min(bars.length - 8, Math.floor(bars.length * 0.4)));
  const peakX = 14 + peakIndex * 15 + 5;
  const peakY = Math.max(30, 200 - bars[peakIndex].height - 26);
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0e1220]">
      <svg viewBox="0 0 420 240" className="h-full w-full" preserveAspectRatio="none" aria-hidden="true">
        {Array.from({ length: 5 }, (_, index) => <line key={index} x1={0} x2={420} y1={20 + index * 42} y2={20 + index * 42} stroke="#ffffff" strokeOpacity="0.05" strokeWidth="1" />)}
        {["35.00", "30.00", "25.00", "20.00"].map((price, index) => <text key={price} x={410} y={26 + index * 42} fill="#5b6478" fontSize="8" textAnchor="end">{price}</text>)}
        {bars.map((bar, index) => {
          const x = 14 + index * 15;
          const color = bar.bullish ? "#34c88a" : "#e5615f";
          const midY = 200 - bar.height;
          return <g key={index}><line x1={x + 5} x2={x + 5} y1={midY - 10} y2={midY + bar.height + 8} stroke={color} strokeOpacity="0.55" strokeWidth="1.3" /><rect x={x} y={midY} width="9" height={bar.height} rx="1.3" fill={color} /></g>;
        })}
        <path d={`M 18 208 L ${peakX - 44} ${peakY + 44} L ${peakX} ${peakY}`} fill="none" stroke="#5b8def" strokeWidth="1.7" strokeLinecap="round" />
        <path d={`M ${peakX} ${peakY} L ${peakX + 58} ${peakY + 66}`} fill="none" stroke="#e5615f" strokeWidth="1.4" strokeDasharray="4 3" strokeLinecap="round" />
        <path d={`M ${peakX + 58} ${peakY + 66} L 404 ${Math.max(20, peakY - 14)}`} fill="none" stroke="#5b8def" strokeWidth="1.7" strokeLinecap="round" />
        <line x1={Math.max(6, peakX - 46)} x2={Math.min(414, peakX + 46)} y1={peakY + 6} y2={peakY + 6} stroke="#5b8def" strokeOpacity="0.65" strokeWidth="1" />
      </svg>
      <span className="absolute -translate-x-1/2 -translate-y-full rounded-sm bg-white px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-[#141824] shadow-lg" style={{ left: `${(peakX / 420) * 100}%`, top: `${Math.max(6, (peakY / 240) * 100 - 3)}%` }}>{label}</span>
    </div>
  );
}

function BlogSiteHeader() {
  const [open, setOpen] = useState(false);
  const [location] = useLocation();
  const nav = [
    { href: "/brokers", label: "Brokers" },
    { href: "/trading-journal", label: "Trading Journal" },
    { href: "/education", label: "Trading Education" },
    { href: "/blog", label: "Blog" },
  ];
  return (
    <header className="sticky top-0 z-30 border-b border-[hsl(var(--foreground)/.08)] bg-white/90 backdrop-blur-md">
      <div className="etw-shell flex h-[74px] items-center justify-between">
        <Link href="/" className="flex items-center gap-3" data-testid="link-logo">
          <img src={logo} alt="ETWTrades" className="h-10 w-10 rounded-full object-cover" />
          <span className="text-xl font-bold text-[hsl(var(--foreground))]">ETWTrades</span>
        </Link>
        <nav className="hidden items-center gap-9 md:flex" aria-label="Primary navigation">
          {nav.map((item) => <Link key={item.href} href={item.href} className={`text-sm font-medium transition hover:text-[hsl(var(--secondary))] ${location.startsWith(item.href) ? "text-[hsl(var(--secondary))]" : "text-[hsl(var(--foreground))]"}`} data-testid={`link-nav-${item.label.toLowerCase().replaceAll(" ", "-")}`}>{item.label}</Link>)}
        </nav>
        <button className="rounded-md p-2 md:hidden" onClick={() => setOpen(!open)} aria-label={open ? "Close menu" : "Open menu"} data-testid="button-mobile-menu">{open ? <X size={22} /> : <Menu size={22} />}</button>
      </div>
      {open && <div className="etw-shell border-t border-[hsl(var(--foreground)/.08)] py-4 md:hidden">
        <nav className="grid gap-1" aria-label="Mobile navigation">
          {nav.map((item) => <Link key={item.href} onClick={() => setOpen(false)} href={item.href} className="rounded-lg px-3 py-3 text-sm font-semibold hover:bg-[hsl(var(--muted))]" data-testid={`link-mobile-${item.label.toLowerCase().replaceAll(" ", "-")}`}>{item.label}</Link>)}
        </nav>
      </div>}
    </header>
  );
}

function BlogListCard({ post }: { post: BlogPost }) {
  return (
    <Link href={`/blog/${post.id}`} className="etw-card group grid overflow-hidden rounded-2xl md:grid-cols-[440px_1fr]" data-testid={`card-blog-${post.id}`}>
      <div className="relative h-60 md:h-auto">
        <BlogChartArt tone={post.chartTone} seed={post.id} label={post.chartLabel} />
      </div>
      <div className="flex flex-col justify-center gap-3.5 p-7 md:p-10">
        <span className="text-xs font-bold uppercase tracking-wide text-[hsl(var(--secondary))]">{post.category}</span>
        <h2 className="text-2xl font-bold leading-snug text-[hsl(var(--foreground))] md:text-[28px]">{post.title}</h2>
        <p className="text-sm leading-6 text-[hsl(var(--muted-foreground))]">{post.excerpt}</p>
        <div className="mt-1.5 flex items-center gap-4 text-xs text-[hsl(var(--muted-foreground))]">
          <span className="flex items-center gap-1.5"><CalendarDays size={13} /> {post.date}</span>
          <span className="flex items-center gap-1.5"><Clock3 size={13} /> {post.minutes} min read</span>
        </div>
      </div>
    </Link>
  );
}

function BlogPage() {
  const [category, setCategory] = useState<string>("All");
  const { data: postList = posts } = usePosts();
  const visible = category === "All" ? postList : postList.filter((post) => post.category === category);
  return (
    <div className="etw-noise min-h-[100dvh] bg-white text-[hsl(var(--foreground))]">
      <BlogSiteHeader />
      <main>
        <section className="pb-4 pt-16 md:pt-20">
          <div className="etw-shell text-center">
            <p className="mb-4 text-xs font-bold uppercase tracking-[.14em] text-[hsl(var(--secondary))]">ETWTrades Blog</p>
            <h1 className="mx-auto max-w-3xl text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl md:text-6xl">Trading Insights &amp; Analysis</h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-[hsl(var(--muted-foreground))]">Deep dives into market structure, trading psychology, strategy breakdowns, and the latest from the ETWTrades team.</p>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              {blogCategories.map((item) => (
                <button
                  key={item}
                  onClick={() => setCategory(item)}
                  className={`rounded-full px-6 py-2.5 text-sm font-semibold transition ${category === item ? "bg-[hsl(var(--secondary))] text-white shadow-sm" : "border border-[hsl(var(--secondary)/.3)] bg-white text-[hsl(var(--secondary))] hover:border-[hsl(var(--secondary))]"}`}
                  data-testid={`button-blog-category-${item.toLowerCase().replaceAll(" ", "-")}`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </section>
        <section className="etw-shell py-14 md:py-20">
          <div className="grid gap-8">
            {visible.map((post) => <BlogListCard key={post.id} post={post} />)}
          </div>
          {visible.length === 0 && (
            <div className="etw-card mt-6 rounded-2xl p-12 text-center">
              <FileText className="mx-auto text-[hsl(var(--muted-foreground))]" />
              <h3 className="mt-4 text-xl font-semibold">No posts in this category yet</h3>
              <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">Check back soon or explore another category.</p>
            </div>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}

function BlogDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { data: postList = posts } = usePosts();
  const post = postList.find((item) => item.id === Number(slug)) ?? postList[0] ?? posts[0];
  return <PageFrame><main><div className="etw-shell max-w-5xl py-16 md:py-24"><Link href="/blog" className="mb-12 inline-flex items-center gap-2 text-sm font-semibold text-[hsl(var(--secondary))]" data-testid="link-back-blog"><ArrowRight size={15} className="rotate-180" /> Back to field notes</Link><span className="etw-mono text-[hsl(var(--secondary))]">{post.category} / {post.date}</span><h1 className="etw-display mt-5 max-w-4xl text-6xl leading-[.9] md:text-8xl">{post.title}</h1><p className="mt-7 max-w-2xl text-lg leading-8 text-[hsl(var(--muted-foreground))]">{post.excerpt}</p><div className="mt-10 overflow-hidden rounded-2xl border border-[hsl(var(--foreground)/.12)]"><img src={post.image} alt="" className="max-h-[500px] w-full object-cover" /></div><div className="etw-prose mx-auto mt-12 max-w-2xl"><p>There is a particular kind of confidence that only arrives after enough honest review. It is quieter than conviction and more useful than certainty. It lets you approach the chart with a plan, then change your mind without needing to defend the first one.</p><h2>Begin with the question</h2><p>Before the session, write down what would make the setup worth your attention. This is not a prediction. It is a boundary. Without a boundary, every movement can feel like confirmation and every loss can feel like an exception.</p><blockquote>Good process should leave evidence.</blockquote><h2>Make the receipt readable</h2><p>Keep screenshots, but keep the sentence too. The sentence is where you explain what you saw, what you did, and whether the decision matched the plan. Over time, that record becomes more valuable than any single result.</p><p>That is the work: fewer decisions made on impulse, more decisions you can explain in plain language.</p></div></div></main></PageFrame>;
}

type AdminTab = "homepage" | "brokers" | "education" | "blog" | "ctas" | "subscribers";

function AdminLogin({ onSignedIn }: { onSignedIn: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<{ type: "idle" | "loading" | "error"; message: string }>({ type: "idle", message: "" });
  async function submit(event: FormEvent) {
    event.preventDefault();
    setStatus({ type: "loading", message: "" });
    const result = await adminSignIn(email, password);
    if (result.ok) { onSignedIn(); return; }
    setStatus({ type: "error", message: result.message });
  }
  return <div className="grid min-h-[100dvh] place-items-center bg-[hsl(var(--primary))] px-4 text-[hsl(var(--primary-foreground))]">
    <form onSubmit={submit} className="w-full max-w-sm rounded-2xl border border-[hsl(var(--primary-foreground)/.15)] bg-[hsl(var(--primary-foreground)/.05)] p-7">
      <div className="flex items-center gap-2 text-[hsl(var(--accent))]"><Lock size={18} /><p className="etw-mono">Private desk</p></div>
      <h1 className="etw-display mt-3 text-3xl">Admin sign in</h1>
      <p className="mt-2 text-sm text-[hsl(var(--primary-foreground)/.6)]">Sign in with the admin account created in Firebase Authentication.</p>
      <label className="mt-6 grid gap-1.5 text-sm font-semibold">Email<input className="etw-input !border-[hsl(var(--primary-foreground)/.2)] !bg-[hsl(var(--primary-foreground)/.06)] !text-[hsl(var(--primary-foreground))]" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required autoFocus data-testid="input-admin-email" /></label>
      <label className="mt-4 grid gap-1.5 text-sm font-semibold">Password<input className="etw-input !border-[hsl(var(--primary-foreground)/.2)] !bg-[hsl(var(--primary-foreground)/.06)] !text-[hsl(var(--primary-foreground))]" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required data-testid="input-admin-password" /></label>
      {status.type === "error" && <p className="mt-3 text-sm text-[#e5615f]" role="alert" data-testid="status-admin-login">{status.message}</p>}
      <button disabled={status.type === "loading"} type="submit" className="etw-btn etw-btn-gold mt-6 w-full justify-center" data-testid="button-admin-signin">{status.type === "loading" ? "Signing in..." : "Sign in"}</button>
      <Link href="/" className="mt-5 block text-center text-sm text-[hsl(var(--primary-foreground)/.55)]" data-testid="link-admin-login-back">Back to site</Link>
    </form>
  </div>;
}

function AdminGate() {
  const [checked, setChecked] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const authConfigured = isAuthConfigured();
  useEffect(() => {
    if (!authConfigured) { setChecked(true); return; }
    let unsubscribe = () => {};
    onAdminAuthChanged((user) => { setSignedIn(Boolean(user)); setChecked(true); }).then((fn) => { unsubscribe = fn; });
    return () => unsubscribe();
  }, [authConfigured]);
  if (!checked) return <div className="grid min-h-[100dvh] place-items-center bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground)/.6)]">Checking session...</div>;
  if (!authConfigured) return <AdminPage authConfigured={false} />;
  if (!signedIn) return <AdminLogin onSignedIn={() => setSignedIn(true)} />;
  return <AdminPage authConfigured />;
}

function AdminPage({ authConfigured }: { authConfigured: boolean }) {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<AdminTab>("homepage");
  const [message, setMessage] = useState("");
  const { data: brokerList = brokers } = useBrokers();
  const { data: lessonList = lessons } = useLessons();
  const { data: postList = posts } = usePosts();
  const { data: homepageSettings = defaultHomepage } = useHomepageSettings();
  const { data: ctaSettings = { items: defaultCtas } } = useCtaSettings();
  const [subscribers] = useState(() => newsletterPersistence.list());
  const [editor, setEditor] = useState<{ kind: "broker" | "lesson" | "post"; id?: number } | null>(null);
  const [draft, setDraft] = useState({ title: "", description: "", category: "", url: "", image: "", minutes: "" });
  const contentBacked = isFirebaseConfigured();
  const tabs: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [{ id: "homepage", label: "Homepage", icon: LayoutDashboard }, { id: "brokers", label: "Brokers", icon: Landmark }, { id: "education", label: "Education", icon: BookOpen }, { id: "blog", label: "Blog", icon: FileText }, { id: "ctas", label: "Buttons & CTAs", icon: Target }, { id: "subscribers", label: "Subscribers", icon: Users }];
  function itemsFor(kind: "broker" | "lesson" | "post") {
    return kind === "broker" ? brokerList : kind === "lesson" ? lessonList : postList;
  }
  function collectionFor(kind: "broker" | "lesson" | "post") {
    return kind === "broker" ? "brokers" : kind === "lesson" ? "lessons" : "posts";
  }
  function queryKeyFor(kind: "broker" | "lesson" | "post") {
    return ["content", collectionFor(kind)];
  }
  function openEditor(kind: "broker" | "lesson" | "post", id?: number) {
    const source = itemsFor(kind).find((item) => item.id === id);
    const title = source ? ("name" in source ? source.name : source.title) : "";
    const description = source ? ("note" in source ? source.note : "description" in source ? source.description : source.excerpt) : "";
    const category = source ? ("offer" in source ? source.offer : source.category) : "";
    const url = source && "url" in source ? source.url : "";
    const image = source && "image" in source ? source.image : "";
    const minutes = source && "minutes" in source ? String(source.minutes) : "";
    setDraft({ title, description, category: kind === "post" && !category ? "Strategy" : category, url, image, minutes });
    setEditor({ kind, id });
  }
  async function saveEditor(event: FormEvent) {
    event.preventDefault();
    if (!editor || !draft.title.trim()) return;
    const kind = editor.kind;
    const existing = editor.id ? itemsFor(kind).find((item) => item.id === editor.id) : undefined;
    let item: Broker | Lesson | BlogPost;
    if (kind === "broker") {
      const base = existing as Broker | undefined;
      item = { id: editor.id ?? Date.now(), name: draft.title, note: draft.description, offer: draft.category || "Exclusive Offer", code: base?.code ?? "ETWNEW", initials: draft.title.slice(0, 2).toUpperCase(), color: base?.color ?? "#1a4a8a", url: draft.url || base?.url || "https://example.com", badge: base?.badge };
    } else if (kind === "lesson") {
      const base = existing as Lesson | undefined;
      item = { id: editor.id ?? Date.now(), title: draft.title, description: draft.description, category: draft.category || "Core concepts", image: draft.image || base?.image || educationArt, minutes: base?.minutes ?? 6, type: base?.type ?? "Article", youtube: base?.youtube, badge: base?.badge ?? draft.title.slice(0, 16).toUpperCase(), tone: base?.tone ?? "mixed" };
    } else {
      const base = existing as BlogPost | undefined;
      const minutes = Math.max(1, Number.parseInt(draft.minutes, 10) || 4);
      item = { id: editor.id ?? Date.now(), title: draft.title, excerpt: draft.description, category: draft.category || "Strategy", date: base?.date ?? "Draft", minutes, image: draft.image || base?.image || articleArt, chartTone: base?.chartTone ?? "mixed", chartLabel: base?.chartLabel ?? "New Post" };
    }
    const saved = await saveItem(collectionFor(kind), item);
    await queryClient.invalidateQueries({ queryKey: queryKeyFor(kind) });
    setEditor(null);
    setMessage(saved ? "Saved to Firestore — visible on the live site now." : "Firebase isn't configured yet, so this change only applies to this browser tab. Add your config to src/lib/firebase.ts to persist it.");
  }
  async function remove(kind: "broker" | "lesson" | "post", id: number) {
    if (!window.confirm("Remove this item?")) return;
    const removed = await deleteItem(collectionFor(kind), id);
    await queryClient.invalidateQueries({ queryKey: queryKeyFor(kind) });
    setMessage(removed ? "Removed from Firestore." : "Firebase isn't configured yet, so this only applies to this browser tab.");
  }
  async function handleImageUpload(file?: File) {
    if (!file) return;
    try {
      const image = await uploadEducationImage(file);
      setDraft((current) => ({ ...current, image }));
      setMessage("Image ready. Save the item to attach it.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not upload this image.");
    }
  }
  async function saveHomepage(hero: string) {
    const saved = await saveSettings("homepage", { hero });
    await queryClient.invalidateQueries({ queryKey: ["content", "settings", "homepage"] });
    setMessage(saved ? "Homepage section saved to Firestore." : "Firebase isn't configured yet — this change is local to this tab only.");
  }
  async function saveCtas(items: CtaItem[]) {
    const saved = await saveSettings("ctas", { items });
    await queryClient.invalidateQueries({ queryKey: ["content", "settings", "ctas"] });
    setMessage(saved ? "CTA labels saved to Firestore." : "Firebase isn't configured yet — this change is local to this tab only.");
  }
  async function handleSignOut() {
    await adminSignOut();
    window.location.href = "/admin";
  }
  return <PageFrame footer={false}><main className="min-h-[100dvh] bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]"><div className="etw-shell flex items-center justify-between border-b border-[hsl(var(--primary-foreground)/.12)] py-5"><div className="flex items-center gap-3"><Logo compact /><div><p className="etw-mono text-[hsl(var(--accent))]">Private desk</p><p className="font-semibold">Content control room</p></div></div><div className="flex items-center gap-2">{authConfigured && <button onClick={() => { void handleSignOut(); }} className="etw-btn etw-btn-ghost !border-[hsl(var(--primary-foreground)/.25)] !text-[hsl(var(--primary-foreground))] !px-4 !py-2 text-sm" data-testid="button-admin-signout"><LogOut size={14} /> Sign out</button>}<Link href="/" className="etw-btn etw-btn-ghost !border-[hsl(var(--primary-foreground)/.25)] !text-[hsl(var(--primary-foreground))] !px-4 !py-2 text-sm" data-testid="link-admin-public-site">View site <ExternalLink size={14} /></Link></div></div>{!contentBacked && <div className="etw-shell mt-5"><div className="flex items-start gap-3 rounded-xl border border-[hsl(var(--accent)/.4)] bg-[hsl(var(--accent)/.1)] p-4 text-sm leading-6 text-[hsl(var(--primary-foreground)/.85)]"><ShieldCheck size={18} className="mt-0.5 shrink-0 text-[hsl(var(--accent))]" /><p><strong>Demo mode:</strong> Firebase isn't configured yet, so edits below only last for this browser tab. Add your project config to <code>src/lib/firebase.ts</code> to make changes here persist for every visitor.</p></div></div>}<div className="etw-shell grid gap-7 py-8 md:grid-cols-[220px_1fr] md:py-12"><aside><p className="etw-mono mb-3 text-[hsl(var(--primary-foreground)/.45)]">Manage</p><nav className="grid gap-1">{tabs.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => setTab(id)} className={`flex items-center gap-3 rounded-lg px-3 py-3 text-left text-sm transition ${tab === id ? "bg-[hsl(var(--accent))] font-semibold text-[hsl(var(--accent-foreground))]" : "text-[hsl(var(--primary-foreground)/.64)] hover:bg-[hsl(var(--primary-foreground)/.08)]"}`} data-testid={`button-admin-${id}`}><Icon size={16} />{label}</button>)}</nav></aside><section className="min-w-0"><div className="mb-8 flex flex-col justify-between gap-4 border-b border-[hsl(var(--primary-foreground)/.12)] pb-7 sm:flex-row sm:items-end"><div><p className="etw-mono text-[hsl(var(--accent))]">ETW CMS / {tab}</p><h1 className="etw-display mt-2 text-5xl">{tabs.find((item) => item.id === tab)?.label}</h1></div>{["brokers", "education", "blog"].includes(tab) && <button onClick={() => openEditor(tab === "brokers" ? "broker" : tab === "education" ? "lesson" : "post")} className="etw-btn etw-btn-gold w-fit !px-4 !py-2 text-sm" data-testid="button-admin-add"><Plus size={15} /> Add item</button>}</div>{message && <div className="mb-5 flex items-center justify-between rounded-lg border border-[hsl(var(--secondary)/.4)] bg-[hsl(var(--secondary)/.13)] px-4 py-3 text-sm text-[hsl(var(--primary-foreground)/.8)]" role="status" data-testid="status-admin"><span>{message}</span><button onClick={() => setMessage("")} aria-label="Dismiss message" data-testid="button-dismiss-admin"><X size={15} /></button></div>}{tab === "homepage" && <AdminHomepage hero={homepageSettings.hero} onSave={saveHomepage} />}{tab === "ctas" && <AdminCtas items={ctaSettings.items} onSave={saveCtas} />}{tab === "subscribers" && <AdminSubscribers subscribers={subscribers} />}{tab === "brokers" && <AdminList kind="broker" items={brokerList} onEdit={openEditor} onDelete={remove} />}{tab === "education" && <AdminList kind="lesson" items={lessonList} onEdit={openEditor} onDelete={remove} />}{tab === "blog" && <AdminList kind="post" items={postList} onEdit={openEditor} onDelete={remove} />}</section></div></main>{editor && <div className="fixed inset-0 z-50 grid place-items-center bg-[hsl(var(--primary)/.7)] p-4" role="dialog" aria-modal="true" aria-label="Edit content"><form onSubmit={saveEditor} className="w-full max-w-lg rounded-2xl border border-[hsl(var(--foreground)/.15)] bg-[hsl(var(--card))] p-6 text-[hsl(var(--foreground))] shadow-2xl"><div className="flex items-start justify-between"><div><p className="etw-mono text-[hsl(var(--secondary))]">Content editor</p><h2 className="etw-display mt-1 text-3xl">{editor.id ? "Edit item" : "New item"}</h2></div><button type="button" onClick={() => setEditor(null)} aria-label="Close editor" data-testid="button-close-editor"><X size={18} /></button></div><div className="mt-7 grid gap-4"><label className="grid gap-1.5 text-sm font-semibold">Title / name<input className="etw-input" value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} required autoFocus data-testid="input-editor-title" /></label><label className="grid gap-1.5 text-sm font-semibold">{editor.kind === "post" ? "Category" : "Category / type"}{editor.kind === "post" ? <select className="etw-input" value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })} data-testid="select-editor-category">{blogCategories.filter((item) => item !== "All").map((item) => <option key={item} value={item}>{item}</option>)}</select> : <input className="etw-input" value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })} data-testid="input-editor-category" />}</label>{editor.kind === "post" && <label className="grid gap-1.5 text-sm font-semibold">Read time (minutes)<input className="etw-input" type="number" min={1} value={draft.minutes} onChange={(event) => setDraft({ ...draft, minutes: event.target.value })} placeholder="5" data-testid="input-editor-minutes" /></label>}<label className="grid gap-1.5 text-sm font-semibold">Description<input className="etw-input" value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} data-testid="input-editor-description" /></label>{editor.kind === "broker" && <label className="grid gap-1.5 text-sm font-semibold">Website<input className="etw-input" type="url" value={draft.url} onChange={(event) => setDraft({ ...draft, url: event.target.value })} placeholder="https://" data-testid="input-editor-url" /></label>}{(editor.kind === "lesson" || editor.kind === "post") && <div className="grid gap-2"><label className="grid gap-1.5 text-sm font-semibold">Lesson or article image<input className="etw-input" type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => { void handleImageUpload(event.target.files?.[0]); }} data-testid="input-editor-image" /></label><input className="etw-input" value={draft.image} onChange={(event) => setDraft({ ...draft, image: event.target.value })} placeholder="Or paste an image URL" aria-label="Image URL" data-testid="input-editor-image-url" />{draft.image && <img src={draft.image} alt="Selected preview" className="h-28 w-full rounded-lg object-cover" />}</div>}</div><div className="mt-7 flex justify-end gap-2"><button type="button" onClick={() => setEditor(null)} className="etw-btn etw-btn-ghost !px-4 !py-2 text-sm" data-testid="button-cancel-editor">Cancel</button><button type="submit" className="etw-btn etw-btn-primary !px-4 !py-2 text-sm" data-testid="button-save-editor"><Check size={15} /> Save item</button></div></form></div>}</PageFrame>;
}

function AdminList({ kind, items, onEdit, onDelete }: { kind: "broker" | "lesson" | "post"; items: Array<Broker | Lesson | BlogPost>; onEdit: (kind: "broker" | "lesson" | "post", id?: number) => void; onDelete: (kind: "broker" | "lesson" | "post", id: number) => void }) {
  return <div className="grid gap-3">{items.map((item) => { const title = "name" in item ? item.name : item.title; const description = "note" in item ? item.note : "description" in item ? item.description : item.excerpt; return <div key={item.id} className="flex flex-col gap-4 rounded-xl border border-[hsl(var(--primary-foreground)/.12)] bg-[hsl(var(--primary-foreground)/.05)] p-4 sm:flex-row sm:items-center"><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><p className="font-semibold">{title}</p>{kind === "post" && "category" in item && <span className="rounded-full bg-[hsl(var(--secondary)/.2)] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[hsl(var(--accent))]">{item.category}</span>}{kind === "post" && "minutes" in item && <span className="etw-mono text-[hsl(var(--primary-foreground)/.45)]">{item.minutes} min read</span>}</div><p className="mt-1 line-clamp-1 text-sm text-[hsl(var(--primary-foreground)/.55)]">{description}</p></div><div className="flex gap-2"><button onClick={() => onEdit(kind, item.id)} className="rounded-lg border border-[hsl(var(--primary-foreground)/.18)] p-2 transition hover:border-[hsl(var(--accent))] hover:text-[hsl(var(--accent))]" aria-label={`Edit ${title}`} data-testid={`button-edit-${kind}-${item.id}`}><Pencil size={15} /></button><button onClick={() => onDelete(kind, item.id)} className="rounded-lg border border-[hsl(var(--primary-foreground)/.18)] p-2 transition hover:border-[hsl(var(--destructive))] hover:text-[hsl(var(--destructive))]" aria-label={`Delete ${title}`} data-testid={`button-delete-${kind}-${item.id}`}><Trash2 size={15} /></button></div></div>; })}</div>;
}

function AdminHomepage({ hero, onSave }: { hero: string; onSave: (hero: string) => void | Promise<void> }) {
  const [value, setValue] = useState(hero);
  useEffect(() => setValue(hero), [hero]);
  return <div className="grid gap-5"><div className="rounded-xl border border-[hsl(var(--primary-foreground)/.12)] bg-[hsl(var(--primary-foreground)/.05)] p-5"><div className="flex items-center justify-between"><div><p className="font-semibold">Hero section</p><p className="mt-1 text-sm text-[hsl(var(--primary-foreground)/.55)]">The first message visitors see.</p></div><span className="rounded-full bg-[hsl(var(--secondary)/.25)] px-2.5 py-1 text-xs text-[hsl(var(--primary-foreground)/.72)]">Published</span></div><input className="etw-input mt-5 !border-[hsl(var(--primary-foreground)/.2)] !bg-[hsl(var(--primary-foreground)/.06)] !text-[hsl(var(--primary-foreground))]" value={value} onChange={(event) => setValue(event.target.value)} data-testid="input-admin-hero" /><button onClick={() => void onSave(value)} className="etw-btn etw-btn-gold mt-4 !px-4 !py-2 text-sm" data-testid="button-save-homepage"><Check size={15} /> Save section</button></div><div className="grid gap-5 sm:grid-cols-2">{["Operating system cards", "Grounded note", "Journal spotlight", "Library preview"].map((section) => <div key={section} className="rounded-xl border border-[hsl(var(--primary-foreground)/.12)] bg-[hsl(var(--primary-foreground)/.05)] p-5"><div className="flex items-center justify-between"><p className="font-semibold">{section}</p><Pencil size={15} className="text-[hsl(var(--primary-foreground)/.4)]" /></div><p className="mt-2 text-sm text-[hsl(var(--primary-foreground)/.55)]">Section copy, visibility, and ordering. Coming to this editor next.</p></div>)}</div></div>;
}

function AdminCtas({ items, onSave }: { items: CtaItem[]; onSave: (items: CtaItem[]) => void | Promise<void> }) {
  const [ctas, setCtas] = useState<CtaItem[]>(items);
  useEffect(() => setCtas(items), [items]);
  return <div className="grid gap-3">{ctas.map((cta, index) => <div key={index} className="grid gap-3 rounded-xl border border-[hsl(var(--primary-foreground)/.12)] bg-[hsl(var(--primary-foreground)/.05)] p-5 sm:grid-cols-[1fr_1fr_auto] sm:items-end"><label className="grid gap-1.5 text-xs text-[hsl(var(--primary-foreground)/.55)]">Button label<input className="etw-input !border-[hsl(var(--primary-foreground)/.2)] !bg-[hsl(var(--primary-foreground)/.06)] !text-[hsl(var(--primary-foreground))]" value={cta.label} onChange={(event) => setCtas((items) => items.map((item, itemIndex) => itemIndex === index ? { ...item, label: event.target.value } : item))} data-testid={`input-cta-label-${index}`} /></label><label className="grid gap-1.5 text-xs text-[hsl(var(--primary-foreground)/.55)]">Destination<input className="etw-input !border-[hsl(var(--primary-foreground)/.2)] !bg-[hsl(var(--primary-foreground)/.06)] !text-[hsl(var(--primary-foreground))]" value={cta.href} onChange={(event) => setCtas((items) => items.map((item, itemIndex) => itemIndex === index ? { ...item, href: event.target.value } : item))} data-testid={`input-cta-href-${index}`} /></label><button onClick={() => void onSave(ctas)} className="etw-btn etw-btn-gold !px-4 !py-2 text-sm" data-testid={`button-save-cta-${index}`}><Check size={15} /> Save</button></div>)}</div>;
}

function AdminSubscribers({ subscribers }: { subscribers: { email: string; joinedAt: string }[] }) {
  return <div className="rounded-xl border border-[hsl(var(--primary-foreground)/.12)] bg-[hsl(var(--primary-foreground)/.05)] p-5"><div className="mb-5 flex items-center justify-between"><div><p className="font-semibold">Newsletter subscribers</p><p className="mt-1 text-sm text-[hsl(var(--primary-foreground)/.55)]">Recorded in this browser, and in Firestore once Firebase is configured.</p></div><span className="etw-mono text-[hsl(var(--accent))]">{String(subscribers.length).padStart(2, "0")} total</span></div>{subscribers.length === 0 ? <div className="rounded-lg border border-dashed border-[hsl(var(--primary-foreground)/.2)] p-10 text-center text-sm text-[hsl(var(--primary-foreground)/.55)]"><Mail className="mx-auto mb-3" size={20} />No subscribers yet. The next dispatch starts here.</div> : <div className="grid gap-2">{subscribers.map((subscriber) => <div key={subscriber.email} className="flex items-center justify-between border-t border-[hsl(var(--primary-foreground)/.1)] py-3 text-sm"><span>{subscriber.email}</span><span className="text-xs text-[hsl(var(--primary-foreground)/.48)]">{new Date(subscriber.joinedAt).toLocaleDateString()}</span></div>)}</div>}</div>;
}

function Router() {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}><Switch><Route path="/" component={Home} /><Route path="/trading-journal" component={JournalPage} /><Route path="/brokers" component={BrokersPage} /><Route path="/education" component={EducationPage} /><Route path="/education/:slug" component={EducationDetail} /><Route path="/blog" component={BlogPage} /><Route path="/blog/:slug" component={BlogDetail} /><Route path="/admin" component={AdminGate} /><Route component={NotFound} /></Switch></ErrorBoundary>;
}

function App() {
  return <QueryClientProvider client={queryClient}><TooltipProvider><Router /><Toaster /></TooltipProvider></QueryClientProvider>;
}

export default App;