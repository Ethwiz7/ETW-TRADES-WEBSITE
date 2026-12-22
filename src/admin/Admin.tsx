import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link, Route, Switch, useLocation, useRoute } from "wouter";
import {
  BookOpen, ExternalLink, FileText, GraduationCap, Handshake, Home, Inbox, LayoutDashboard, Library, LogOut, Mail, Menu, MessageCircle, Newspaper, Radio, Send, NotebookPen, Play, Settings, Users, X,
} from "lucide-react";
import { Toaster } from "sonner";
import { isFirebaseConfigured } from "@/lib/firebase";
import { sendReset, signIn, signOut, watchAdmin, type AdminUser } from "@/lib/auth";
import { useCollection } from "@/content/hooks";
import { formatDate } from "@/lib/format";
import * as S from "./screens";
import { NewsletterCampaignScreen } from "./Newsletter";
import { ApplicationsScreen, SubscribersScreen, useApplications, useSubscribers } from "./Inbox";

type Tab = { label: string; screen: () => JSX.Element };
type Item = { path: string; label: string; icon: typeof Home; tabs: Tab[] };

const groups: { label: string; items: Item[] }[] = [
  {
    label: "Content",
    items: [
      { path: "posts", label: "Blog posts", icon: Newspaper, tabs: [{ label: "Posts", screen: S.PostsScreen }, { label: "Page heading", screen: S.BlogPageScreen }] },
      { path: "news", label: "Market news", icon: Radio, tabs: [{ label: "Market news", screen: S.MarketNewsScreen }] },
      { path: "newsletter", label: "Newsletter", icon: Send, tabs: [{ label: "Newsletter", screen: NewsletterCampaignScreen }] },
      { path: "lessons", label: "Education", icon: GraduationCap, tabs: [{ label: "Lessons", screen: S.LessonsScreen }, { label: "PDF library", screen: S.LibraryScreen }, { label: "Page heading", screen: S.EducationPageScreen }, { label: "Library heading", screen: S.LibraryHeadingScreen }] },
      { path: "journal", label: "ETW Journal", icon: NotebookPen, tabs: [{ label: "Ad cards", screen: S.JournalCardsScreen }, { label: "Link & description", screen: S.JournalDetailsScreen }] },
      { path: "brokers", label: "Brokers & prop firms", icon: Handshake, tabs: [{ label: "Partners", screen: S.BrokersScreen }, { label: "Promotion cards", screen: S.CardsScreen }, { label: "Promotion firms", screen: S.FirmsScreen }, { label: "Page heading", screen: S.BrokersPageScreen }, { label: "Promotions heading", screen: S.PromotionsSectionScreen }] },
    ],
  },
  {
    label: "Home page",
    items: [
      { path: "home", label: "Top & sections", icon: Home, tabs: [{ label: "Top & sections", screen: S.HeroScreen }] },
      { path: "youtube", label: "YouTube channel", icon: Play, tabs: [{ label: "YouTube channel", screen: S.YoutubeScreen }] },
      { path: "mentorship", label: "Mentorship", icon: Users, tabs: [{ label: "Programs", screen: S.ProgramsScreen }, { label: "Heading & form", screen: S.MentorshipScreen }] },
      { path: "books", label: "Books", icon: BookOpen, tabs: [{ label: "Books", screen: S.BooksScreen }, { label: "Heading", screen: S.BooksHeadingScreen }] },
      { path: "community", label: "Telegram & newsletter", icon: MessageCircle, tabs: [{ label: "Telegram banner", screen: S.TelegramScreen }, { label: "Newsletter", screen: S.NewsletterScreen }] },
    ],
  },
  {
    label: "Inbox",
    items: [
      { path: "applications", label: "Applications", icon: Inbox, tabs: [{ label: "Applications", screen: ApplicationsScreen }] },
      { path: "subscribers", label: "Subscribers", icon: Mail, tabs: [{ label: "Subscribers", screen: SubscribersScreen }] },
    ],
  },
  {
    label: "Site",
    items: [
      { path: "site", label: "Menu, footer & socials", icon: Settings, tabs: [{ label: "Menu & footer", screen: S.SiteScreen }, { label: "Social links", screen: S.SocialsScreen }] },
      { path: "legal", label: "Legal pages", icon: FileText, tabs: [{ label: "Legal pages", screen: S.LegalScreen }] },
    ],
  },
];

export default function Admin() {
  const [user, setUser] = useState<AdminUser | null | undefined>(undefined);

  useEffect(() => {
    let stop = () => {};
    watchAdmin(setUser).then((unsubscribe) => (stop = unsubscribe)).catch(() => setUser(null));
    document.title = "Admin | ETW Trades";
    document.querySelector('meta[name="robots"]')?.remove();
    const robots = Object.assign(document.createElement("meta"), { name: "robots", content: "noindex" });
    document.head.appendChild(robots);
    return () => { stop(); robots.remove(); };
  }, []);

  if (!isFirebaseConfigured) return <Centered><h1 className="font-display text-2xl font-semibold">Admin isn't set up</h1><p className="mt-2 text-white/70">Add the VITE_FIREBASE_* values to the .env file and rebuild the site.</p></Centered>;
  if (user === undefined) return <Centered><p className="text-white/60">Checking your sign-in…</p></Centered>;
  return (
    <>
      {user ? <Shell user={user} /> : <Login />}
      <Toaster position="bottom-right" richColors closeButton />
    </>
  );
}

