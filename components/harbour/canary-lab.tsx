"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import type { CanaryScene } from "@/components/harbour/canary-scene";
import { useScene } from "@/components/harbour/use-scene";
import { check, measure, release, STABLE, type Canary } from "@/lib/canary";
import { getDictionary, type Lang } from "@/lib/i18n";

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** A canary release anyone can break, following the rules in lib/canary.ts. */
export function CanaryLab({ lang }: { lang: Lang }): ReactNode {
  const t = getDictionary(lang).lab;
  const [failure, setFailure] = useState(50);
  const [state, setState] = useState<Canary>(STABLE);
  const [message, setMessage] = useState(t.stable);
  const [busy, setBusy] = useState(false);
  const mounted = useRef(true);
  const { canvas, scene, ready } = useScene<CanaryScene>((el) =>
    import("@/components/harbour/canary-scene").then((m) => m.mountCanary(el)),
  );

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const load = async (weight: number) => {
    await (scene.current?.setWeight(weight) ?? wait(700));
  };

  const run = async () => {
    setBusy(true);
    let s = release();
    setState({ ...s, weight: 0 });
    if (state.weight > 0) await load(0);
    let weight = 0;
    while (mounted.current && s.phase === "running") {
      if (s.weight !== weight) {
        weight = s.weight;
        setMessage(t.loading(weight));
        await load(weight);
        setState(s);
        setMessage(t.watching(weight));
      }
      scene.current?.setFailing(failure / 100);
      await wait(1900);
      if (!mounted.current) return;
      s = check(s, measure(failure / 100));
      setState({ ...s, weight: s.phase === "running" ? weight : s.weight });
      if (s.failedChecks === 1) setMessage(t.warning);
    }
    if (s.phase === "aborted") await load(0);
    scene.current?.setFailing(0);
    if (!mounted.current) return;
    setMessage(s.phase === "aborted" ? t.aborted : t.promoted);
    setBusy(false);
  };

  const percent = (n: number) => new Intl.NumberFormat(lang, { style: "percent", maximumFractionDigits: 1 }).format(n);

  return (
    <section className="lab sea" aria-labelledby="lab-heading">
      <div className="wrap">
        <div className="controls">
          <h2 id="lab-heading">{t.title}</h2>
          <p>{t.intro}</p>
          <label htmlFor="failure">{t.failure(failure)}</label>
          <input
            id="failure"
            type="range"
            min={0}
            max={50}
            step={5}
            value={failure}
            disabled={busy}
            onChange={(e) => setFailure(Number(e.target.value))}
          />
          <button type="button" className="btn" disabled={busy} onClick={run}>
            {state.phase === "stable" ? t.release : t.again}
          </button>
        </div>

        <div className="stage canary" data-ready={ready ? "" : undefined}>
          <canvas ref={canvas} role="img" aria-label={t.scene} />
        </div>

        <div className="readout">
          <p className="status" role="status">
            {message}
          </p>
          <dl>
            <div>
              <dt>{t.traffic}</dt>
              <dd>{percent(state.weight / 100)}</dd>
            </div>
            <div>
              <dt>{t.errors}</dt>
              <dd data-bad={state.measured !== null && state.failedChecks > 0 ? "" : undefined}>
                {state.measured === null ? t.none : percent(state.measured)}
              </dd>
              <dd className="limit">{t.limit}</dd>
            </div>
          </dl>
        </div>
        <p className="note">{t.note}</p>
      </div>
    </section>
  );
}
