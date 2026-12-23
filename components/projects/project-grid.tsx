"use client";

import Link from "next/link";
import { startTransition, useState, ViewTransition, type ReactNode } from "react";

import { Cover } from "@/components/projects/cover";
import { KINDS, type Kind } from "@/lib/cargo";
import { getDictionary, localePath, type Lang } from "@/lib/i18n";

export type Card = {
  slug: string;
  kind: Kind;
  name: string;
  headline: string;
  meta: string;
  figure?: { value: string; label: string } | undefined;
};

/** The first project large, the rest in a grid, with a filter by kind. */
export function ProjectGrid({ lang, cards }: { lang: Lang; cards: Card[] }): ReactNode {
  const t = getDictionary(lang).projects;
  const [filter, setFilter] = useState<Kind | "all">("all");
  const [touched, setTouched] = useState(false);
  const shown = cards.filter((c) => filter === "all" || c.kind === filter);

  return (
    <>
      <div className="chips" role="group" aria-label={t.filter}>
        {(["all", ...KINDS] as const).map((k) => (
          <button
            key={k}
            type="button"
            aria-pressed={k === filter}
            onClick={() =>
              startTransition(() => {
                setTouched(true);
                setFilter(k);
              })
            }
          >
            {t.kinds[k]} ({k === "all" ? cards.length : cards.filter((c) => c.kind === k).length})
          </button>
        ))}
      </div>
      <ul className={touched ? "grid quick" : "grid"} data-filter={filter}>
        {shown.map((c, i) => {
          const lead = filter === "all" && i === 0;
          return (
            <ViewTransition key={c.slug} enter="fade" exit="fade" update="move" default="none">
              <li className={lead ? "lead-card" : undefined}>
                <Link href={localePath(lang, `/projects/${c.slug}`)}>
                  <Cover slug={c.slug} doors />
                  <div className="words">
                    <h2>
                      <span>{c.name}</span>
                    </h2>
                    <p>{c.headline}</p>
                    {lead && c.figure ? (
                      <p className="big">
                        <strong data-count>{c.figure.value}</strong>
                        {c.figure.label}
                      </p>
                    ) : (
                      <p className="meta">{c.meta}</p>
                    )}
                  </div>
                </Link>
              </li>
            </ViewTransition>
          );
        })}
      </ul>
    </>
  );
}
