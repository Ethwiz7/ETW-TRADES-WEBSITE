/* Shapes of everything stored in Firestore. Field names match the data the
   previous site already wrote, so existing posts, lessons and settings keep
   working without a migration. */

export type Id = number | string;
export type Stored = { _docId?: string };
export type Status = "published" | "draft";

export type Post = Stored & {
  id: number;
  title: string;
  excerpt: string;
  content?: string;
  category: string;
  image?: string;
  /** ISO date. Older posts only have `date`, a ready-made label. */
  publishedAt?: string;
  date?: string;
  minutes?: number;
  status?: Status;
};

export type Lesson = Stored & {
  id: number;
  title: string;
  category: string;
  description: string;
  content?: string;
  image?: string;
  minutes?: number;
  type: "Video" | "Article";
  youtube?: string;
  badge?: string;
  order?: number;
  status?: Status;
};

export type Broker = Stored & {
  id: number;
  name: string;
  kind?: "Broker" | "Prop firm";
  logo?: string;
  initials?: string;
  color?: string;
  note: string;
  offer?: string;
  code?: string;
  badge?: string;
  url: string;
  order?: number;
};

export type Subscriber = Stored & { email: string; joinedAt: string };
export type Application = Stored & { submittedAt?: string; program?: string; status?: string; [key: string]: unknown };

export type Link = { label: string; href: string };
export type TitleBody = { title: string; body: string };

export type SiteSettings = {
  name: string;
  description: string;
  contactEmail: string;
  nav: Link[];
  footerNote: string;
  riskWarning: string;
};

export type HomeSectionKey = "routes" | "alphaQuant" | "books" | "mentorship" | "accountability" | "telegram" | "newsletter";

export type HomepageSettings = {
  hero: string;
  heroSubtitle: string;
  heroImage: string;
  primaryCta: Link;
  secondaryCta: Link;
  routesTitle: string;
  routes: (TitleBody & { href: string })[];
  sections: { key: HomeSectionKey; enabled: boolean }[];
};

export type SocialSettings = Record<"x" | "youtube" | "instagram" | "telegram" | "discord" | "tiktok" | "whatsapp", string>;

export type SectionHeader = { eyebrow?: string; title: string; subtitle: string };

export type Program = {
  id: string;
  badge: string;
  name: string;
  price: string;
  period: string;
  tagline: string;
  features: string[];
  buttonLabel: string;
  checkoutUrl: string;
};

export type FormQuestion = {
  id: string;
  label: string;
  type: "text" | "email" | "tel" | "textarea" | "select" | "checkbox";
  options: string[];
  required: boolean;
};

export type MentorshipSettings = {
  section: SectionHeader;
  programs: Program[];
  form: { title: string; subtitle: string; webhookUrl: string; confirmNote: string; questions: FormQuestion[] };
};

export type Book = {
  id: string;
  badge: string;
  highlighted: boolean;
  tag: string;
  title: string;
  author: string;
  description: string;
  thumbnailUrl: string;
  price: string;
  compareAtPrice: string;
  buttonLabel: string;
  checkoutUrl: string;
};
export type BookStoreSettings = { section: SectionHeader; books: Book[] };

export type Firm = { id: string; name: string; logoUrl: string; note: string; ctaLabel: string; ctaUrl: string; promoCode: string };
export type PromoCard = { id: string; firmId: string; category: string; title: string; imageUrl: string; expiry: string; promoCode: string; linkUrl: string };
export type PropFirmSettings = { section: SectionHeader & { enabled: boolean; disclaimer: string }; firms: Firm[]; cards: PromoCard[] };

export type LibraryItem = { id: string; title: string; category: string; description: string; fileName: string; fileSize: number; fileUrl: string; thumbnailUrl: string };
export type LibrarySettings = { section: SectionHeader; items: LibraryItem[] };

export type AlphaQuantSettings = {
  title: string;
  intro: string;
  platform: string;
  symbol: string;
  pains: TitleBody[];
  howTitle: string;
  features: TitleBody[];
  record: { account: string; totalProfit: string; growth: string; maxDrawdown: string; balance: string; asOf: string; trackedSince: string; trackerUrl: string; note: string };
  riskPerTrade: number;
  minCapital: number;
  finePrintTitle: string;
  finePrintSubtitle: string;
  finePrint: (TitleBody & { tag: string })[];
  ctaTitle: string;
  requestUrl: string;
  buttonLabel: string;
  files: { name: string; meta: string }[];
  disclaimer: string;
};

export type AccountabilitySettings = {
  partner: string;
  logo: string;
  title: string;
  tagline: string;
  body: string;
  includes: string[];
  stepsTitle: string;
  stepsSubtitle: string;
  steps: TitleBody[];
  excludesTitle: string;
  excludes: string[];
  ctaNote: string;
  buttonLabel: string;
  whatsappUrl: string;
  footnote: string;
};

export type TelegramSettings = { title: string; subtitle: string; url: string; handle: string; buttonLabel: string };
export type NewsletterSettings = { title: string; subtitle: string; note: string; successMessage: string };
export type PageCopy = { title: string; subtitle: string; categories: string[] };
export type LegalPage = { slug: string; title: string; summary: string; updated: string; content: string };
export type LegalSettings = { title: string; subtitle: string; pages: LegalPage[]; faq: { question: string; answer: string }[] };

export type SettingsMap = {
  site: SiteSettings;
  homepage: HomepageSettings;
  socials: SocialSettings;
  mentorship: MentorshipSettings;
  bookStore: BookStoreSettings;
  propFirmCards: PropFirmSettings;
  eduLibrary: LibrarySettings;
  alphaQuant: AlphaQuantSettings;
  accountability: AccountabilitySettings;
  telegram: TelegramSettings;
  newsletter: NewsletterSettings;
  educationPage: PageCopy;
  blogPage: PageCopy;
  brokersPage: PageCopy;
  legal: LegalSettings;
};
export type SettingsKey = keyof SettingsMap;

export type CollectionMap = {
  posts: Post;
  lessons: Lesson;
  brokers: Broker;
};
export type CollectionKey = keyof CollectionMap;