function Centered({ children }: { children: ReactNode }) {
  return <div className="grid min-h-dvh place-items-center bg-navy-deep p-6 text-center text-white"><div className="max-w-md">{children}</div></div>;
}

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await signIn(email, password);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function reset() {
    setError("");
    if (!email.trim()) return setError("Type your email first, then choose “Forgot password”.");
    try {
      await sendReset(email);
      setNote(`If ${email.trim()} is an admin account, a reset link is on its way.`);
    } catch {
      setError("Couldn't send a reset link. Check the email address.");
    }
  }

  return (
    <div className="grid min-h-dvh place-items-center bg-navy-deep p-5">
      <form onSubmit={submit} className="w-full max-w-sm rounded-[var(--radius-panel)] bg-white p-7 shadow-2xl">
        <img src="/brand/logo-mark.png" alt="" className="h-12 w-12 rounded-full" />
        <h1 className="mt-5 font-display text-3xl font-semibold text-navy">Sign in to manage the site</h1>
        <label className="label mt-6" htmlFor="admin-email">Email</label>
        <input id="admin-email" type="email" autoComplete="username" className="field" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
        <label className="label mt-4" htmlFor="admin-password">Password</label>
        <input id="admin-password" type="password" autoComplete="current-password" className="field" value={password} onChange={(e) => setPassword(e.target.value)} required />
        {error && <p className="mt-4 text-sm font-medium text-loss" role="alert">{error}</p>}
        {note && <p className="mt-4 text-sm text-gain" role="status">{note}</p>}
        <button className="btn-navy mt-6 w-full py-3" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
        <div className="mt-4 flex justify-between text-sm">
          <button type="button" className="font-medium text-navy hover:underline" onClick={reset}>Forgot password</button>
          <Link href="~/" className="text-muted hover:text-navy">Back to the site</Link>
        </div>
      </form>
    </div>
  );
}

function Shell({ user }: { user: AdminUser }) {
  const [location] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const { data: apps = [] } = useApplications();
  const newApps = apps.filter((a) => (a.status ?? "new") === "new").length;

  useEffect(() => setMenuOpen(false), [location]);

  const sidebar = (
    <nav aria-label="Admin" className="flex h-full flex-col">
      <Link href="/" className="flex items-center gap-3 px-5 py-5">
        <img src="/brand/logo-mark.png" alt="" className="h-9 w-9 rounded-full ring-1 ring-white/20" />
        <span><span className="block font-display text-lg font-bold leading-tight text-white">ETW Trades</span><span className="text-[13px] text-white/50">Site manager</span></span>
      </Link>
      <div className="flex-1 overflow-y-auto px-3 pb-4">
        <NavLink href="/" icon={LayoutDashboard} label="Overview" exact />
        {groups.map((g) => (
          <div key={g.label} className="mt-5">
            <p className="px-3 pb-1.5 text-[13px] font-medium text-white/40">{g.label}</p>
            {g.items.map((item) => <NavLink key={item.path} href={`/${item.path}`} icon={item.icon} label={item.label} badge={item.path === "applications" ? newApps : 0} />)}
          </div>
        ))}
      </div>
      <div className="border-t border-white/10 p-3">
        <a href="/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] text-white/75 hover:bg-white/8 hover:text-white"><ExternalLink size={18} />View the site</a>
        <button onClick={() => signOut()} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[15px] text-white/75 hover:bg-white/8 hover:text-white"><LogOut size={18} /><span className="min-w-0 flex-1 truncate">Sign out <span className="block truncate text-[13px] text-white/45">{user.email}</span></span></button>
      </div>
    </nav>
  );

  return (
    <div className="min-h-dvh bg-paper">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[264px] bg-navy-deep lg:block">{sidebar}</aside>
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-white px-4 py-3 lg:hidden">
        <span className="flex items-center gap-2 font-display text-lg font-bold text-navy"><img src="/brand/logo-mark.png" alt="" className="h-8 w-8 rounded-full" />Site manager</span>
        <button className="btn-ghost" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu size={22} /></button>
      </div>
      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <div className="absolute inset-0 bg-navy-deep/60" onClick={() => setMenuOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-[280px] bg-navy-deep">
            <button className="absolute top-4 right-3 p-2 text-white" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X size={22} /></button>
            {sidebar}
          </aside>
        </div>
      )}
      <main className="px-5 py-8 sm:px-8 lg:ml-[264px] lg:px-12 lg:py-10">
        <Switch>
          <Route path="/"><Overview /></Route>
          {groups.flatMap((g) => g.items).map((item) => (
            <Route key={item.path} path={`/${item.path}`} nest><Tabs item={item} /></Route>
          ))}
          <Route><p className="text-muted">That admin page doesn't exist. <Link href="/" className="font-semibold text-navy underline">Go to the overview</Link>.</p></Route>
        </Switch>
      </main>
    </div>
  );
}

