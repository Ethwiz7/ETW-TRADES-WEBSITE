import { useSettings } from "@/content/hooks";
import type { Book, Broker, Firm, LibraryItem, Lesson, Post, Program, PromoCard } from "@/content/types";
import { formatDate, readingMinutes, slugify } from "@/lib/format";
import { formatBytes } from "@/lib/upload";
import { ListManager, type ListConfig } from "./ListManager";
import { SettingsForm } from "./SettingsForm";
import { useArraySource, useCollectionSource } from "./sources";
import { uid, type Field } from "./schema";

type Obj = Record<string, unknown>;
const cfg = <T,>(c: ListConfig<T & Obj>) => c;

/* ---------- Blog posts ---------- */
export function PostsScreen() {
  const { data: page } = useSettings("blogPage");
  const source = useCollectionSource("posts");
  const config = cfg<Post>({
    title: "Blog posts",
    singular: "post",
    description: "Write, edit and publish articles. Drafts stay hidden until you publish them.",
    draftable: true,
    newItem: () => ({ id: Date.now(), title: "", excerpt: "", content: "", category: page.categories[0] ?? "", image: "", status: "draft" }),
    row: (p) => ({ title: p.title, subtitle: p.category, meta: formatDate(p.publishedAt || p.date), image: p.image ?? "", status: p.status === "draft" ? "draft" : "published" }),
    viewUrl: (p) => `/blog/${p.id}`,
    prepare: (p, prev) => ({
      ...p,
      minutes: readingMinutes(p.content),
      publishedAt: p.status === "draft" ? p.publishedAt : p.publishedAt || (prev?.status === "published" ? prev.publishedAt : undefined) || new Date().toISOString(),
    }),
    fields: [
      { type: "text", key: "title", label: "Title", required: true },
      { type: "textarea", key: "excerpt", label: "Summary", hint: "One or two sentences. Shown on the blog page and when the post is shared.", required: true },
      { type: "richtext", key: "content", label: "Article", required: true },
      { type: "image", key: "image", label: "Cover image", folder: "blog" },
      { type: "select", key: "category", label: "Category", options: page.categories, allowCustom: true, hint: "Edit the category list under Site › Page headings." },
      { type: "date", key: "publishedAt", label: "Publish date", hint: "Leave empty to use the day you publish." },
    ],
  });
  return <ListManager config={config} source={source} />;
}

/* ---------- Lessons ---------- */
export function LessonsScreen() {
  const { data: page } = useSettings("educationPage");
  const source = useCollectionSource("lessons", { orderable: true });
  const config = cfg<Lesson>({
    title: "Lessons",
    singular: "lesson",
    description: "Videos and articles on the Education page. Use the arrows to set the order they appear in.",
    draftable: true,
    newItem: () => ({ id: Date.now(), title: "", category: page.categories[0] ?? "", description: "", type: "Video", youtube: "", content: "", image: "", badge: "", status: "draft", order: source.items.length }),
    row: (l) => ({ title: l.title, subtitle: `${l.type}, ${l.category}`, image: l.image ?? "", status: l.status === "draft" ? "draft" : "published" }),
    viewUrl: (l) => `/education/${l.id}`,
    prepare: (l) => ({ ...l, minutes: l.type === "Article" && l.content ? readingMinutes(l.content) : l.minutes }),
    fields: [
      { type: "text", key: "title", label: "Title", required: true },
      { type: "textarea", key: "description", label: "Short description", required: true },
      { type: "select", key: "type", label: "Format", options: ["Video", "Article"] },
      { type: "url", key: "youtube", label: "YouTube link", hint: "For video lessons. Paste the normal YouTube address.", placeholder: "https://www.youtube.com/watch?v=…" },
      { type: "number", key: "minutes", label: "Length", suffix: "minutes", hint: "Worked out for you on articles." },
      { type: "richtext", key: "content", label: "Lesson notes or article", hint: "Optional for videos. Shown under the video." },
      { type: "image", key: "image", label: "Thumbnail", folder: "lessons" },
      { type: "text", key: "badge", label: "Thumbnail text", hint: "Shown on the card when there's no thumbnail image." },
      { type: "select", key: "category", label: "Topic", options: page.categories, allowCustom: true },
    ],
  });
  return <ListManager config={config} source={source} />;
}

