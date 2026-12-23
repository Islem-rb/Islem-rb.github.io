import type { ReactNode } from "react";

import { Harbour } from "@/components/harbour/harbour";
import { Voyage } from "@/components/harbour/voyage";
import { Experience, Tools } from "@/components/pages/shared";
import { CARGO } from "@/lib/cargo";
import { getProjects } from "@/lib/content";
import type { Lang } from "@/lib/i18n";

export function HomePage({ lang }: { lang: Lang }): ReactNode {
  const projects = getProjects(lang);
  const crates = CARGO.flatMap(({ slug, label }) => {
    const p = projects.find((x) => x.slug === slug);
    return p ? [{ slug, label, name: p.name, headline: p.headline, live: p.live, figure: p.figure }] : [];
  });
  return (
    <main id="main-content">
      <Harbour lang={lang} crates={crates} />
      <Voyage lang={lang} />
      <Experience lang={lang} brief />
      <Tools lang={lang} />
    </main>
  );
}
