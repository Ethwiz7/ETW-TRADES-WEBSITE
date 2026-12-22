import type { SettingsMap } from "./types";
import legal from "./seed/legal.json";
import newsFeed from "./seed/newsFeed.json";

/* Starting content for each settings document.
   The site only falls back to these when a document doesn't exist in
   Firestore yet. Every value here can be changed from /admin, and the first
   save writes the edited version to Firestore. */

export const defaults: SettingsMap = {
  site: {
    name: "ETW Trades",
    description: "Mentorship, free trading education and trading tools for traders building a process they can repeat.",
    contactEmail: "etwtrades@gmail.com",
    nav: [
      { label: "Home", href: "/" },
      {
        label: "Learn",
        href: "/education",
        children: [
          { label: "Education", href: "/education", description: "Free lessons, videos and PDF guides" },
          { label: "Blog", href: "/blog", description: "Market notes and articles from ETW" },
          { label: "Books", href: "/#books", description: "In-depth eBooks from real trades" },
        ],
      },
      { label: "Partners", href: "/brokers" },
    ],
    footerNote: "Built in Nairobi for traders everywhere.",
    riskWarning:
      "Trading forex, crypto and CFDs carries a high risk of losing money. Nothing on this site is financial advice. Past results, ours or anyone else's, don't predict future ones.",
  },

  homepage: {
    hero: "Trade from a plan, not a feeling.",
    heroSubtitle:
      "Free lessons, mentors who review your real trades, and the tools we use ourselves. Everything you need to build a process you can explain and repeat.",
    heroImage: "",
    primaryCta: { label: "Browse free lessons", href: "/education" },
    secondaryCta: { label: "See mentorship plans", href: "/#mentorship" },
    routesTitle: "Where to start",
    routesSubtitle: "Pick the part that fits where you are today.",
    routes: [
      { title: "Free education", body: "Lessons, videos and downloadable guides on structure, risk and execution.", href: "/education", icon: "education", linkLabel: "Start learning" },
      { title: "Mentorship", body: "Learn the ETW process with a mentor reviewing your real trades.", href: "/#mentorship", icon: "mentorship", linkLabel: "See the plans" },
      { title: "Broker & prop firm deals", body: "Partners we use, with discount codes for ETW traders.", href: "/brokers", icon: "partners", linkLabel: "View partners" },
      { title: "ETW Journal", body: "Our trading journal, with the current offers for ETW traders.", href: "/brokers#journal", icon: "journal", linkLabel: "See the journal" },
    ],
    sections: [
      { key: "routes", enabled: true },
      { key: "youtube", enabled: true },
      { key: "books", enabled: true },
      { key: "mentorship", enabled: true },
      { key: "telegram", enabled: true },
      { key: "newsletter", enabled: true },
    ],
  },

  socials: { x: "", youtube: "", instagram: "", telegram: "https://t.me/ethwiztrades", discord: "", tiktok: "", whatsapp: "" },

  mentorship: {
    section: {
      title: "Learn the ETW process with a mentor beside you",
      subtitle: "Three ways to work with us, from a one-week consultation to three months of one-to-one coaching. Pick the level of guidance that fits where you are now.",
    },
    programs: [
      {
        id: "core",
        badge: "Most popular",
        name: "Core Mentorship",
        price: "$499",
        period: "One-time, 8 weeks",
        tagline: "A structured 8-week path from the ETW reversal framework to a trading plan of your own.",
        features: ["8 weekly live group sessions", "Private community and trade reviews", "ETW reversal playbook and checklists", "Weekly homework with mentor feedback", "Lifetime access to session replays"],
        buttonLabel: "Apply for Core",
        checkoutUrl: "",
      },
      {
        id: "elite",
        badge: "Limited spots",
        name: "Elite 1:1 Mentorship",
        price: "$1,499",
        period: "One-time, 3 months",
        tagline: "One-to-one coaching with a senior ETW mentor, built around your trades, your risk and your goals.",
        features: ["Video call every two weeks", "Personal trade plan and risk audit", "Direct chat with your mentor", "Weekly review of your journal", "3-month accountability roadmap"],
        buttonLabel: "Apply for Elite",
        checkoutUrl: "",
      },
      {
        id: "consultation",
        badge: "Quick start",
        name: "Short-term consultation",
        price: "$249",
        period: "One-time, 1 week",
        tagline: "A focused week of answers on your plan, your risk or the ETW system before you commit to anything longer.",
        features: ["1-week consultation window", "1:1 video call with an ETW mentor", "Quick review of your trade and risk plan", "Direct chat for the week", "A clear list of next steps"],
        buttonLabel: "Book a consultation",
        checkoutUrl: "",
      },
    ],
    form: {
      title: "Mentorship application",
      subtitle: "A few questions so your mentor can prepare before you start.",
      webhookUrl: "",
      confirmNote: "Applying doesn't guarantee a place. Spots are limited and every application is reviewed by the ETW team.",
      questions: [
        { id: "fullName", label: "Full name", type: "text", options: [], required: true },
        { id: "email", label: "Email", type: "email", options: [], required: true },
        { id: "phone", label: "Phone or WhatsApp", type: "tel", options: [], required: false },
        { id: "contactMethod", label: "Best way to reach you", type: "select", options: ["Email", "WhatsApp", "Telegram", "Phone call"], required: true },
        { id: "experience", label: "Trading experience", type: "select", options: ["Under 6 months", "6–12 months", "1–3 years", "3+ years"], required: true },
        { id: "markets", label: "Markets you trade", type: "text", options: [], required: false },
        { id: "accountSize", label: "Current account size", type: "select", options: ["Under $1,000", "$1,000–$5,000", "$5,000–$25,000", "Over $25,000", "Prop firm account"], required: true },
        { id: "goal", label: "What do you want from this?", type: "textarea", options: [], required: true },
        { id: "hoursPerWeek", label: "Hours a week you can commit", type: "select", options: ["Under 5", "5–10", "10–20", "20+"], required: true },
        { id: "riskAck", label: "I understand trading carries risk and mentorship doesn't guarantee profits.", type: "checkbox", options: [], required: true },
      ],
    },
  },

  bookStore: {
    section: { title: "Books and guides from real trades", subtitle: "In-depth eBooks on the systems ETW trades live, with the rules, the checklists and the chart examples." },
    books: [
      { id: "book-1", badge: "Bestseller", highlighted: true, tag: "Strategy eBook", title: "The Reversal Playbook", author: "ETW Trades", description: "The reversal-based system ETW trades live: entry models, risk rules and real chart examples.", thumbnailUrl: "", price: "$49", compareAtPrice: "$79", buttonLabel: "Buy the eBook", checkoutUrl: "" },
      { id: "book-2", badge: "", highlighted: false, tag: "Strategy eBook", title: "Supply & Demand Mastery", author: "ETW Trades", description: "Map high-probability supply and demand zones and combine them with confirmation for cleaner entries.", thumbnailUrl: "", price: "$39", compareAtPrice: "", buttonLabel: "Buy the eBook", checkoutUrl: "" },
      { id: "book-3", badge: "New", highlighted: false, tag: "Journal guide", title: "Journaling for Consistency", author: "ETW Trades", description: "The journaling framework behind ETW Journal: how to review trades, spot patterns and build discipline that sticks.", thumbnailUrl: "", price: "$25", compareAtPrice: "", buttonLabel: "Buy the eBook", checkoutUrl: "" },
    ],
  },

  propFirmCards: {
    section: {
      enabled: true,
      title: "Current offers",
      subtitle: "Current offers from our prop firm partners. Preview a card, copy the code and claim it.",
      disclaimer: "Some links are partner links. They never change the price you pay. Always do your own checks before funding an account.",
    },
    firms: [],
    cards: [],
  },

  eduLibrary: { section: { title: "Free PDF library", subtitle: "Download our free eBooks and guides. No purchase needed." }, items: [] },

  telegram: {
    title: "Join the free ETW Telegram channel",
    subtitle: "Trade updates, market breakdowns and free lessons, straight to your phone.",
    url: "https://t.me/ethwiztrades",
    handle: "@ethwiztrades",
    buttonLabel: "Join the channel",
  },

  youtube: {
    title: "Watch and learn on YouTube",
    subtitle: "ICT concepts, price action reviews and journaling walkthroughs, explained on real charts.",
    name: "Ethereum Wizard Trading",
    handle: "@ethwizG",
    url: "https://www.youtube.com/@ethwizg",
    avatar: "/brand/vincent.jpg",
    buttonLabel: "Subscribe",
    videos: [
      { title: "How to Import and Auto-Sync Your Trades to ETW Journal (MT5, cTrader and Prop Firms)", url: "https://youtu.be/HPjAEPJFmWU", length: "8:41" },
      { title: "Midnight Open", url: "https://youtu.be/8S8XabKeujw", length: "10:00" },
      { title: "Fair Value Gaps", url: "https://youtu.be/7dDEGxOhIjA", length: "7:23" },
      { title: "Order Blocks Mastery", url: "https://youtu.be/DK23Njw4iBY", length: "9:15" },
      { title: "How to Create a Trading Playbook on ETW Journal", url: "https://youtu.be/QnrVNykxmUc", length: "9:17" },
    ],
  },

  newsletter: {
    title: "Get the weekly ETW notes",
    subtitle: "One email a week: what moved, what we traded and one lesson worth keeping.",
    note: "No spam. Unsubscribe any time.",
    successMessage: "You're subscribed. The next notes arrive this week.",
  },

  newsletterCampaign: { enabled: true, pausedWeek: "", note: "", noteWeek: "" },

  educationPage: {
    title: "Free trading education",
    subtitle: "Lessons and videos on market structure, risk and execution, in the order we'd teach them.",
    categories: ["Core concepts", "Fractal model", "Risk management", "Advanced concepts"],
  },
  blogPage: {
    title: "Blog",
    subtitle: "Market notes, strategy and the psychology of trading, written by the ETW team.",
    categories: ["Market analysis", "Strategy", "Psychology", "News"],
  },
  brokersPage: {
    title: "Brokers, prop firms and ETW Journal",
    subtitle: "The partners ETW traders use and our own trading journal, with discount codes where we have them.",
    categories: [],
  },

  legal: { title: "Legal center", subtitle: "Your data, your risk and your relationship with ETW Trades, in plain English.", ...(legal as Pick<SettingsMap["legal"], "pages" | "faq">) },
  newsFeed: newsFeed as SettingsMap["newsFeed"],
  newsFeedStatus: { lastRun: "", added: 0, message: "" },
};

/** Home pages saved before the YouTube section existed don't list it. Show it
    after "Where to start"; once saved from the admin, its place is kept. */
function withYoutube(sections: SettingsMap["homepage"]["sections"]) {
  if (sections.some((s) => s.key === "youtube")) return sections;
  const at = sections.findIndex((s) => s.key === "routes") + 1;
  return [...sections.slice(0, at), { key: "youtube" as const, enabled: true }, ...sections.slice(at)];
}

/** Fills in any field missing from a stored document with its default. */
export function withDefaults<K extends keyof SettingsMap>(key: K, stored: Partial<SettingsMap[K]> | null | undefined): SettingsMap[K] {
  const base = defaults[key];
  if (!stored) return base;
  const merged: Record<string, unknown> = { ...base };
  for (const [k, v] of Object.entries(stored)) {
    const b = (base as Record<string, unknown>)[k];
    if (v === undefined || v === null) continue;
    merged[k] = b && typeof b === "object" && !Array.isArray(b) && typeof v === "object" && !Array.isArray(v) ? { ...b, ...v } : v;
  }
  if (key === "homepage") merged.sections = withYoutube(merged.sections as SettingsMap["homepage"]["sections"]);
  return merged as SettingsMap[K];
}
