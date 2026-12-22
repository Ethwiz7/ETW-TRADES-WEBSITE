import { useEffect, useMemo, useState } from "react";
import { ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { useContentMutations, useSettings } from "@/content/hooks";
import { JOURNAL_ID } from "@/content/types";
import { FieldList } from "./Fields";
import type { Book, Broker, Firm, LibraryItem, Lesson, Post, Program, PromoCard } from "@/content/types";
import { formatDate, readingMinutes, slugify } from "@/lib/format";
import { hostOf } from "@/lib/linkPreview";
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
    description: "Write articles here, or add a link to one published elsewhere, like ETW Journal. Drafts stay hidden until you publish them. To hide a market news story, switch it to draft rather than deleting it, so it isn't added again.",
    draftable: true,
    newItem: () => ({ id: Date.now(), title: "", excerpt: "", content: "", category: page.categories[0] ?? "", image: "", status: "draft" }),
    extraNew: [{ label: "Add a link", newItem: () => ({ id: Date.now(), title: "", excerpt: "", externalUrl: "", source: "", category: page.categories[0] ?? "", image: "", status: "draft" }) }],
    row: (p) => ({ title: p.title, subtitle: [p.category, p.auto ? `Added automatically from ${p.source}` : p.externalUrl ? `Link to ${p.source || hostOf(p.externalUrl)}` : ""].filter(Boolean).join(", "), meta: formatDate(p.publishedAt || p.date), image: p.image ?? "", status: p.status === "draft" ? "draft" : "published" }),
    viewUrl: (p) => (p.externalUrl && !p.auto ? p.externalUrl : `/blog/${p.id}`),
    prepare: (p, prev) => ({
      ...p,
      source: p.externalUrl ? p.source || hostOf(p.externalUrl) : p.source,
      minutes: p.externalUrl && !p.content ? p.minutes : readingMinutes(p.content),
      publishedAt: p.status === "draft" ? p.publishedAt : p.publishedAt || (prev?.status === "published" ? prev.publishedAt : undefined) || new Date().toISOString(),
    }),
    fields: (p) => p.auto ? [
      { type: "text", key: "title", label: "Title", required: true },
      { type: "textarea", key: "excerpt", label: "Summary" },
      { type: "richtext", key: "content", label: "Article", hint: "Filled in for official releases. You can add your own notes too." },
      { type: "image", key: "image", label: "Cover image", folder: "blog" },
      { type: "url", key: "externalUrl", label: "Original story", hint: "Readers find this in the credit at the end of the post." },
      { type: "text", key: "source", label: "Source" },
      { type: "select", key: "category", label: "Category", options: page.categories, allowCustom: true },
      { type: "date", key: "publishedAt", label: "Date" },
    ] : p.externalUrl !== undefined ? [
      { type: "linkImport", key: "externalUrl", label: "Link to the article", required: true, hint: "Paste the address, then Fetch details to fill in the title, summary and image. Readers open it on that site." },
      { type: "text", key: "title", label: "Title", required: true },
      { type: "textarea", key: "excerpt", label: "Summary", required: true },
      { type: "image", key: "image", label: "Cover image", folder: "blog" },
      { type: "text", key: "source", label: "Shown as", placeholder: "ETW Journal", hint: "Where the article lives. Shown on the card." },
      { type: "select", key: "category", label: "Category", options: page.categories, allowCustom: true },
      { type: "date", key: "publishedAt", label: "Date" },
    ] : [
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
    newItem: () => ({ id: Date.now(), name: "", kind: "Broker", note: "", url: "", offer: "", code: "", badge: "", image: "", color: "#13285c", order: source.items.length }),
    row: (b) => ({ title: b.name, subtitle: b.kind ?? "", meta: b.code ? `Code ${b.code}` : "", image: b.image ?? "" }),
    viewUrl: () => "/brokers",
    fields: [
      { type: "text", key: "name", label: "Name", required: true },
      { type: "select", key: "kind", label: "Type", options: ["Broker", "Prop firm"] },
      { type: "textarea", key: "note", label: "Description", required: true },
      { type: "url", key: "url", label: "Website or partner link", required: true },
      { type: "text", key: "offer", label: "Offer", placeholder: "e.g. 10% off your first challenge" },
      { type: "text", key: "code", label: "Discount code" },
      { type: "text", key: "badge", label: "Badge", placeholder: "e.g. Recommended" },
      { type: "image", key: "image", label: "Logo", folder: "partners", aspect: "square" },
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

const notJournal = (item: Obj) => item.id !== JOURNAL_ID && item.firmId !== JOURNAL_ID;
const onlyJournal = (item: Obj) => item.firmId === JOURNAL_ID;
const firmFields = (isJournal: boolean): Field[] => [
  ...(isJournal
    ? [
        { type: "text", key: "sectionTitle", label: "Section heading", placeholder: "ETW Journal" } as Field,
        { type: "textarea", key: "sectionSubtitle", label: "Section intro", placeholder: "Our own trading journal. Current offers and what's new." } as Field,
      ]
    : [{ type: "text", key: "name", label: "Firm name", required: true } as Field]),
  { type: "textarea", key: "note", label: "Description", hint: isJournal ? "Shown next to the logo, above the ad cards." : undefined },
  { type: "url", key: "ctaUrl", label: isJournal ? "Journal link" : "Partner link", hint: isJournal ? "Where the button and the ad cards send people, e.g. your sign-up page." : undefined },
  { type: "text", key: "ctaLabel", label: "Button text", placeholder: isJournal ? "Try ETW Journal" : "Visit FundedNext" },
  { type: "text", key: "promoCode", label: "Default discount code", hint: "Optional. Cards can also have their own code." },
  { type: "image", key: "logoUrl", label: "Logo", folder: "prop-firms", aspect: "square" },
];

export function FirmsScreen() {
  const source = useArraySource<Firm>("propFirmCards", "firms", { filter: notJournal });
  const config = cfg<Firm>({
    title: "Promotion firms",
    singular: "firm",
    description: "Prop firms that have promotion cards on the Brokers page. ETW Journal has its own section in the menu.",
    newItem: () => ({ id: "", name: "", logoUrl: "", note: "", ctaLabel: "", ctaUrl: "", promoCode: "" }),
    row: (f) => ({ title: f.name, meta: f.promoCode ? `Code ${f.promoCode}` : "", image: f.logoUrl }),
    prepare: (f) => ({ ...f, id: f.id || slugify(f.name) || uid("firm_") }),
    viewUrl: () => "/brokers#promotions",
    fields: firmFields(false),
  });
  return <ListManager config={config} source={source} />;
}

function CardsList({ journal }: { journal: boolean }) {
  const { data } = useSettings("propFirmCards");
  const source = useArraySource<PromoCard>("propFirmCards", "cards", { filter: journal ? onlyJournal : notJournal });
  const firms = data.firms.filter((f) => f.id !== JOURNAL_ID);
  const firmName = (id: string) => firms.find((f) => f.id === id)?.name ?? "No firm";
  const categories = [...new Set(data.cards.filter((c) => (c.firmId === JOURNAL_ID) === journal).map((c) => c.category).filter(Boolean))];
  const config = cfg<PromoCard>({
    title: journal ? "ETW Journal ad cards" : "Promotion cards",
    singular: "card",
    description: journal
      ? "Ad images for the ETW Journal section on the Partners page. Visitors can preview, download and click through. Expired cards hide themselves."
      : "Marketing images visitors can preview, download and claim. Expired cards hide themselves.",
    emptyText: journal || firms.length ? undefined : "Add a firm under Promotion firms first, then add its cards here.",
    newItem: () => ({ id: uid("card_"), firmId: journal ? JOURNAL_ID : firms[0]?.id ?? "", category: "", title: "", imageUrl: "", expiry: "", promoCode: "", linkUrl: "" }),
    row: (c) => ({ title: c.title || "Untitled card", subtitle: journal ? c.category : firmName(c.firmId), meta: journal ? "" : c.category, image: c.imageUrl, status: c.expiry && new Date(c.expiry).getTime() < Date.now() - 86_400_000 ? "expired" : undefined }),
    viewUrl: () => (journal ? "/brokers#journal" : "/brokers#promotions"),
    fields: [
      { type: "image", key: "imageUrl", label: "Card image", folder: journal ? "etw-journal" : "prop-firm-cards", aspect: "square" },
      { type: "text", key: "title", label: "Title", required: true },
      ...(journal ? [] : [{ type: "select", key: "firmId", label: "Firm", options: firms.map((f) => ({ value: f.id, label: f.name })) } as Field]),
      { type: "select", key: "category", label: "Category", options: categories, allowCustom: true, hint: "Optional. Visitors can filter cards by category." },
      { type: "url", key: "linkUrl", label: "Link", hint: journal ? "Leave empty to use the journal link." : "Leave empty to use the firm's partner link." },
      { type: "text", key: "promoCode", label: "Code", hint: "Leave empty to use the default code." },
      { type: "date", key: "expiry", label: "Ends on", hint: "Optional. The card disappears from the site the day after." },
    ],
  });
  return <ListManager config={config} source={source} />;
}

export const CardsScreen = () => <CardsList journal={false} />;
export const JournalCardsScreen = () => <CardsList journal />;

/** The ETW Journal entry: one record, edited as a form. */
export function JournalDetailsScreen() {
  const { data, isLoading } = useSettings("propFirmCards");
  const { saveSettings } = useContentMutations();
  const stored = data.firms.find((f) => f.id === JOURNAL_ID);
  const blank = useMemo<Firm>(() => ({ id: JOURNAL_ID, name: "ETW Journal", logoUrl: "/brand/logo-mark.png", note: "", ctaLabel: "Try ETW Journal", ctaUrl: "", promoCode: "" }), []);
  const [value, setValue] = useState<Firm>(stored ?? blank);
  const [busy, setBusy] = useState(false);
  const [synced, setSynced] = useState(false);
  useEffect(() => {
    if (!isLoading && !synced) {
      setValue(stored ?? blank);
      setSynced(true);
    }
  }, [isLoading, synced, stored, blank]);
  const dirty = JSON.stringify(value) !== JSON.stringify(stored ?? blank);

  async function save() {
    setBusy(true);
    try {
      const firms = stored ? data.firms.map((f) => (f.id === JOURNAL_ID ? value : f)) : [value, ...data.firms];
      await saveSettings("propFirmCards", { ...data, firms });
      toast.success("Saved. The site is updated.");
    } catch (error) {
      toast.error(`Couldn't save: ${(error as Error).message}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-3xl">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-[2.4rem] font-semibold text-navy">ETW Journal link & description</h1>
          <p className="mt-1 text-muted">ETW Journal has its own section on the Partners page. It appears once you add a link or an ad card.</p>
        </div>
        <a href="/brokers#journal" target="_blank" rel="noopener noreferrer" className="btn-line btn-sm shrink-0 text-navy">View on site<ExternalLink size={15} /></a>
      </div>
      <div className="mt-8">
        {isLoading ? <p className="text-muted">Loading…</p> : <FieldList fields={firmFields(true)} value={value as unknown as Obj} onChange={(v) => setValue(v as unknown as Firm)} />}
      </div>
      <div className="mt-8 flex gap-3">
        <button className="btn-navy" onClick={save} disabled={busy || !dirty}>{busy ? "Saving…" : "Save changes"}</button>
        {dirty && <button className="btn-ghost" onClick={() => setValue(stored ?? blank)} disabled={busy}>Discard</button>}
      </div>
    </div>
  );
}

/* ---------- Settings screens ---------- */
const titleBody = (titleLabel = "Title"): Field[] => [
  { type: "text", key: "title", label: titleLabel },
  { type: "textarea", key: "body", label: "Text" },
];

const sectionNames: Record<string, string> = { routes: "Where to start", youtube: "YouTube channel", books: "Books", mentorship: "Mentorship", telegram: "Telegram banner", newsletter: "Newsletter sign-up" };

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
          { type: "text", key: "routesSubtitle", label: "Intro" },
          { type: "repeater", key: "routes", label: "Cards", itemLabel: "Card", titleKey: "title", newItem: () => ({ title: "", body: "", href: "", icon: "education", linkLabel: "Learn more" }),
            fields: [
              ...titleBody(),
              { type: "text", key: "href", label: "Link", hint: "A page like /education, a section like /#mentorship, or a full web address." },
              { type: "text", key: "linkLabel", label: "Link text", placeholder: "Learn more" },
              { type: "select", key: "icon", label: "Icon", options: [
                { value: "education", label: "Graduation cap (education)" }, { value: "mentorship", label: "People (mentorship)" },
                { value: "partners", label: "Handshake (partners)" }, { value: "journal", label: "Notebook (journal)" },
                { value: "books", label: "Book (books)" }, { value: "community", label: "Paper plane (Telegram)" }, { value: "offers", label: "Megaphone (offers)" },
              ] },
            ] },
        ] },
        { type: "repeater", key: "sections", label: "Sections, in order", hint: "Turn a section off to hide it. Reorder with the arrows.", itemLabel: "Section", titleKey: "key", newItem: () => ({ key: "newsletter", enabled: true }),
          fields: [
            { type: "select", key: "key", label: "Section", options: Object.entries(sectionNames).map(([value, label]) => ({ value, label })) },
            { type: "toggle", key: "enabled", label: "Show on the home page" },
          ] },
      ]} />
  );
}

export function YoutubeScreen() {
  return (
    <SettingsForm settingsKey="youtube" title="YouTube channel" viewUrl="/#youtube" description="The YouTube section on the home page. The first video shows large; visitors play any of them without leaving the site."
      fields={[
        { type: "repeater", key: "videos", label: "Videos, in order", hint: "Four or five looks best. Reorder with the arrows.", itemLabel: "Video", titleKey: "title", newItem: () => ({ title: "", url: "", length: "" }),
          fields: [
            { type: "url", key: "url", label: "YouTube link", hint: "The picture loads from YouTube by itself.", placeholder: "https://youtu.be/…", required: true },
            { type: "text", key: "title", label: "Title", required: true },
            { type: "text", key: "length", label: "Length", placeholder: "8:41" },
          ] },
        { type: "group", label: "Heading", fields: [
          { type: "text", key: "title", label: "Heading" },
          { type: "textarea", key: "subtitle", label: "Intro" },
        ] },
        { type: "group", label: "Channel", fields: [
          { type: "text", key: "name", label: "Channel name" },
          { type: "text", key: "handle", label: "Handle", placeholder: "@ethwizG" },
          { type: "url", key: "url", label: "Channel link" },
          { type: "text", key: "buttonLabel", label: "Button text" },
          { type: "image", key: "avatar", label: "Channel photo", folder: "home", aspect: "square" },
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
        { type: "repeater", key: "nav", label: "Menu", hint: "Keep it to three or four items. Give an item sub-links to turn it into a small dropdown.", itemLabel: "Menu item", titleKey: "label", newItem: () => ({ label: "", href: "", children: [] }),
          fields: [
            { type: "text", key: "label", label: "Text" },
            { type: "text", key: "href", label: "Link", hint: "/education, /#mentorship or a full web address. Not used when the item has sub-links." },
            { type: "repeater", key: "children", label: "Sub-links (optional)", itemLabel: "Sub-link", titleKey: "label", newItem: () => ({ label: "", href: "", description: "" }),
              fields: [{ type: "text", key: "label", label: "Text" }, { type: "text", key: "href", label: "Link" }, { type: "text", key: "description", label: "Short description" }] },
          ] },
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

/* ---------- Market news ---------- */
function ago(iso: string) {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  return hours < 48 ? `${hours} hour${hours === 1 ? "" : "s"} ago` : formatDate(iso);
}

export function MarketNewsScreen() {
  const { data: page } = useSettings("blogPage");
  const { data: status } = useSettings("newsFeedStatus");
  const { data: feed } = useSettings("newsFeed");
  const stale = !status.lastRun || Date.now() - new Date(status.lastRun).getTime() > 3 * 3600_000;
  return (
    <div className="space-y-6">
      <div role="status" className={`rounded-[var(--radius-panel)] p-4 text-sm ring-1 ${stale ? "bg-amber/10 ring-amber/40" : "bg-mist ring-line"}`}>
        {status.lastRun ? (
          <p><strong className="text-navy">Last checked {ago(status.lastRun)}.</strong> {status.message}{stale && " It normally checks every 30 minutes, so the scheduled job may be paused. Open the Actions tab of the website repository on GitHub to see why."}</p>
        ) : (
          <p><strong className="text-navy">Not running yet.</strong> The news is fetched by a scheduled job on GitHub. It starts once the Firebase key is added to the repository, as the README explains.</p>
        )}
        {!feed.enabled && <p className="mt-1">Automatic news is switched off, so nothing new is added.</p>}
      </div>
      <SettingsForm
        settingsKey="newsFeed"
        title="Market news"
        description="Every 30 minutes, the most important trading news from these sources is added to the blog as a post, with the source's own image and summary and a credit linking to the original."
        viewUrl="/blog"
        fields={[
          { type: "toggle", key: "enabled", label: "Add market news automatically" },
          { type: "select", key: "category", label: "Blog category", options: page.categories, allowCustom: true, hint: "Stories are filed here, so readers can filter to them." },
          { type: "number", key: "dailyLimit", label: "Most stories per day", min: 1, max: 50, hint: "Counts everything added in any 24 hours, official releases included. Official releases like the Fed go first; other stories are spread through the day, picking the most important one each time." },
          { type: "number", key: "keepDays", label: "Keep stories for", min: 1, max: 60, suffix: "days", hint: "Older stories are removed from the blog by themselves." },
          { type: "list", chips: true, key: "keywords", label: "Important topics", placeholder: "e.g. CPI, or several separated by commas", hint: "A story is added when its headline mentions one of these. Stories that mention more of them come first." },
          { type: "list", chips: true, key: "skipWords", label: "Never add headlines containing", placeholder: "e.g. Price Forecast" },
          {
            type: "repeater", key: "feeds", label: "Sources", itemLabel: "source", titleKey: "name",
            hint: "Any news feed (RSS) address works.",
            newItem: () => ({ name: "", url: "", onlyKeywords: true, fullText: false, image: "" }),
            fields: [
              { type: "text", key: "name", label: "Shown as", required: true },
              { type: "url", key: "url", label: "Feed address", required: true },
              { type: "toggle", key: "onlyKeywords", label: "Only add headlines that mention an important topic", hint: "Turn off for sources where every item matters, like the Fed's monetary policy releases." },
              { type: "toggle", key: "fullText", label: "Copy the full text onto the blog", hint: "Only for official sources that allow reuse with credit, like the Fed, BLS and ECB. Other stories show their headline, image and summary, with a link to the full story." },
              { type: "image", key: "image", label: "Fallback image", folder: "news", hint: "Used when a story has no image of its own." },
            ],
          },
        ]}
      />
    </div>
  );
}
