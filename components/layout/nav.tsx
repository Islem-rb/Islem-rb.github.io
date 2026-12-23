"use client";

import { useTheme } from "next-themes";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { Logo } from "@/components/layout/logo";
import { getDictionary, localePath, stripLocale, type Lang } from "@/lib/i18n";

export function Nav({ lang }: { lang: Lang }): ReactNode {
  const t = getDictionary(lang).nav;
  const path = stripLocale(usePathname()).replace(/(.)\/$/, "$1");
  const { resolvedTheme, setTheme } = useTheme();
  const other: Lang = lang === "en" ? "fr" : "en";

  return (
    <header className="bar">
      <nav className="wrap" aria-label={t.label}>
        <Link className="name" href={localePath(lang, "/")}>
          <Logo />
          Islem Rebhi
        </Link>
        {(["projects", "about"] as const).map((page) => (
          <Link key={page} href={localePath(lang, `/${page}`)} aria-current={path.startsWith(`/${page}`) ? "page" : undefined}>
            {t[page]}
          </Link>
        ))}
        <a href="#contact">{t.contact}</a>
        <Link href={localePath(other, path)} hrefLang={other} aria-label={`${t.otherLangShort}, ${t.otherLang}`}>
          {t.otherLangShort}
        </Link>
        {/* Both icons are in the page; CSS shows the one for the current theme. */}
        <button type="button" className="theme" onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>
          <svg className="day" viewBox="0 0 24 24" role="img" aria-label={t.toNight}>
            <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
          </svg>
          <svg className="night" viewBox="0 0 24 24" role="img" aria-label={t.toDay}>
            <circle cx="12" cy="12" r="4.2" />
            <path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" />
          </svg>
        </button>
      </nav>
    </header>
  );
}
