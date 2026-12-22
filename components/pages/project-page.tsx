import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { CanaryLab } from "@/components/harbour/canary-lab";
import { ArchitectureDiagram } from "@/components/projects/architecture-diagram";
import { DemoMedia } from "@/components/projects/demo";
import { cargoOf } from "@/lib/cargo";
import { getArchitecture, getLessons } from "@/lib/case-studies";
import { getProjects, PROJECTS } from "@/lib/content";
import { getDictionary, localePath, type Lang } from "@/lib/i18n";
import { createMetadata } from "@/lib/metadata";

export function projectStaticParams(): { slug: string }[] {
  return PROJECTS.map((p) => ({ slug: p.slug }));
}

export function projectMetadata(lang: Lang, slug: string): Metadata {
  const project = getProjects(lang).find((p) => p.slug === slug);
  if (!project) return {};
  return createMetadata({ lang, title: project.name, description: project.headline, path: `/projects/${project.slug}` });
}

export function ProjectPage({ lang, slug }: { lang: Lang; slug: string }): ReactNode {
  const projects = getProjects(lang);
  const t = getDictionary(lang).projects;
  const index = projects.findIndex((p) => p.slug === slug);
  const project = projects[index];
  if (!project) notFound();

  const next = projects[(index + 1) % projects.length]!;
  const paint = cargoOf(slug);
  const nextPaint = cargoOf(next.slug);
  const architecture = getArchitecture(lang, slug);
  const lessons = getLessons(lang, slug);

  return (
    <main id="main-content">
      <section className="head" style={{ background: paint.color, color: paint.ink }}>
        <div className="wrap split">
          <div>
            <Link href={localePath(lang, "/projects")}>{t.back}</Link>
            <h1>{project.name}</h1>
            <p className="lead">{project.headline}</p>
            <p>{project.meta}</p>
            {project.repo || project.live ? (
              <div className="actions">
                {project.live ? (
                  <a className="btn" href={project.live} target="_blank" rel="noopener noreferrer">
                    {t.liveDemo}
                  </a>
                ) : null}
                {project.repo ? (
                  <a className="btn" href={project.repo} target="_blank" rel="noopener noreferrer">
                    {t.readSource}
                  </a>
                ) : null}
              </div>
            ) : null}
          </div>
          {project.figure ? (
            <p className="big">
              <strong>{project.figure.value}</strong>
              {project.figure.label}
            </p>
          ) : null}
        </div>
      </section>

      {slug === "gitops-eks-platform" ? <CanaryLab lang={lang} /> : null}

      <section>
        <div className="wrap">
          <p className="lead">{project.summary}</p>
          {project.demo ? (
            <>
              <h2 className="spaced">{t.demo}</h2>
              <DemoMedia demo={project.demo} name={project.name} lang={lang} />
            </>
          ) : null}
        </div>
      </section>

      {architecture ? (
        <section className="tint">
          <div className="wrap">
            <h2>{t.architecture}</h2>
            <ArchitectureDiagram architecture={architecture} label={t.architectureLabel(project.name)} feedbackLabel={t.feedback} />
          </div>
        </section>
      ) : null}

      <section>
        <div className="wrap">
          <ul className="rows built">
            {project.sections.map((s) => (
              <li key={s.title}>
                <h2>{s.title}</h2>
                <ul className="points">
                  {s.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </li>
            ))}
            <li>
              <h2>{t.stack}</h2>
              <p>{project.stack.join(", ")}</p>
            </li>
          </ul>
        </div>
      </section>

      {lessons ? (
        <section className="tint">
          <div className="wrap lessons">
            {[
              { title: t.learned, items: lessons.learned },
              { title: t.nextSteps, items: lessons.next },
            ].map((block) => (
              <div key={block.title}>
                <h2>{block.title}</h2>
                <ul className="points">
                  {block.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <Link className="next" href={localePath(lang, `/projects/${next.slug}`)} style={{ background: nextPaint.color, color: nextPaint.ink }}>
        <span className="wrap">
          {t.next}
          <strong>{next.name}</strong>
        </span>
      </Link>
    </main>
  );
}
