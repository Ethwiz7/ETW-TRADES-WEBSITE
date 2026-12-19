import type { SettingsMap } from "./types";
import legal from "./seed/legal.json";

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
      { label: "Education", href: "/education" },
      { label: "Blog", href: "/blog" },
      { label: "Brokers & prop firms", href: "/brokers" },
      { label: "Mentorship", href: "/#mentorship" },
      { label: "Books", href: "/#books" },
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
    routes: [
      { title: "Free education", body: "Lessons, videos and downloadable guides on structure, risk and execution.", href: "/education" },
      { title: "Mentorship", body: "Learn the ETW process with a mentor reviewing your real trades.", href: "/#mentorship" },
      { title: "Broker & prop firm deals", body: "Partners we use, with discount codes for ETW traders.", href: "/brokers" },
      { title: "Alpha Quant EA", body: "Our BTCUSD Expert Advisor for MetaTrader 5, with its risks spelled out.", href: "/#alpha-quant" },
    ],
    sections: [
      { key: "routes", enabled: true },
      { key: "alphaQuant", enabled: true },
      { key: "books", enabled: true },
      { key: "mentorship", enabled: true },
      { key: "accountability", enabled: true },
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
      title: "Prop firm promotions",
      subtitle: "Current offers from our prop firm partners. Preview a card, copy the code and claim the discount.",
      disclaimer: "Some links are partner links. They never change the price you pay. Always do your own checks before funding an account.",
    },
    firms: [],
    cards: [],
  },

  eduLibrary: { section: { title: "Free PDF library", subtitle: "Download our free eBooks and guides. No purchase needed." }, items: [] },

  alphaQuant: {
    title: "Alpha Quant, the BTCUSD EA built for discipline",
    intro: "A fully automated Expert Advisor for MetaTrader 5. It trades Bitcoin with pending orders and a fixed stop loss and take profit on every position. It doesn't chase, doesn't double down and doesn't get tired.",
    platform: "MetaTrader 5",
    symbol: "BTCUSD",
    pains: [
      { title: "Losing when you trade on your own?", body: "Revenge trades, moved stops, oversized positions. Alpha Quant takes the emotion out of the click. Every order is placed by rules, and every order has a stop loss." },
      { title: "Too busy to watch charts?", body: "Bitcoin trades around the clock and you can't. The EA watches BTCUSD on MetaTrader 5 and places pending orders while you work, sleep or live your life." },
      { title: "No trading knowledge yet?", body: "You don't have to read candles to run it. You do still need to understand the risk, so we spell it out below. Read that part first." },
    ],
    howTitle: "Few trades, fixed risk, a plan for every one",
    features: [
      { title: "Pending-order entries", body: "Waits for price to come to a level instead of chasing the market." },
      { title: "Stop loss and take profit on every trade", body: "Every position has a set exit before it opens." },
      { title: "Automatic break-even", body: "Moves the stop to entry once a trade reaches its trigger, so a winner can't turn into a loss." },
      { title: "No martingale, no grid", body: "It never doubles down on losers or stacks orders to hide a drawdown." },
      { title: "Fixed risk per trade", body: "Position size is worked out from your balance, so you know the most a single trade can lose." },
    ],
    record: {
      account: "XMGlobal, real account, 1:1000, MT5",
      totalProfit: "+$1,990.31",
      growth: "+1,099%",
      maxDrawdown: "10.82%",
      balance: "$1,472.03",
      asOf: "2026-11-03",
      trackedSince: "2026-10-13",
      trackerUrl: "https://ifxhub.com/account/StraddleEA/btcusd-ea",
      note: "One account on 1:1000 leverage, with withdrawals taken along the way. Figures change daily and cover a short period. Check the live tracker, not this card.",
    },
    riskPerTrade: 5,
    minCapital: 1000,
    finePrintTitle: "The fine print, in large print",
    finePrintSubtitle: "Most EA ads hide this part. Read all six before you decide.",
    finePrint: [
      { tag: "The math", title: "5% risk is aggressive, and that's on purpose.", body: "Five losses in a row take about 23% off your account. Ten take about 40%. Use the calculator with your own number before you start." },
      { tag: "The calendar", title: "A few weeks of tracking is not a few years.", body: "A short, strong run says little about how the EA handles a crash, a long sideways market or a broker outage." },
      { tag: "The leverage", title: "That track record runs on 1:1000 leverage.", body: "High leverage magnifies gains and losses alike. Your broker, leverage, spread and account size will differ, so your results will too." },
      { tag: "The market", title: "Bitcoin doesn't read our stop losses.", body: "Fast moves, weekend gaps and broker spreads can fill a stop worse than planned. Break-even protection can be skipped the same way." },
      { tag: "The mirror", title: "An EA won't fix a losing habit.", body: "A robot changes who clicks, not what's at risk. Never fund it with money you need, money you borrowed or money you're trying to win back." },
      { tag: "The deal", title: "Your account, your broker, your call.", body: "ETW Trades never holds your funds and never trades for you. You install it, you choose the risk, you can switch it off any time, and you carry the result." },
    ],
    ctaTitle: "Ready to put discipline on autopilot?",
    requestUrl: "mailto:jayriley1300@gmail.com?subject=Alpha%20Quant%20EA%20access%20request",
    buttonLabel: "Request Alpha Quant",
    files: [
      { name: "Alpha Quant", meta: "EX5 Expert Advisor" },
      { name: "BTC 5% risk file", meta: "SET preset settings" },
    ],
    disclaimer: "Alpha Quant is trading software, not financial advice and not a managed account. Performance shown comes from one live account over a short period and doesn't guarantee future results. Trading CFDs on crypto carries a high risk of losing your capital.",
  },

  accountability: {
    partner: "In partnership with HexhaEdge",
    logo: "/partners/hexhaedge-logo.png",
    title: "Trading Accountability Chamber",
    tagline: "Follow your edge. A watch on how you trade.",
    body: "Not a signal desk, not a course and not a payout promise. Most funded traders already know their risk, their session and their stop. Under pressure the rules disappear. The Chamber enforces the plan you wrote when you were calm: you file your own rules on a private one-to-one WhatsApp line, and an accountability partner holds you to them with daily open and end-of-day clips. Built for personal live accounts and prop firm accounts alike.",
    includes: ["Your written plan, enforced", "Open and end-of-day clips that chain", "Check-ins on behaviour", "Rules watched, not P&L graded", "Someone who notices revenge trading"],
    stepsTitle: "Before trade one",
    stepsSubtitle: "Three things start the clock, then two clips a day keep the numbers honest.",
    steps: [
      { title: "One declared account", body: "One account for the whole engagement: personal live, evaluation, instant funded or funded. Activity on an undeclared account isn't reviewed. Login details are never requested." },
      { title: "A written plan", body: "Daily target, maximum trades a day, sessions, asset, position size, minimum risk-to-reward, entry and exit, stop system and take-profit rules, filed before you trade." },
      { title: "Open and end-of-day clips", body: "A 10-second screen recording of equity, balance and history at the open, and again at the end of the day. The next open must match the previous close." },
    ],
    excludesTitle: "What the Chamber won't do",
    excludes: ["Give entries or manage your account", "Ask for logins or passwords", "Guarantee phase 1 or phase 2", "Guarantee a firm payout", "Argue login flags with the firm", "Treat profit as the product"],
    ctaNote: "Send your declared account type, your written plan and your open clip on WhatsApp to start. An incomplete pack isn't a start.",
    buttonLabel: "Message HexhaEdge on WhatsApp",
    whatsappUrl: "https://wa.me/qr/5XKCTNVITXJDJ1",
    footnote: "A HexhaEdge Accountability Services offering. @HexhaEdge, Nairobi.",
  },

  telegram: {
    title: "Join the free ETW Telegram channel",
    subtitle: "Trade updates, market breakdowns and free lessons, straight to your phone.",
    url: "https://t.me/ethwiztrades",
    handle: "@ethwiztrades",
    buttonLabel: "Join the channel",
  },

  newsletter: {
    title: "Get the weekly ETW notes",
    subtitle: "One email a week: what moved, what we traded and one lesson worth keeping.",
    note: "No spam. Unsubscribe any time.",
    successMessage: "You're subscribed. The next notes arrive this week.",
  },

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
    title: "Brokers and prop firms we trust",
    subtitle: "The partners ETW traders use, with discount codes where we have them.",
    categories: [],
  },

  legal: { title: "Legal center", subtitle: "Your data, your risk and your relationship with ETW Trades, in plain English.", ...(legal as Pick<SettingsMap["legal"], "pages" | "faq">) },
};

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
  return merged as SettingsMap[K];
}
