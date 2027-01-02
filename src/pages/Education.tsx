import { Fragment, useMemo, useRef, useState } from "react";
import { Link, useParams } from "wouter";
import { Clock3, Download, FileText, PlayCircle } from "lucide-react";
import { Breadcrumbs, PageHero, PageShell, usePageMeta } from "@/components/layout";
import { CodeTickets } from "@/components/codes";
import { BackToTop, ReadingProgress } from "@/components/reading";
import { img } from "@/lib/image";
import { EmptyState, Skeleton } from "@/components/ui";
import { useCollection, useSettings } from "@/content/hooks";
import { formatBytes } from "@/lib/upload";
import { splitCodes } from "@/lib/codes";
import { readingMinutes, safeHtml, youtubeEmbed } from "@/lib/format";
import type { Lesson } from "@/content/types";
import NotFound from "./NotFound";

export function Filters({ options, value, onChange, label }: { options: string[]; value: string; onChange: (v: string) => void; label: string }) {
  if (options.length < 2) return null;
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {["All", ...options].map((o) => (
        <button key={o} onClick={() => onChange(o)} aria-pressed={value === o}
          className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${value === o ? "bg-navy text-white" : "bg-white text-ink ring-1 ring-line hover:ring-navy"}`}>
          {o}
        </button>
      ))}
    </div>
  );
}

export default function Education() {
  const { data: page, ready } = useSettings("educationPage");
  const { items, isLoading } = useCollection("lessons", { publishedOnly: true });
  const [category, setCategory] = useState("All");
  usePageMeta(page.title, page.subtitle);

  const categories = useMemo(() => {
    const used = new Set(items.map((l) => l.category).filter(Boolean));
    return [...page.categories.filter((c) => used.has(c)), ...[...used].filter((c) => !page.categories.includes(c))];
  }, [items, page.categories]);
  const visible = category === "All" ? items : items.filter((l) => l.category === category);

  return (
    <PageShell>
      <PageHero ready={ready} title={page.title} subtitle={page.subtitle} crumbs={[{ label: "Education" }]} />
      <section className="shell py-12 md:py-16">
        <Filters label="Filter lessons by topic" options={categories} value={category} onChange={setCategory} />
        <div className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {isLoading && [0, 1, 2].map((i) => <Skeleton key={i} className="aspect-[16/10]" />)}
          {visible.map((lesson) => <LessonCard key={lesson.id} lesson={lesson} />)}
        </div>
        {!isLoading && !visible.length && <EmptyState title="No lessons here yet">New lessons are on the way. Check back soon, or join the newsletter to hear when they're up.</EmptyState>}
      </section>
      <Library />
    </PageShell>
  );
}

function LessonCard({ lesson }: { lesson: Lesson }) {
  const Icon = lesson.type === "Video" ? PlayCircle : FileText;
  return (
    <Link href={`/education/${lesson.id}`} className="group block">
      <div className="relative overflow-hidden rounded-[var(--radius-media)] bg-navy">
        {lesson.image ? (
          <img src={img(lesson.image, 640)} alt="" loading="lazy" decoding="async" width="640" height="400" className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
        ) : (
          <div className="grid aspect-[16/10] place-items-center p-6 text-center font-display text-2xl font-semibold text-white">{lesson.badge || lesson.title}</div>
        )}
      </div>
      <p className="mt-4 flex items-center gap-2 text-sm text-muted">
        <Icon size={16} className="text-navy" />{lesson.type}{lesson.category && <>, {lesson.category}</>}{lesson.minutes ? <>, {lesson.minutes} min</> : null}
      </p>
      <h2 className="mt-1.5 text-[1.4rem] font-semibold text-navy decoration-amber decoration-2 underline-offset-4 group-hover:underline">{lesson.title}</h2>
      <p className="mt-1.5 line-clamp-2 text-muted">{lesson.description}</p>
    </Link>
  );
}

function Library() {
  const { data, ready } = useSettings("eduLibrary");
  if (!ready || !data.items.length) return null;
  return (
    <section id="library" className="border-t border-line bg-white">
      <div className="shell py-16 md:py-20">
        <h2 className="section-title">{data.section.title}</h2>
        <p className="section-sub">{data.section.subtitle}</p>
        <ul className="mt-10 grid gap-4 md:grid-cols-2">
          {data.items.map((item) => (
            <li key={item.id} className="grid grid-cols-[88px_1fr] gap-5 rounded-[var(--radius-panel)] border border-line p-4">
              {item.thumbnailUrl ? <img src={img(item.thumbnailUrl, 200)} alt="" loading="lazy" className="aspect-[3/4] w-full rounded-lg object-cover" /> : <div className="grid aspect-[3/4] place-items-center rounded-lg bg-paper text-navy"><FileText size={30} /></div>}
              <div className="flex flex-col">
                {item.category && <p className="text-sm text-muted">{item.category}</p>}
                <h3 className="text-lg font-semibold text-navy">{item.title}</h3>
                <p className="mt-1 line-clamp-2 flex-1 text-[15px] text-muted">{item.description}</p>
                {item.fileUrl && (
                  <a href={item.fileUrl} target="_blank" rel="noopener noreferrer" download={item.fileName || true} className="mt-3 inline-flex items-center gap-2 self-start font-semibold text-navy hover:underline">
                    <Download size={17} />Download PDF{item.fileSize ? <span className="font-normal text-muted">{formatBytes(item.fileSize)}</span> : null}
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function LessonPage() {
  const { id } = useParams<{ id: string }>();
  const { items, isLoading } = useCollection("lessons", { publishedOnly: true });
  const lesson = items.find((l) => String(l.id) === id);
  const articleRef = useRef<HTMLElement>(null);
  usePageMeta(lesson?.title, lesson?.description);

  if (isLoading) return <PageShell><div className="shell py-20"><Skeleton className="h-[420px]" /></div></PageShell>;
  if (!lesson) return <NotFound />;

  const embed = youtubeEmbed(lesson.youtube);
  const minutes = lesson.minutes || (lesson.content ? readingMinutes(lesson.content) : 0);

  return (
    <PageShell>
      <ReadingProgress target={articleRef} />
      <article ref={articleRef} className="shell pt-6 pb-14">
        <div className="mx-auto max-w-[940px]">
        <Breadcrumbs items={[{ label: "Education", href: "/education" }, { label: lesson.title }]} />
        <header className="mt-8">
          <p className="flex flex-wrap items-center gap-2 text-muted">
            <span className="tag">{lesson.category}</span>
            {minutes > 0 && <span className="inline-flex items-center gap-1.5 text-sm"><Clock3 size={15} />{minutes} min {lesson.type === "Video" ? "watch" : "read"}</span>}
          </p>
          <h1 className="mt-4 font-display text-[clamp(2rem,4.4vw,3.2rem)] font-semibold text-navy">{lesson.title}</h1>
          {lesson.description && <p className="mt-4 text-lg text-muted">{lesson.description}</p>}
        </header>
        </div>
        {embed ? (
          <div className="mx-auto mt-10 aspect-video max-w-[940px] overflow-hidden rounded-[var(--radius-panel)] bg-navy-deep">
            <iframe src={embed} title={lesson.title} className="h-full w-full" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
          </div>
        ) : lesson.image ? (
          <img src={img(lesson.image, 1600)} alt="" fetchPriority="high" decoding="async" className="mx-auto mt-10 h-auto w-full max-w-[940px] rounded-[var(--radius-panel)] bg-mist" />
        ) : null}
        {lesson.content && splitCodes(lesson.content).map((part, i) => (
          <Fragment key={i}>
            {i > 0 && <CodeTickets />}
            <div className="prose-etw mx-auto mt-10 max-w-[940px]" dangerouslySetInnerHTML={{ __html: safeHtml(part) }} />
          </Fragment>
        ))}
        <div className="mx-auto mt-14 max-w-[940px] border-t border-line pt-8">
          <Link href="/education" className="btn-soft">Back to all lessons</Link>
        </div>
      </article>
      <BackToTop />
    </PageShell>
  );
}