/* ---------- Brokers ---------- */
export function BrokersScreen() {
  const source = useCollectionSource("brokers", { orderable: true });
  const config = cfg<Broker>({
    title: "Brokers & prop firms",
    singular: "partner",
    description: "Partners listed on the Brokers page, in this order.",
    newItem: () => ({ id: Date.now(), name: "", kind: "Broker", note: "", url: "", offer: "", code: "", badge: "", logo: "", color: "#13285c", order: source.items.length }),
    row: (b) => ({ title: b.name, subtitle: b.kind ?? "", meta: b.code ? `Code ${b.code}` : "", image: b.logo ?? "" }),
    viewUrl: () => "/brokers",
    fields: [
      { type: "text", key: "name", label: "Name", required: true },
      { type: "select", key: "kind", label: "Type", options: ["Broker", "Prop firm"] },
      { type: "textarea", key: "note", label: "Description", required: true },
      { type: "url", key: "url", label: "Website or partner link", required: true },
      { type: "text", key: "offer", label: "Offer", placeholder: "e.g. 10% off your first challenge" },
      { type: "text", key: "code", label: "Discount code" },
      { type: "text", key: "badge", label: "Badge", placeholder: "e.g. Recommended" },
      { type: "image", key: "logo", label: "Logo", folder: "partners", aspect: "square" },
      { type: "color", key: "color", label: "Colour behind the initials", hint: "Used when there's no logo." },
    ],
  });
  return <ListManager config={config} source={source} />;
}

/* ---------- Home page items stored inside settings ---------- */
export function BooksScreen() {
  const source = useArraySource<Book>("bookStore", "books");
  const config = cfg<Book>({
    title: "Books",
    singular: "book",
    description: "eBooks in the Books section of the home page. Books without a checkout link show “Coming soon”.",
    newItem: () => ({ id: uid("book_"), badge: "", highlighted: false, tag: "Strategy eBook", title: "", author: "ETW Trades", description: "", thumbnailUrl: "", price: "", compareAtPrice: "", buttonLabel: "Buy the eBook", checkoutUrl: "" }),
    row: (b) => ({ title: b.title, subtitle: b.price, meta: b.checkoutUrl ? "" : "No checkout link", image: b.thumbnailUrl }),
    viewUrl: () => "/#books",
    fields: [
      { type: "text", key: "title", label: "Title", required: true },
      { type: "textarea", key: "description", label: "Description", required: true },
      { type: "image", key: "thumbnailUrl", label: "Cover", folder: "books", aspect: "portrait", hint: "Without a cover, a typeset one is made from the title." },
      { type: "text", key: "price", label: "Price", placeholder: "$49", required: true },
      { type: "text", key: "compareAtPrice", label: "Old price", hint: "Shown crossed out. Leave empty if there's no discount." },
      { type: "url", key: "checkoutUrl", label: "Checkout link", hint: "Gumroad, Selar, Paystack or any payment page." },
      { type: "text", key: "buttonLabel", label: "Button text" },
      { type: "text", key: "tag", label: "Type", placeholder: "Strategy eBook" },
      { type: "text", key: "author", label: "Author" },
      { type: "text", key: "badge", label: "Badge", placeholder: "Bestseller" },
      { type: "toggle", key: "highlighted", label: "Highlight this book", hint: "Gives it the amber button and dark cover." },
    ],
  });
  return <ListManager config={config} source={source} />;
}

export function ProgramsScreen() {
  const source = useArraySource<Program>("mentorship", "programs");
  const config = cfg<Program>({
    title: "Mentorship programs",
    singular: "program",
    description: "Plans shown in the Mentorship section. The first one is highlighted.",
    newItem: () => ({ id: uid("p_"), badge: "", name: "", price: "", period: "", tagline: "", features: [], buttonLabel: "Apply", checkoutUrl: "" }),
    row: (p) => ({ title: p.name, subtitle: `${p.price}${p.period ? `, ${p.period}` : ""}` }),
    viewUrl: () => "/#mentorship",
    fields: [
      { type: "text", key: "name", label: "Program name", required: true },
      { type: "text", key: "price", label: "Price", required: true },
      { type: "text", key: "period", label: "Length", placeholder: "One-time, 8 weeks" },
      { type: "textarea", key: "tagline", label: "Description" },
      { type: "list", key: "features", label: "What's included", placeholder: "Add an item and press Enter" },
      { type: "text", key: "badge", label: "Badge", placeholder: "Most popular" },
      { type: "text", key: "buttonLabel", label: "Button text" },
      { type: "url", key: "checkoutUrl", label: "Payment link", hint: "Shown after someone sends an application. Leave empty to handle payment yourself." },
    ],
  });
  return <ListManager config={config} source={source} />;
}

