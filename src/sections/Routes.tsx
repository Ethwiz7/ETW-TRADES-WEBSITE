import { ChevronRight } from "lucide-react";
import { useSettings } from "@/content/hooks";
import { SmartLink } from "@/components/ui";

export function Routes() {
  const { data: home } = useSettings("homepage");
  if (!home.routes.length) return null;

  return (
    <section id="start" className="bg-white">
      <div className="shell grid gap-10 py-20 md:grid-cols-[.7fr_1.3fr] md:py-28">
        <h2 className="section-title md:sticky md:top-28 md:self-start">{home.routesTitle}</h2>
        <ul className="border-t border-line">
          {home.routes.map((route) => (
            <li key={route.title} className="border-b border-line">
              <SmartLink href={route.href} className="group grid grid-cols-[1fr_auto] items-center gap-6 py-7">
                <span>
                  <span className="block font-display text-[1.75rem] font-semibold text-navy decoration-amber decoration-[3px] underline-offset-[6px] group-hover:underline">{route.title}</span>
                  <span className="mt-1.5 block max-w-[52ch] text-muted">{route.body}</span>
                </span>
                <ChevronRight className="text-navy/40 transition-transform group-hover:translate-x-1 group-hover:text-navy" size={26} />
              </SmartLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
