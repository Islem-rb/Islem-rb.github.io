import Link from "next/link";
import type { ReactNode } from "react";

import { cargoOf } from "@/lib/cargo";
import { getProjects } from "@/lib/content";
import { getDictionary, localePath, type Lang } from "@/lib/i18n";

export function ProjectsPage({ lang }: { lang: Lang }): ReactNode {
  const t = getDictionary(lang).projects;
  return (
    <main id="main-content">
      <section className="head sea">
        <div className="wrap">
          <h1>{t.pageTitle}</h1>
          <p className="lead">{t.pageIntro}</p>
        </div>
      </section>
      <ul className="crates">
        {getProjects(lang).map((p) => {
          const c = cargoOf(p.slug);
          return (
            <li key={p.slug} style={{ background: c.color, color: c.ink }}>
              <Link className="wrap" href={localePath(lang, `/projects/${p.slug}`)}>
                <h2>{p.name}</h2>
                <p>{p.headline}</p>
                <p>{p.meta}</p>
              </Link>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
