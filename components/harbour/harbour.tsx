"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";

import type { HomeScene } from "@/components/harbour/home-scene";
import { useScene } from "@/components/harbour/use-scene";
import { getDictionary, localePath, type Lang } from "@/lib/i18n";

export type Crate = {
  slug: string;
  label: string;
  name: string;
  headline: string;
  live?: string | undefined;
  figure?: { value: string; label: string } | undefined;
};

export function Harbour({ lang, crates }: { lang: Lang; crates: Crate[] }): ReactNode {
  const dict = getDictionary(lang);
  const t = dict.harbour;
  const [picked, setPicked] = useState<string | null>(null);
  const toggle = (slug: string) => setPicked((now) => (now === slug ? null : slug));
  const { canvas, scene, ready } = useScene<HomeScene>((el) =>
    import("@/components/harbour/home-scene").then((m) => m.mountHome(el, toggle)),
  );
  const crate = crates.find((c) => c.slug === picked);

  useEffect(() => {
    if (ready) scene.current?.select(picked);
  }, [ready, picked, scene]);

  return (
    <section className="harbour sea" data-picked={crate ? "" : undefined}>
      <div className="wrap">
        <div className="hello">
          <h1>{t.title}</h1>
          <div className="intro">
            <p>{t.who}</p>
            <p>{t.how}</p>
          </div>
        </div>

        <div className="detail" aria-live="polite">
          {crate ? (
            <>
              <h2>{crate.name}</h2>
              <p>{crate.headline}</p>
              {crate.figure ? (
                <p className="figure">
                  <strong>{crate.figure.value}</strong> {crate.figure.label}
                </p>
              ) : null}
              <div className="actions">
                <Link className="btn" href={localePath(lang, `/projects/${crate.slug}`)}>
                  {t.read}
                </Link>
                {crate.live ? (
                  <a className="btn quiet" href={crate.live} target="_blank" rel="noopener noreferrer">
                    {dict.projects.liveDemo}
                  </a>
                ) : null}
                <button type="button" className="btn quiet" onClick={() => setPicked(null)}>
                  {t.back}
                </button>
              </div>
            </>
          ) : null}
        </div>

        <div className="stage home" data-ready={ready ? "" : undefined}>
          <canvas ref={canvas} role="img" aria-label={t.scene} />
        </div>

        <ul className="manifest" aria-label={t.list}>
          {crates.map((c) => (
            <li key={c.slug}>
              <button type="button" aria-pressed={c.slug === picked} onClick={() => toggle(c.slug)}>
                {c.label}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