function NavLink({ href, icon: Icon, label, badge = 0, exact = false }: { href: string; icon: typeof Home; label: string; badge?: number; exact?: boolean }) {
  const [active] = useRoute(exact ? href : `${href}/*?`);
  return (
    <Link href={href} aria-current={active ? "page" : undefined}
      className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] transition-colors ${active ? "bg-white font-semibold text-navy" : "text-white/75 hover:bg-white/8 hover:text-white"}`}>
      <Icon size={18} className={active ? "text-navy" : ""} />
      <span className="flex-1">{label}</span>
      {badge > 0 && <span className="num rounded-full bg-amber px-2 text-xs font-bold leading-5 text-navy-deep">{badge}</span>}
    </Link>
  );
}

function Tabs({ item }: { item: Item }) {
  const [location, navigate] = useLocation();
  const index = Math.max(0, item.tabs.findIndex((t) => slug(t.label) === location.replace(/^\//, "")));
  const Screen = item.tabs[index].screen;
  return (
    <div>
      {item.tabs.length > 1 && (
        <div role="tablist" aria-label={item.label} className="-mt-2 mb-8 flex gap-1 overflow-x-auto border-b border-line">
          {item.tabs.map((t, i) => (
            <button key={t.label} role="tab" aria-selected={i === index} onClick={() => navigate(i === 0 ? "/" : `/${slug(t.label)}`)}
              className={`-mb-px shrink-0 border-b-[3px] px-3.5 py-2.5 text-[15px] font-semibold ${i === index ? "border-amber text-navy" : "border-transparent text-muted hover:text-navy"}`}>
              {t.label}
            </button>
          ))}
        </div>
      )}
      <Screen key={index} />
    </div>
  );
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");

function Overview() {
  const posts = useCollection("posts");
  const lessons = useCollection("lessons");
  const brokers = useCollection("brokers");
  const { data: apps = [] } = useApplications();
  const { data: subs = [] } = useSubscribers();
  const drafts = posts.items.filter((p) => p.status === "draft").length + lessons.items.filter((l) => l.status === "draft").length;

  const stats = [
    { label: "Blog posts", value: posts.items.length, href: "/posts" },
    { label: "Lessons", value: lessons.items.length, href: "/lessons" },
    { label: "Partners", value: brokers.items.length, href: "/brokers" },
    { label: "Subscribers", value: subs.length, href: "/subscribers" },
  ];

  return (
    <div className="max-w-5xl">
      <h1 className="font-display text-[2.4rem] font-semibold text-navy">Overview</h1>
      <p className="mt-1 text-muted">{drafts > 0 ? `You have ${drafts} unpublished draft${drafts === 1 ? "" : "s"}.` : "Everything you've written is published."}</p>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/posts" className="btn-amber"><Newspaper size={18} />Write a post</Link>
        <Link href="/lessons" className="btn-navy"><GraduationCap size={18} />Add a lesson</Link>
        <Link href="/journal" className="btn-line text-navy"><NotebookPen size={18} />Add a journal ad</Link>
        <Link href="/lessons/pdf-library" className="btn-line text-navy"><Library size={18} />Upload a PDF</Link>
      </div>

      <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius-panel)] border border-line bg-line md:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="bg-white p-5 hover:bg-paper">
            <dt className="text-sm text-muted">{s.label}</dt>
            <dd className="num mt-1 font-display text-4xl font-semibold text-navy">{s.value}</dd>
          </Link>
        ))}
      </dl>

      <section className="mt-12">
        <div className="flex items-end justify-between">
          <h2 className="font-display text-2xl font-semibold text-navy">Latest applications</h2>
          <Link href="/applications" className="text-sm font-semibold text-navy hover:underline">See all</Link>
        </div>
        <div className="panel mt-4 divide-y divide-line">
          {!apps.length && <p className="p-6 text-muted">No applications yet.</p>}
          {apps.slice(0, 5).map((a) => (
            <Link key={a._docId} href="/applications" className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3.5 hover:bg-paper/60">
              <span className="font-semibold">{String(a.fullName ?? a.email ?? "Unnamed")}</span>
              <span className="text-muted">{String(a.program ?? "")}</span>
              {(a.status ?? "new") === "new" && <span className="rounded-full bg-amber/25 px-2 py-0.5 text-xs font-semibold">New</span>}
              <span className="ml-auto text-sm text-muted">{formatDate(a.submittedAt)}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
