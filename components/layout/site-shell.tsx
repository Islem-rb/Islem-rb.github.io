import type { Viewport } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";
import type { ReactNode } from "react";

import "@/app/globals.css";
import { Analytics } from "@/components/layout/analytics";
import { Contact } from "@/components/layout/contact";
import { Motion } from "@/components/layout/motion";
import { Nav } from "@/components/layout/nav";
import { Providers } from "@/components/layout/providers";
import { getDictionary, type Lang } from "@/lib/i18n";

const text = Barlow({ variable: "--font-text", subsets: ["latin"], weight: ["400", "500", "600"], display: "swap" });
// The lettering painted on containers and used for headings.
const condensed = Barlow_Condensed({ variable: "--font-condensed", subsets: ["latin"], weight: ["600", "700"], display: "swap" });

/** Font CSS variables, shared with app/global-not-found.tsx. */
export const fontVariables = `${text.variable} ${condensed.variable}`;

export const siteViewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#12677c" },
    { media: "(prefers-color-scheme: dark)", color: "#07242e" },
  ],
  width: "device-width",
  initialScale: 1,
};

/** The <html> document shared by the English and French root layouts. */
export function SiteShell({ lang, children }: Readonly<{ lang: Lang; children: ReactNode }>): ReactNode {
  return (
    <html lang={lang} suppressHydrationWarning>
      <body className={fontVariables}>
        <Providers>
          <a className="skip" href="#main-content">
            {getDictionary(lang).skip}
          </a>
          <Nav lang={lang} />
          {children}
          <Motion />
          <Contact lang={lang} />
        </Providers>
        <Analytics />
      </body>
    </html>
  );
}
