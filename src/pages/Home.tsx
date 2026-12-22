import { useEffect } from "react";
import { PageShell, usePageMeta } from "@/components/layout";
import { scrollToHash } from "@/components/ui";
import { useSettings } from "@/content/hooks";
import type { HomeSectionKey } from "@/content/types";
import { Hero } from "@/sections/Hero";
import { Routes } from "@/sections/Routes";
import { Youtube } from "@/sections/Youtube";
import { Books } from "@/sections/Books";
import { Mentorship } from "@/sections/Mentorship";
import { Newsletter, Telegram } from "@/sections/Community";

const registry: Record<HomeSectionKey, () => JSX.Element | null> = {
  routes: Routes,
  youtube: Youtube,
  books: Books,
  mentorship: Mentorship,
  telegram: Telegram,
  newsletter: Newsletter,
};

export default function Home() {
  const { data: home, ready } = useSettings("homepage");
  usePageMeta();

  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (hash) scrollToHash(hash);
  }, []);

  return (
    <PageShell>
      <Hero />
      {ready && home.sections.filter((s) => s.enabled && registry[s.key]).map(({ key }) => {
        const Section = registry[key];
        return <Section key={key} />;
      })}
    </PageShell>
  );
}
