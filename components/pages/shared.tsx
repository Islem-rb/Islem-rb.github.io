import Link from "next/link";
import type { ReactNode } from "react";

import { cargoOf } from "@/lib/cargo";
import { getExperience, getSkillGroups } from "@/lib/content";
import { getDictionary, localePath, type Lang } from "@/lib/i18n";

/** Internships, newest first. The home page shows only the first point of each. */
export function Experience({ lang, brief = false }: { lang: Lang; brief?: boolean }): ReactNode {
  const t = getDictionary(lang).about;
  return (
    <section className="jobs" aria-labelledby="experience">
      <div className="wrap">
        <h2 id="experience">{t.experience}</h2>
        <ul className="rows">
          {getExperience(lang).map((job) => (
            <li key={job.company}>
              <h3>{job.company}</h3>
              <p>
                {job.role}
                <br />
                {job.period}, {job.location}
              </p>
              <div>
                {brief ? (
                  <p>{job.points[0]}</p>
                ) : (
                  <ul className="points">
                    {job.points.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                )}
                <Link href={localePath(lang, `/projects/${job.project}`)}>{t.seeProject(cargoOf(job.project).label)}</Link>
              </div>
            </li>
          ))}
        </ul>
        {brief ? (
          <Link className="btn solid" href={localePath(lang, "/about")}>
            {t.more}
          </Link>
        ) : null}
      </div>
    </section>
  );
}

export function Tools({ lang }: { lang: Lang }): ReactNode {
  return (
    <section className="tools" aria-labelledby="tools">
      <div className="wrap">
        <h2 id="tools">{getDictionary(lang).about.tools}</h2>
        <dl>
          {getSkillGroups(lang).map((g) => (
            <div key={g.label}>
              <dt>{g.label}</dt>
              <dd>{g.items.replace(" · ", ", ")}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
