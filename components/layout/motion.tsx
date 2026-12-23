"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef } from "react";

import { stripLocale } from "@/lib/i18n";

/** Counts every whole number in the text up from zero, once. */
function countUp(el: HTMLElement): void {
  const text = el.textContent ?? "";
  el.style.minWidth = `${el.offsetWidth}px`;
  const start = performance.now();
  const tick = (now: number) => {
    const t = Math.min(1, (now - start) / 1100);
    const k = 1 - (1 - t) ** 3;
    el.textContent = t === 1 ? text : text.replace(/\d+/g, (n) => String(Math.round(Number(n) * k)));
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/**
 * One-time motion as things come into view. CSS animations run by themselves;
 * this only holds back the ones below the fold. Without JavaScript everything
 * is simply visible.
 */
export function Motion(): null {
  const path = stripLocale(usePathname());
  const before = useRef(path);

  useLayoutEffect(() => {
    // Coming back from a project: the grid is already open.
    const back = before.current !== path && /^\/projects\/./.test(before.current) && /^\/projects\/?$/.test(path);
    before.current = path;
    document.documentElement.toggleAttribute("data-back", back);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const seen = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue;
          seen.unobserve(target);
          target.classList.remove("wait");
          if (target instanceof HTMLElement && "count" in target.dataset && !back) countUp(target);
        }
      },
      { threshold: 0.25 },
    );
    for (const el of document.querySelectorAll("[data-reveal], [data-count]")) {
      if (el.getBoundingClientRect().top > innerHeight) el.classList.add("wait");
      seen.observe(el);
    }
    return () => seen.disconnect();
  }, [path]);

  return null;
}
