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
  /** Set for articles that live on another site (e.g. ETW Journal). */
  externalUrl?: string;
  source?: string;
  /** Set on stories the market news job added by itself. */
  auto?: boolean;
  autoKind?: "topic" | "source";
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
  /** Logo URL. Named `image` because that is where the previous site saved it. */
  image?: string;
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
export type NavItem = Link & { description?: string; children?: (Link & { description?: string })[] };
export type TitleBody = { title: string; body: string };

export type SiteSettings = {
  name: string;
  description: string;
  contactEmail: string;
  nav: NavItem[];
  footerNote: string;
  riskWarning: string;
};

export type HomeSectionKey = "routes" | "youtube" | "books" | "mentorship" | "telegram" | "newsletter";

export type HomepageSettings = {
  hero: string;
  heroSubtitle: string;
  heroImage: string;
  primaryCta: Link;
  secondaryCta: Link;
  routesTitle: string;
  routesSubtitle?: string;
  routes: (TitleBody & { href: string; icon?: string; linkLabel?: string })[];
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

/** ETW Journal sits alongside the prop firms in the promotions document under this id. */
export const JOURNAL_ID = "etw-journal";

export type Firm = { id: string; name: string; logoUrl: string; note: string; ctaLabel: string; ctaUrl: string; promoCode: string; sectionTitle?: string; sectionSubtitle?: string };
export type PromoCard = { id: string; firmId: string; category: string; title: string; imageUrl: string; expiry: string; promoCode: string; linkUrl: string };
export type PropFirmSettings = { section: SectionHeader & { enabled: boolean; disclaimer: string }; firms: Firm[]; cards: PromoCard[] };

export type LibraryItem = { id: string; title: string; category: string; description: string; fileName: string; fileSize: number; fileUrl: string; thumbnailUrl: string };
export type LibrarySettings = { section: SectionHeader; items: LibraryItem[] };

export type TelegramSettings = { title: string; subtitle: string; url: string; handle: string; buttonLabel: string };
export type ChannelVideo = { title: string; url: string; length: string };
export type YoutubeSettings = { title: string; subtitle: string; name: string; handle: string; url: string; avatar: string; buttonLabel: string; videos: ChannelVideo[] };
export type NewsletterSettings = { title: string; subtitle: string; note: string; successMessage: string };
/** Read by the newsletter server before every send. */
export type NewsletterCampaign = { enabled: boolean; pausedWeek: string; note: string; noteWeek: string };
export type PageCopy = { title: string; subtitle: string; categories: string[] };
export type LegalPage = { slug: string; title: string; summary: string; updated: string; content: string };
export type LegalSettings = { title: string; subtitle: string; pages: LegalPage[]; faq: { question: string; answer: string }[] };

export type NewsSource = { name: string; url: string; onlyKeywords: boolean; fullText?: boolean; image: string };
export type NewsFeedSettings = { enabled: boolean; category: string; dailyLimit: number; keepDays: number; feeds: NewsSource[]; keywords: string[]; skipWords: string[] };
/** Written by the scheduled job after every run, so the admin can see it's alive. */
export type NewsFeedStatus = { lastRun: string; added: number; message: string };

export type SettingsMap = {
  site: SiteSettings;
  homepage: HomepageSettings;
  socials: SocialSettings;
  mentorship: MentorshipSettings;
  bookStore: BookStoreSettings;
  propFirmCards: PropFirmSettings;
  eduLibrary: LibrarySettings;
  telegram: TelegramSettings;
  youtube: YoutubeSettings;
  newsletter: NewsletterSettings;
  newsletterCampaign: NewsletterCampaign;
  educationPage: PageCopy;
  blogPage: PageCopy;
  brokersPage: PageCopy;
  legal: LegalSettings;
  newsFeed: NewsFeedSettings;
  newsFeedStatus: NewsFeedStatus;
};
export type SettingsKey = keyof SettingsMap;

export type CollectionMap = {
  posts: Post;
  lessons: Lesson;
  brokers: Broker;
};
export type CollectionKey = keyof CollectionMap;