export function LibraryScreen() {
  const source = useArraySource<LibraryItem>("eduLibrary", "items");
  const config = cfg<LibraryItem>({
    title: "PDF library",
    singular: "PDF",
    description: "Free downloads at the bottom of the Education page.",
    newItem: () => ({ id: uid("pdf_"), title: "", category: "", description: "", fileName: "", fileSize: 0, fileUrl: "", thumbnailUrl: "" }),
    row: (i) => ({ title: i.title, subtitle: i.category, meta: formatBytes(i.fileSize), image: i.thumbnailUrl }),
    viewUrl: () => "/education#library",
    fields: [
      { type: "text", key: "title", label: "Title", required: true },
      { type: "file", key: "fileUrl", label: "PDF file", folder: "edu-library", accept: "application/pdf", nameKey: "fileName", sizeKey: "fileSize", hint: "Up to 30 MB." },
      { type: "textarea", key: "description", label: "Description" },
      { type: "text", key: "category", label: "Category" },
      { type: "image", key: "thumbnailUrl", label: "Cover", folder: "library", aspect: "portrait" },
    ],
  });
  return <ListManager config={config} source={source} />;
}

export function FirmsScreen() {
  const source = useArraySource<Firm>("propFirmCards", "firms");
  const config = cfg<Firm>({
    title: "Promotion firms",
    singular: "firm",
    description: "Prop firms that have promotion cards on the Brokers page.",
    newItem: () => ({ id: "", name: "", logoUrl: "", note: "", ctaLabel: "", ctaUrl: "", promoCode: "" }),
    row: (f) => ({ title: f.name, meta: f.promoCode ? `Code ${f.promoCode}` : "", image: f.logoUrl }),
    prepare: (f) => ({ ...f, id: f.id || slugify(f.name) || uid("firm_") }),
    viewUrl: () => "/brokers#promotions",
    fields: [
      { type: "text", key: "name", label: "Firm name", required: true },
      { type: "textarea", key: "note", label: "Description" },
      { type: "text", key: "promoCode", label: "Default discount code" },
      { type: "url", key: "ctaUrl", label: "Partner link" },
      { type: "text", key: "ctaLabel", label: "Button text", placeholder: "Visit FundedNext" },
      { type: "image", key: "logoUrl", label: "Logo", folder: "prop-firms", aspect: "square" },
    ],
  });
  return <ListManager config={config} source={source} />;
}

export function CardsScreen() {
  const { data } = useSettings("propFirmCards");
  const source = useArraySource<PromoCard>("propFirmCards", "cards");
  const firmName = (id: string) => data.firms.find((f) => f.id === id)?.name ?? "No firm";
  const config = cfg<PromoCard>({
    title: "Promotion cards",
    singular: "card",
    description: "Marketing images visitors can preview, download and claim. Expired cards hide themselves.",
    emptyText: data.firms.length ? undefined : "Add a firm under Promotion firms first, then add its cards here.",
    newItem: () => ({ id: uid("card_"), firmId: data.firms[0]?.id ?? "", category: "", title: "", imageUrl: "", expiry: "", promoCode: "", linkUrl: "" }),
    row: (c) => ({ title: c.title || "Untitled card", subtitle: firmName(c.firmId), meta: c.category, image: c.imageUrl, status: c.expiry && new Date(c.expiry).getTime() < Date.now() - 86_400_000 ? "expired" : undefined }),
    viewUrl: () => "/brokers#promotions",
    fields: [
      { type: "image", key: "imageUrl", label: "Card image", folder: "prop-firm-cards", aspect: "square" },
      { type: "text", key: "title", label: "Title", required: true },
      { type: "select", key: "firmId", label: "Firm", options: data.firms.map((f) => ({ value: f.id, label: f.name })) },
      { type: "select", key: "category", label: "Category", options: [...new Set(data.cards.map((c) => c.category).filter(Boolean))], allowCustom: true },
      { type: "text", key: "promoCode", label: "Code", hint: "Leave empty to use the firm's default code." },
      { type: "url", key: "linkUrl", label: "Link", hint: "Leave empty to use the firm's partner link." },
      { type: "date", key: "expiry", label: "Ends on", hint: "The card disappears from the site the day after." },
    ],
  });
  return <ListManager config={config} source={source} />;
}

