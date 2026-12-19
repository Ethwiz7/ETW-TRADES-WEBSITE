import { Link } from "wouter";
import { PageShell, usePageMeta } from "@/components/layout";

export default function NotFound() {
  usePageMeta("Page not found");
  return (
    <PageShell>
      <section className="shell grid min-h-[60vh] content-center py-20">
        <p className="num font-display text-[clamp(5rem,16vw,11rem)] font-semibold leading-none text-navy/10">404</p>
        <h1 className="mt-2 font-display text-4xl font-semibold text-navy">This page doesn't exist</h1>
        <p className="mt-3 max-w-md text-lg text-muted">The link may be old or mistyped. Start again from the home page or go straight to the lessons.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/" className="btn-navy">Go to the home page</Link>
          <Link href="/education" className="btn-line text-navy">Browse lessons</Link>
        </div>
      </section>
    </PageShell>
  );
}
