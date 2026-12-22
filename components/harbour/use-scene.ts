"use client";

import { useTheme } from "next-themes";
import { useEffect, useRef, useState, type RefObject } from "react";

import { canDraw } from "./support";

type Scene = { setNight: (night: boolean) => void; dispose: () => void };

/**
 * Loads a 3D scene once the page is idle and its canvas is near the screen.
 * If that fails (no WebGL, slow machine), `ready` stays false and the still
 * picture behind the canvas remains.
 */
export function useScene<S extends Scene>(
  mount: (canvas: HTMLCanvasElement) => Promise<S>,
): { canvas: RefObject<HTMLCanvasElement | null>; scene: RefObject<S | null>; ready: boolean } {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<S | null>(null);
  const first = useRef(mount);
  const [ready, setReady] = useState(false);
  const night = useTheme().resolvedTheme === "dark";

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let gone = false;
    const start = () => {
      if (!canDraw()) return;
      first.current(el).then(
        (s) => {
          if (gone) return s.dispose();
          scene.current = s;
          setReady(true);
        },
        () => undefined,
      );
    };
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        near.disconnect();
        if ("requestIdleCallback" in window) requestIdleCallback(() => !gone && start(), { timeout: 1500 });
        else setTimeout(() => !gone && start(), 300);
      },
      { rootMargin: "300px" },
    );
    near.observe(el);
    return () => {
      gone = true;
      near.disconnect();
      scene.current?.dispose();
      scene.current = null;
      setReady(false);
    };
  }, []);

  useEffect(() => {
    if (ready) scene.current?.setNight(night);
  }, [ready, night]);

  return { canvas, scene, ready };
}