/* ---------- Settings screens ---------- */
const titleBody = (titleLabel = "Title"): Field[] => [
  { type: "text", key: "title", label: titleLabel },
  { type: "textarea", key: "body", label: "Text" },
];

const sectionNames: Record<string, string> = { routes: "Where to start", alphaQuant: "Alpha Quant EA", books: "Books", mentorship: "Mentorship", accountability: "Accountability Chamber", telegram: "Telegram banner", newsletter: "Newsletter sign-up" };

export function HeroScreen() {
  return (
    <SettingsForm settingsKey="homepage" title="Home page" viewUrl="/" description="The top of the home page, the “Where to start” links and which sections show, in order."
      fields={[
        { type: "group", label: "Top of the page", fields: [
          { type: "textarea", key: "hero", label: "Headline" },
          { type: "textarea", key: "heroSubtitle", label: "Intro" },
          { type: "text", key: "primaryCta.label", label: "Main button text" },
          { type: "text", key: "primaryCta.href", label: "Main button link", hint: "A page like /education, a section like /#mentorship, or a full web address." },
          { type: "text", key: "secondaryCta.label", label: "Second button text" },
          { type: "text", key: "secondaryCta.href", label: "Second button link" },
          { type: "image", key: "heroImage", label: "Picture on the right", hint: "Optional. Without one, the animated logo shows.", folder: "home" },
        ] },
        { type: "group", label: "Where to start", fields: [
          { type: "text", key: "routesTitle", label: "Heading" },
          { type: "repeater", key: "routes", label: "Links", itemLabel: "Link", titleKey: "title", newItem: () => ({ title: "", body: "", href: "" }),
            fields: [...titleBody(), { type: "text", key: "href", label: "Link" }] },
        ] },
        { type: "repeater", key: "sections", label: "Sections, in order", hint: "Turn a section off to hide it. Reorder with the arrows.", itemLabel: "Section", titleKey: "key", newItem: () => ({ key: "newsletter", enabled: true }),
          fields: [
            { type: "select", key: "key", label: "Section", options: Object.entries(sectionNames).map(([value, label]) => ({ value, label })) },
            { type: "toggle", key: "enabled", label: "Show on the home page" },
          ] },
      ]} />
  );
}

export function AlphaQuantScreen() {
  return (
    <SettingsForm settingsKey="alphaQuant" title="Alpha Quant EA" viewUrl="/#alpha-quant" description="Update the track record figures whenever you refresh them from the tracker."
      fields={[
        { type: "group", label: "Track record", hint: "Copy these from the live tracker.", fields: [
          { type: "text", key: "record.totalProfit", label: "Total profit" },
          { type: "text", key: "record.growth", label: "Growth" },
          { type: "text", key: "record.maxDrawdown", label: "Max drawdown" },
          { type: "text", key: "record.balance", label: "Balance" },
          { type: "date", key: "record.asOf", label: "Figures as of" },
          { type: "date", key: "record.trackedSince", label: "Tracked since" },
          { type: "text", key: "record.account", label: "Account details" },
          { type: "url", key: "record.trackerUrl", label: "Live tracker link" },
          { type: "textarea", key: "record.note", label: "Note under the figures" },
        ] },
        { type: "group", label: "Introduction", fields: [
          { type: "text", key: "title", label: "Heading" },
          { type: "textarea", key: "intro", label: "Intro" },
          { type: "text", key: "platform", label: "Platform" },
          { type: "text", key: "symbol", label: "Symbol" },
          { type: "repeater", key: "pains", label: "Who it's for", itemLabel: "Point", titleKey: "title", newItem: () => ({ title: "", body: "" }), fields: titleBody() },
        ] },
        { type: "group", label: "How it trades", fields: [
          { type: "text", key: "howTitle", label: "Heading" },
          { type: "repeater", key: "features", label: "Features", itemLabel: "Feature", titleKey: "title", newItem: () => ({ title: "", body: "" }), fields: titleBody() },
        ] },
        { type: "group", label: "Risk", fields: [
          { type: "number", key: "riskPerTrade", label: "Risk per trade", suffix: "%", min: 0, max: 100 },
          { type: "number", key: "minCapital", label: "Minimum capital", suffix: "USD", min: 0 },
          { type: "text", key: "finePrintTitle", label: "Fine print heading" },
          { type: "text", key: "finePrintSubtitle", label: "Fine print intro" },
          { type: "repeater", key: "finePrint", label: "Fine print", itemLabel: "Item", titleKey: "title", newItem: () => ({ tag: "", title: "", body: "" }), fields: [{ type: "text", key: "tag", label: "Label" }, ...titleBody()] },
        ] },
        { type: "group", label: "Request", fields: [
          { type: "text", key: "ctaTitle", label: "Heading" },
          { type: "text", key: "buttonLabel", label: "Button text" },
          { type: "text", key: "requestUrl", label: "Button link", hint: "A mailto: address, WhatsApp link or form." },
          { type: "repeater", key: "files", label: "What they receive", itemLabel: "File", titleKey: "name", newItem: () => ({ name: "", meta: "" }), fields: [{ type: "text", key: "name", label: "Name" }, { type: "text", key: "meta", label: "Type" }] },
          { type: "textarea", key: "disclaimer", label: "Disclaimer" },
        ] },
      ]} />
  );
}

