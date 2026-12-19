import { useSettings } from "@/content/hooks";
import { SectionHead, SectionPlaceholder } from "@/components/ui";
import { img } from "@/lib/image";
import { externalHref } from "@/lib/format";
import type { Book } from "@/content/types";

export function Books() {
  const { data, ready } = useSettings("bookStore");
  if (!ready) return <SectionPlaceholder />;
  if (!data.books.length) return null;

  return (
    <section id="books" className="bg-white">
      <div className="shell py-20 md:py-28">
        <SectionHead center title={data.section.title} subtitle={data.section.subtitle} />
        <div className="mt-14 flex flex-wrap justify-center gap-x-8 gap-y-14">
          {data.books.map((book) => (
            <div key={book.id} className="flex w-full max-w-[360px] sm:w-[calc(50%-1rem)] lg:w-[calc(33.333%-1.4rem)]">
              <BookItem book={book} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function BookItem({ book }: { book: Book }) {
  const href = externalHref(book.checkoutUrl);
  const canBuy = href && href !== "#";
  return (
    <article className="flex w-full flex-col">
      <div className="relative">
        {book.thumbnailUrl ? (
          <div className="grid aspect-[4/5] place-items-center rounded-[var(--radius-media)] bg-white p-6 ring-1 ring-line">
            <img src={img(book.thumbnailUrl, 720)} alt={`Cover of ${book.title}`} loading="lazy" decoding="async" className="max-h-full max-w-full rounded-md object-contain shadow-[0_16px_32px_-16px_rgba(10,24,56,.45)]" />
          </div>
        ) : (
          <TypeCover book={book} />
        )}
        {book.badge && <span className="absolute top-3 right-3 rounded-full bg-amber px-3 py-1 text-[13px] font-semibold text-navy-deep">{book.badge}</span>}
      </div>
      <p className="mt-5 text-sm text-muted">{book.tag}{book.author && <>, by {book.author}</>}</p>
      <h3 className="mt-1 text-2xl font-semibold text-navy">{book.title}</h3>
      <p className="mt-2 flex-1 text-muted">{book.description}</p>
      <div className="mt-5 flex items-center justify-between gap-4">
        <p className="num">
          <span className="font-display text-2xl font-semibold text-ink">{book.price}</span>
          {book.compareAtPrice && <s className="ml-2 text-muted">{book.compareAtPrice}</s>}
        </p>
        {canBuy ? (
          <a href={href} target="_blank" rel="noopener noreferrer" className="btn-navy">{book.buttonLabel || "Buy now"}</a>
        ) : (
          <span className="text-sm font-medium text-muted">Coming soon</span>
        )}
      </div>
    </article>
  );
}

/** A typeset cover for books that don't have artwork yet. */
function TypeCover({ book }: { book: Book }) {
  return (
    <div className={`flex aspect-[4/5] flex-col justify-between rounded-[var(--radius-media)] p-7 shadow-[0_18px_40px_-24px_rgba(10,24,56,.35)] ${book.highlighted ? "bg-navy text-white" : "bg-paper text-navy ring-1 ring-line"}`}>
      <img src={book.highlighted ? "/brand/logo-mark-white.png" : "/brand/logo-mark.png"} alt="" className={`h-11 w-11 ${book.highlighted ? "" : "rounded-full"}`} />
      <div>
        <p className="font-display text-[1.9rem] font-semibold leading-[1.05]">{book.title}</p>
        <p className={`mt-4 text-sm ${book.highlighted ? "text-white/60" : "text-muted"}`}>{book.author}</p>
      </div>
    </div>
  );
}
