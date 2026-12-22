import type { ReactNode } from "react";

import { ArchitectureDiagram } from "@/components/projects/architecture-diagram";
import { getDictionary, type Lang } from "@/lib/i18n";

const SITE_REPO = "https://github.com/Islem-rb/Islem-rb.github.io";

/** The pipeline and checks every change to this site goes through. */
export function ShipsPage({ lang }: { lang: Lang }): ReactNode {
  const dict = getDictionary(lang);
  const t = dict.ships;
  return (
    <main id="main-content">
      <section className="head sea">
        <div className="wrap">
          <h1>{t.title}</h1>
          <p className="lead">{t.intro}</p>
          <div className="actions">
            <a className="btn" href={SITE_REPO} target="_blank" rel="noopener noreferrer">
              {t.source}
            </a>
          </div>
        </div>
      </section>
      <section className="tint">
        <div className="wrap">
          <ArchitectureDiagram
            architecture={{ lanes: t.lanes, feedback: t.feedback, note: t.note.replace(/\.$/, "") }}
            label={t.title}
            feedbackLabel={dict.projects.feedback}
          />
        </div>
      </section>
      <section className="tools">
        <div className="wrap">
          <h2>{t.factsTitle}</h2>
          <dl>
            {t.facts.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </main>
  );
}
