import type { ReactNode } from "react";

import { ProjectGrid } from "@/components/projects/project-grid";
import { cargoOf } from "@/lib/cargo";
import { getProjects } from "@/lib/content";
import { getDictionary, type Lang } from "@/lib/i18n";

export function ProjectsPage({ lang }: { lang: Lang }): ReactNode {
  const t = getDictionary(lang).projects;
  const cards = getProjects(lang).map(({ slug, name, headline, meta, figure }) => ({
    slug,
    name,
    headline,
    meta,
    figure,
    kind: cargoOf(slug).kind,
  }));
  return (
    <main id="main-content">
      <section className="head sea">
        <div className="wrap">
          <h1>{t.pageTitle}</h1>
          <p className="lead">{t.pageIntro}</p>
        </div>
      </section>
      <section className="gallery">
        <div className="wrap">
          <ProjectGrid lang={lang} cards={cards} />
        </div>
      </section>
    </main>
  );
}
