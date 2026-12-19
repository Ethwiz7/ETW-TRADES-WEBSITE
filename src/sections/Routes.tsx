import { BookOpen, ChevronRight, GraduationCap, Handshake, Megaphone, NotebookPen, Send, Users, type LucideIcon } from "lucide-react";
import { useSettings } from "@/content/hooks";
import { SmartLink } from "@/components/ui";

/** Icons the admin can pick for each "Where to start" card. */
export const routeIcons: Record<string, LucideIcon> = {
  education: GraduationCap,
  mentorship: Users,
  partners: Handshake,
  journal: NotebookPen,
  books: BookOpen,
  community: Send,
  offers: Megaphone,
};

export function Routes() {
  const { data: home, ready } = useSettings("homepage");
  if (!ready || !home.routes.length) return null;

  return (
    <section id="start" className="bg-white">
      <div className="shell py-20 md:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="section-title">{home.routesTitle}</h2>
          {home.routesSubtitle && <p className="mx-auto mt-4 max-w-xl text-lg text-muted">{home.routesSubtitle}</p>}
        </div>
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {home.routes.map((route) => {
            const Icon = routeIcons[route.icon ?? ""] ?? ChevronRight;
            return (
              <li key={route.title}>
                <SmartLink href={route.href}
                  className="group flex h-full flex-col rounded-[var(--radius-panel)] border border-line bg-white p-6 transition-[border-color,box-shadow] hover:border-navy/25 hover:shadow-[0_12px_32px_-18px_rgba(19,40,92,.35)]">
                  <span className="grid h-12 w-12 place-items-center rounded-xl bg-mist text-navy"><Icon size={22} strokeWidth={1.8} /></span>
                  <span className="mt-5 text-lg font-semibold text-navy">{route.title}</span>
                  <span className="mt-2 flex-1 text-[15px] leading-relaxed text-muted">{route.body}</span>
                  <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-navy">
                    {route.linkLabel || "Learn more"}
                    <ChevronRight size={16} className="transition-transform group-hover:translate-x-0.5" />
                  </span>
                </SmartLink>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
