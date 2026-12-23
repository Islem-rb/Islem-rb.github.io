"use client";

import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";

import { canDraw } from "@/components/harbour/support";
import { useScene } from "@/components/harbour/use-scene";
import type { VoyageScene } from "@/components/harbour/voyage-scene";
import { getDictionary, type Lang } from "@/lib/i18n";

let able: boolean | undefined;
const live = () => (able ??= canDraw() && !matchMedia("(prefers-reduced-motion: reduce)").matches);
const never = () => () => undefined;

/** How code reaches production, in five stops. Scrolling moves the container. */
export function Voyage({ lang }: { lang: Lang }): ReactNode {
  const t = getDictionary(lang).voyage;
  const [stop, setStop] = useState(0);
  const moving = useSyncExternalStore(never, live, () => false);
  const { canvas, ready } = useScene<VoyageScene>((el) =>
    import("@/components/harbour/voyage-scene").then((m) => m.mountVoyage(el, setStop)),
  );

  // The section grows once it is live, so a link to a place below needs a second look.
  useEffect(() => {
    if (moving && location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
  }, [moving]);

  return (
    <section className="voyage" aria-labelledby="voyage" data-live={moving ? "" : undefined} data-ready={ready ? "" : undefined}>
      <div className="pin">
        <canvas ref={canvas} role="img" aria-label={t.scene} />
        <div className="wrap">
          <h2 id="voyage">{t.title}</h2>
          <img className="still" src="/harbour/voyage.webp" alt={t.scene} width={2000} height={560} loading="lazy" />
          <div className="card">
            <ol>
              {t.steps.map((s, i) => (
                <li key={s.title} data-on={i === stop ? "" : undefined}>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                  <p className="with">{s.tools}</p>
                </li>
              ))}
            </ol>
            <div className="ticks" aria-hidden="true">
              {t.steps.map((s, i) => (
                <i key={s.title} data-on={i <= stop ? "" : undefined} />
              ))}
            </div>
            <a className="skip-link" href="#experience">
              {t.skip}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
