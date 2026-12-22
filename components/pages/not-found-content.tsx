"use client";

import Link from "next/link";
import { useSyncExternalStore, type ReactNode } from "react";

import { getDictionary, langFromPath, localePath, type Lang } from "@/lib/i18n";

const noop = () => () => undefined;

/** One 404 file serves both languages, so the address decides which to show. */
export function NotFoundContent(): ReactNode {
  const lang = useSyncExternalStore<Lang>(noop, () => langFromPath(location.pathname), () => "en");
  const t = getDictionary(lang).notFound;
  return (
    <main id="main-content" className="head sea lost" lang={lang}>
      <div className="wrap">
        <h1>{t.title}</h1>
        <p className="lead">{t.body}</p>
        <div className="actions">
          <Link className="btn" href={localePath(lang, "/")}>
            {t.home}
          </Link>
          <Link className="btn quiet" href={localePath(lang, "/projects")}>
            {t.projects}
          </Link>
        </div>
      </div>
    </main>
  );
}
