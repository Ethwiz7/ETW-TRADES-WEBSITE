import { useMemo, useRef, useState } from "react";
import { Link, useParams } from "wouter";
import type { ReactNode } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import { Breadcrumbs, PageHero, PageShell, usePageMeta } from "@/components/layout";
import { BackToTop, ReadingProgress } from "@/components/reading";
import { img } from "@/lib/image";
import { EmptyState, Skeleton } from "@/components/ui";
import { useCollection, useSettings } from "@/content/hooks";
import { externalHref, formatDate, readingMinutes, safeHtml } from "@/lib/format";
import { hostOf } from "@/lib/linkPreview";
import type { Post } from "@/content/types";
import { Newsletter } from "@/sections/Community";
import { Filters } from "./Education";
import NotFound from "./NotFound";

const postDate = (p: Post) => formatDate(p.publishedAt || p.date);
/** Linked articles you add open on their own site; your posts and market news open here. */
const opensElsewhere = (p: Post) => Boolean(p.externalUrl) && !p.auto;

function PostLink({ post, className, children }: { post: Post; className?: string; children: ReactNode }) {
  if (opensElsewhere(post)) {
    return <a href={externalHref(post.externalUrl)} target="_blank" rel="noopener noreferrer" className={className}>{children}</a>;
  }
  return <Link href={`/blog/${post.id}`} className={className}>{children}</Link>;
}

/** "Strategy, 12 Dec 2026" plus "on etwjournal.com" for linked posts. */
function PostMeta({ post }: { post: Post }) {
  const date = postDate(post);
  return (
    <>
      {post.category}{date && <>, {date}</>}
      {post.externalUrl && (post.auto
        ? <span className="ml-1.5 font-medium text-navy">from {post.source || hostOf(post.externalUrl)}</span>
        : <span className="ml-1.5 inline-flex items-center gap-0.5 font-medium text-navy">on {post.source || hostOf(post.externalUrl)}<ArrowUpRight size={14} /></span>)}
    </>
  );
}

/** A post's cover. Images from other sites can be missing or blocked, so a
    linked story without one shows its source's name instead. */
function Cover({ post, width, className, priority }: { post: Post; width: number; className: string; priority?: boolean }) {
  const [failed, setFailed] = useState(false);
  if (post.image && !failed) {
    return (
      <img src={img(post.image, width)} alt="" decoding="async" referrerPolicy="no-referrer" onError={() => setFailed(true)}
        {...(priority ? { fetchPriority: "high" as const } : { loading: "lazy" as const })} className={`${className} bg-mist object-cover`} />
    );
  }
  return (
    <div className={`${className} grid place-items-center bg-mist ring-1 ring-line`}>
      {post.externalUrl && <span className="px-6 text-center font-display text-xl font-semibold text-navy/70">{post.source || hostOf(post.externalUrl)}</span>}
    </div>
  );
}

/** Credits the source of a market news story and links to the original. */
function SourceNote({ post }: { post: Post }) {
  const source = post.source || hostOf(post.externalUrl!);
  return (
    <aside className="mx-auto mt-10 flex max-w-[940px] flex-col gap-4 rounded-[var(--radius-panel)] bg-mist p-6 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-muted">
        {post.content ? <>Official release from <strong className="text-navy">{source}</strong>, reproduced with credit.</> : <>This story is reported by <strong className="text-navy">{source}</strong>.</>}
      </p>
      <a href={externalHref(post.externalUrl!)} target="_blank" rel="noopener noreferrer" className="btn-navy shrink-0">
        {post.content ? "View the original" : `Read the full story on ${source}`}<ArrowUpRight size={18} />
      </a>
    </aside>
  );
}

const postMinutes = (p: Post) => p.minutes || (p.content ? readingMinutes(p.content) : 0);

