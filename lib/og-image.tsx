import { readFileSync } from "node:fs";
import { join } from "node:path";

import { ImageResponse } from "next/og";

import { profile } from "./content";
import { getDictionary, type Lang } from "./i18n";

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

export function ogAlt(lang: Lang): string {
  return `${profile.name}, ${getDictionary(lang).meta.ogTagline}`;
}

const asset = (name: string): Buffer => readFileSync(join(process.cwd(), "lib/og", name));

/** The link preview: the home page's harbour, headline and name. */
export function renderOgImage(lang: Lang): ImageResponse {
  const t = getDictionary(lang);
  const harbour = `data:image/png;base64,${asset("harbour.png").toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#12677c", color: "#fff", fontFamily: "Barlow", padding: "56px 64px" }}>
        <img src={harbour} width={840} height={600} alt="" style={{ position: "absolute", right: -50, top: 20 }} />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 410 }}>
          <span style={{ fontFamily: "Barlow Condensed", fontSize: 40 }}>{profile.name}</span>
          <span style={{ fontFamily: "Barlow Condensed", fontSize: lang === "fr" ? 62 : 74, lineHeight: 1 }}>{t.harbour.title}</span>
          <span style={{ fontSize: 25, lineHeight: 1.35 }}>{t.meta.ogTagline}</span>
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: "Barlow", data: asset("barlow-medium.ttf"), weight: 500, style: "normal" },
        { name: "Barlow Condensed", data: asset("barlow-condensed-semibold.ttf"), weight: 600, style: "normal" },
      ],
    },
  );
}