export function MentorshipScreen() {
  return (
    <SettingsForm settingsKey="mentorship" title="Mentorship section" viewUrl="/#mentorship" description="Heading and application form. Edit the plans under Mentorship programs."
      fields={[
        { type: "text", key: "section.title", label: "Heading" },
        { type: "textarea", key: "section.subtitle", label: "Intro" },
        { type: "group", label: "Application form", fields: [
          { type: "text", key: "form.title", label: "Form title" },
          { type: "textarea", key: "form.subtitle", label: "Intro" },
          { type: "textarea", key: "form.confirmNote", label: "Note above the send button" },
          { type: "repeater", key: "form.questions", label: "Questions", itemLabel: "Question", titleKey: "label",
            newItem: () => ({ id: uid("q_"), label: "", type: "text", options: [], required: false }),
            fields: [
              { type: "text", key: "label", label: "Question" },
              { type: "select", key: "type", label: "Answer type", options: ["text", "email", "tel", "textarea", "select", "checkbox"], hint: "text = short answer, textarea = long answer, select = pick one, checkbox = tick to agree." },
              { type: "list", key: "options", label: "Choices", hint: "Only for “select” questions." },
              { type: "toggle", key: "required", label: "Required" },
            ] },
          { type: "url", key: "form.webhookUrl", label: "Also send applications to", hint: "Optional. A Zapier, Make or Google Apps Script web address. Applications are always saved to Inbox › Applications." },
        ] },
      ]} />
  );
}

export function AccountabilityScreen() {
  return (
    <SettingsForm settingsKey="accountability" title="Accountability Chamber" viewUrl="/#accountability"
      fields={[
        { type: "text", key: "title", label: "Heading" },
        { type: "text", key: "tagline", label: "Tagline" },
        { type: "textarea", key: "body", label: "Description" },
        { type: "text", key: "partner", label: "Partner line" },
        { type: "image", key: "logo", label: "Partner logo", aspect: "square" },
        { type: "list", key: "includes", label: "What's included" },
        { type: "text", key: "stepsTitle", label: "Steps heading" },
        { type: "text", key: "stepsSubtitle", label: "Steps intro" },
        { type: "repeater", key: "steps", label: "Steps", itemLabel: "Step", titleKey: "title", newItem: () => ({ title: "", body: "" }), fields: titleBody() },
        { type: "text", key: "excludesTitle", label: "“Won't do” heading" },
        { type: "list", key: "excludes", label: "What it won't do" },
        { type: "textarea", key: "ctaNote", label: "Text by the button" },
        { type: "text", key: "buttonLabel", label: "Button text" },
        { type: "url", key: "whatsappUrl", label: "WhatsApp link" },
        { type: "text", key: "footnote", label: "Small print" },
      ]} />
  );
}

export function TelegramScreen() {
  return (
    <SettingsForm settingsKey="telegram" title="Telegram banner" viewUrl="/#telegram" description="Leave the link empty to hide the banner."
      fields={[{ type: "text", key: "title", label: "Heading" }, { type: "textarea", key: "subtitle", label: "Text" }, { type: "url", key: "url", label: "Channel link" }, { type: "text", key: "handle", label: "Handle" }, { type: "text", key: "buttonLabel", label: "Button text" }]} />
  );
}

export function NewsletterScreen() {
  return (
    <SettingsForm settingsKey="newsletter" title="Newsletter sign-up" viewUrl="/#newsletter"
      fields={[{ type: "text", key: "title", label: "Heading" }, { type: "textarea", key: "subtitle", label: "Text" }, { type: "text", key: "note", label: "Small print" }, { type: "text", key: "successMessage", label: "Message after signing up" }]} />
  );
}