export default function Blog() {
  const { data: page, ready } = useSettings("blogPage");
  const { items, isLoading } = useCollection("posts", { publishedOnly: true });
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  usePageMeta(page.title, page.subtitle);

  const categories = useMemo(() => {
    const used = new Set(items.map((p) => p.category).filter(Boolean));
    return [...page.categories.filter((c) => used.has(c)), ...[...used].filter((c) => !page.categories.includes(c))];
  }, [items, page.categories]);

  const q = query.trim().toLowerCase();
  const visible = items.filter((p) => (category === "All" || p.category === category) && (!q || `${p.title} ${p.excerpt}`.toLowerCase().includes(q)));
  // The feature spot goes to your newest own article, not the latest news headline.
  const lead = visible.find((p) => !p.auto) ?? visible[0];
  const rest = visible.filter((p) => p !== lead);
  const showLead = lead && category === "All" && !q;

  return (
    <PageShell>
      <PageHero ready={ready} title={page.title} subtitle={page.subtitle} crumbs={[{ label: "Blog" }]} />
      <section className="shell py-12 md:py-16">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <Filters label="Filter posts by category" options={categories} value={category} onChange={setCategory} />
          <label className="relative md:w-72">
            <span className="sr-only">Search posts</span>
            <Search size={17} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search posts" className="field pl-10" />
          </label>
        </div>

        {isLoading && <div className="mt-10 grid gap-6 md:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="aspect-[4/3]" />)}</div>}

        {showLead && (
          <PostLink post={lead} className="group mt-10 grid items-center gap-8 border-b border-line pb-12 md:grid-cols-[1.2fr_1fr]">
            <Cover post={lead} width={1000} priority className="aspect-[16/10] w-full rounded-[var(--radius-media)]" />
            <div>
              <p className="text-sm text-muted"><PostMeta post={lead} /></p>
              <h2 className="mt-2 font-display text-[clamp(1.9rem,3.4vw,2.8rem)] font-semibold text-navy decoration-amber decoration-[3px] underline-offset-[6px] group-hover:underline">{lead.title}</h2>
              <p className="mt-3 text-lg text-muted">{lead.excerpt}</p>
            </div>
          </PostLink>
        )}

        <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {(showLead ? rest : visible).map((post) => (
            <PostLink key={post.id} post={post} className="group block">
              <Cover post={post} width={640} className="aspect-[16/10] w-full rounded-[var(--radius-media)]" />
              <p className="mt-4 text-sm text-muted"><PostMeta post={post} /></p>
              <h3 className="mt-1 text-[1.35rem] font-semibold text-navy decoration-amber decoration-2 underline-offset-4 group-hover:underline">{post.title}</h3>
              {post.excerpt && <p className="mt-1.5 line-clamp-2 text-muted">{post.excerpt}</p>}
            </PostLink>
          ))}
        </div>
        {!isLoading && !visible.length && (
          <EmptyState title={q ? `Nothing matches "${query}"` : "No posts yet"}>{q ? "Try a different word or clear the search." : "The first posts are being written. Subscribe below to get them by email."}</EmptyState>
        )}
      </section>
      <Newsletter />
    </PageShell>
  );
}

export function PostPage() {
  const { id } = useParams<{ id: string }>();
  const { items, isLoading } = useCollection("posts", { publishedOnly: true });
  const post = items.find((p) => String(p.id) === id);
  const articleRef = useRef<HTMLElement>(null);
  usePageMeta(post?.title, post?.excerpt);

  if (isLoading) return <PageShell><div className="shell py-20"><Skeleton className="h-[420px]" /></div></PageShell>;
  if (!post) return <NotFound />;

  if (opensElsewhere(post)) {
    return (
      <PageShell>
        <section className="shell py-14">
          <div className="mx-auto max-w-[940px]">
            <Breadcrumbs items={[{ label: "Blog", href: "/blog" }, { label: post.title }]} />
            <p className="mt-8 text-muted"><PostMeta post={post} /></p>
            <h1 className="mt-3 font-display text-[clamp(2rem,4.4vw,3.2rem)] font-semibold text-navy">{post.title}</h1>
            <p className="mt-5 text-xl text-muted">{post.excerpt}</p>
            {post.image && <img src={img(post.image, 1600)} alt="" className="mt-10 h-auto w-full rounded-[var(--radius-panel)] bg-mist" />}
            <a href={externalHref(post.externalUrl)} target="_blank" rel="noopener noreferrer" className="btn-navy mt-10">Read it on {post.source || hostOf(post.externalUrl)}<ArrowUpRight size={18} /></a>
          </div>
        </section>
      </PageShell>
    );
  }

  const minutes = postMinutes(post);
  const index = items.indexOf(post);
  const more = items.filter((_, i) => i !== index).slice(0, 3);

  return (
    <PageShell>
      <ReadingProgress target={articleRef} />
      <article ref={articleRef}>
        <div className="shell pt-6 pb-14">
          <Breadcrumbs items={[{ label: "Blog", href: "/blog" }, { label: post.title }]} className="mx-auto max-w-[940px]" />
          <header className="mx-auto mt-8 max-w-[940px]">
            <p className="text-muted">{post.auto ? <PostMeta post={post} /> : <>{post.category}{postDate(post) && <>, {postDate(post)}</>}{minutes > 0 && <>, {minutes} min read</>}</>}</p>
            <h1 className="mt-3 font-display text-[clamp(2rem,4.4vw,3.2rem)] font-semibold text-navy">{post.title}</h1>
            <p className="mt-5 text-xl text-muted">{post.excerpt}</p>
          </header>
          {post.image && <img src={img(post.image, 1600)} alt="" fetchPriority="high" decoding="async" referrerPolicy="no-referrer" className="mx-auto mt-10 h-auto max-h-[560px] w-full max-w-[940px] rounded-[var(--radius-panel)] bg-mist object-cover" />}
          {(post.content || !post.auto) && <div className="prose-etw mx-auto mt-10 max-w-[940px]" dangerouslySetInnerHTML={{ __html: safeHtml(post.content || `<p>${post.excerpt}</p>`) }} />}
          {post.auto && post.externalUrl && <SourceNote post={post} />}
        </div>
      </article>
      {more.length > 0 && (
        <section className="border-t border-line bg-paper">
          <div className="shell py-14">
            <h2 className="font-display text-3xl font-semibold text-navy">Keep reading</h2>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {more.map((p) => (
                <PostLink key={p.id} post={p} className="group block rounded-[var(--radius-panel)] bg-white p-6 ring-1 ring-line hover:ring-navy">
                  <p className="text-sm text-muted"><PostMeta post={p} /></p>
                  <h3 className="mt-1 text-xl font-semibold text-navy group-hover:underline">{p.title}</h3>
                </PostLink>
              ))}
            </div>
          </div>
        </section>
      )}
      <BackToTop />
    </PageShell>
  );
}
