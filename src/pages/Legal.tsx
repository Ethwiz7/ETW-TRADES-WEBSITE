import { Link, useParams } from "wouter";
import { ArrowLeft } from "lucide-react";
import { PageHero, PageShell, usePageMeta } from "@/components/layout";
import { useSettings } from "@/content/hooks";
import { safeHtml } from "@/lib/format";
import NotFound from "./NotFound";

export default function LegalCenter() {
  const { data: legal } = useSettings("legal");
  const { data: site } = useSettings("site");
  usePageMeta(legal.title, legal.subtitle);

  return (
    <PageShell>
      <PageHero title={legal.title} subtitle={legal.subtitle} />
      <section className="shell grid gap-14 py-14 lg:grid-cols-[1fr_1fr]">
        <div>
          <h2 className="font-display text-3xl font-semibold text-navy">Policies</h2>
          <ul className="mt-6 border-t border-line">
            {legal.pages.map((p) => (
              <li key={p.slug} className="border-b border-line">
                <Link href={`/legal/${p.slug}`} className="group block py-6">
                  <span className="block text-xl font-semibold text-navy group-hover:underline">{p.title}</span>
                  <span className="mt-1 block text-muted">{p.summary}</span>
                  {p.updated && <span className="mt-2 block text-sm text-muted">Effective {p.updated}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        {legal.faq.length > 0 && (
          <div>
            <h2 className="font-display text-3xl font-semibold text-navy">Quick answers</h2>
            <div className="mt-6 border-t border-line">
              {legal.faq.map((f) => (
                <details key={f.question} className="group border-b border-line py-5">
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-lg font-semibold text-ink">
                    {f.question}
                    <span className="mt-1 text-2xl leading-none text-navy transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                  </summary>
                  <p className="mt-3 text-muted">{f.answer}</p>
                </details>
              ))}
            </div>
            {site.contactEmail && <p className="mt-8 text-muted">Still have a question? Email <a className="font-semibold text-navy underline" href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>.</p>}
          </div>
        )}
      </section>
    </PageShell>
  );
}

export function LegalPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: legal } = useSettings("legal");
  const page = legal.pages.find((p) => p.slug === slug);
  usePageMeta(page?.title, page?.summary);
  if (!page) return <NotFound />;

  return (
    <PageShell>
      <PageHero title={page.title} subtitle={page.updated ? `Effective ${page.updated}` : undefined}>
        <Link href="/legal" className="mt-6 inline-flex items-center gap-2 font-medium text-navy hover:underline"><ArrowLeft size={17} />{legal.title}</Link>
      </PageHero>
      <div className="shell py-14">
        <div className="prose-etw" dangerouslySetInnerHTML={{ __html: safeHtml(page.content) }} />
      </div>
    </PageShell>
  );
}