export function SiteScreen() {
  return (
    <SettingsForm settingsKey="site" title="Navigation & footer" viewUrl="/"
      fields={[
        { type: "text", key: "name", label: "Site name" },
        { type: "textarea", key: "description", label: "Description", hint: "Used by search engines and when links are shared." },
        { type: "repeater", key: "nav", label: "Menu links", itemLabel: "Link", titleKey: "label", newItem: () => ({ label: "", href: "" }),
          fields: [{ type: "text", key: "label", label: "Text" }, { type: "text", key: "href", label: "Link", hint: "/education, /#mentorship or a full web address." }] },
        { type: "textarea", key: "footerNote", label: "Footer line" },
        { type: "email", key: "contactEmail", label: "Contact email" },
        { type: "textarea", key: "riskWarning", label: "Risk warning", hint: "Shown at the bottom of every page." },
      ]} />
  );
}

export function SocialsScreen() {
  return (
    <SettingsForm settingsKey="socials" title="Social links" description="Icons in the footer. Leave a link empty to hide its icon."
      fields={(["x", "youtube", "instagram", "tiktok", "telegram", "discord", "whatsapp"] as const).map((k) => ({ type: "url" as const, key: k, label: { x: "X (Twitter)", youtube: "YouTube", instagram: "Instagram", tiktok: "TikTok", telegram: "Telegram", discord: "Discord", whatsapp: "WhatsApp" }[k] }))} />
  );
}

const heading: Field[] = [{ type: "text", key: "title", label: "Heading" }, { type: "textarea", key: "subtitle", label: "Intro" }];
const sectionHeading: Field[] = [{ type: "text", key: "section.title", label: "Heading" }, { type: "textarea", key: "section.subtitle", label: "Intro" }];
const categories: Field = { type: "list", key: "categories", label: "Categories", hint: "Used for the filters and offered when you write." };

export const EducationPageScreen = () => <SettingsForm settingsKey="educationPage" title="Education page" viewUrl="/education" fields={[...heading, categories]} />;
export const BlogPageScreen = () => <SettingsForm settingsKey="blogPage" title="Blog page" viewUrl="/blog" fields={[...heading, categories]} />;
export const BrokersPageScreen = () => <SettingsForm settingsKey="brokersPage" title="Brokers page" viewUrl="/brokers" fields={heading} />;
export const BooksHeadingScreen = () => <SettingsForm settingsKey="bookStore" title="Books section heading" viewUrl="/#books" fields={sectionHeading} />;
export const LibraryHeadingScreen = () => <SettingsForm settingsKey="eduLibrary" title="PDF library heading" viewUrl="/education#library" fields={sectionHeading} />;
export const PromotionsSectionScreen = () => (
  <SettingsForm settingsKey="propFirmCards" title="Promotions section" viewUrl="/brokers#promotions"
    fields={[{ type: "toggle", key: "section.enabled", label: "Show promotions on the Brokers page" }, ...sectionHeading, { type: "textarea", key: "section.disclaimer", label: "Disclosure" }]} />
);

export function LegalScreen() {
  return (
    <SettingsForm settingsKey="legal" title="Legal pages" viewUrl="/legal"
      fields={[
        { type: "text", key: "title", label: "Legal center heading" },
        { type: "textarea", key: "subtitle", label: "Intro" },
        { type: "repeater", key: "pages", label: "Policies", itemLabel: "Policy", titleKey: "title", newItem: () => ({ slug: uid("policy-"), title: "", summary: "", updated: "", content: "" }),
          fields: [
            { type: "text", key: "title", label: "Title" },
            { type: "text", key: "slug", label: "Web address", hint: "The page lives at /legal/ followed by this. Use lowercase words joined by dashes." },
            { type: "textarea", key: "summary", label: "Summary" },
            { type: "text", key: "updated", label: "Effective date", placeholder: "November 3, 2026" },
            { type: "richtext", key: "content", label: "Text" },
          ] },
        { type: "repeater", key: "faq", label: "Quick answers", itemLabel: "Question", titleKey: "question", newItem: () => ({ question: "", answer: "" }),
          fields: [{ type: "text", key: "question", label: "Question" }, { type: "textarea", key: "answer", label: "Answer" }] },
      ]} />
  );
}
