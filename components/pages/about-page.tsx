import type { ReactNode } from "react";

import { Experience, Tools } from "@/components/pages/shared";
import { getEducation, getLanguages, profile } from "@/lib/content";
import { getDictionary, type Lang } from "@/lib/i18n";

function B({ children }: { children: ReactNode }): ReactNode {
  return <strong>{children}</strong>;
}

const BIO: Record<Lang, { hello: string; paragraphs: ReactNode[] }> = {
  en: {
    hello: "Hello! I’m",
    paragraphs: [
      <>
        A <B>software, cloud and DevOps engineer</B>, finishing my degree at
        ESPRIT in Ariana, Tunisia. I started out writing applications: Spring Boot APIs, Angular
        and React front ends, a React Native app for visually impaired users.
        Somewhere along the way I got more curious about what happens{" "}
        <B>after the code is merged</B>.
      </>,
      <>
        Today I work on <B>platform engineering</B>: Terraform modules instead
        of console clicks, Argo CD instead of manual deploys, signed and
        scanned images, and dashboards and alerts that tell you something is
        wrong before users do. I&rsquo;ve built this from a private OpenStack
        cloud up to a GitOps platform on EKS.
      </>,
      <>
        I&rsquo;m looking for a{" "}
        <B>PFE internship in Cloud, DevOps or Platform Engineering</B>, in
        Tunisia or Europe, with a team that ships often and cares about doing
        it safely.
      </>,
    ],
  },
  fr: {
    hello: "Bonjour ! Je suis",
    paragraphs: [
      <>
        <B>Ingénieur logiciel, cloud et DevOps</B>, en dernière année à ESPRIT,
        à Ariana en Tunisie. J&rsquo;ai commencé par écrire des applications : des API
        Spring Boot, des interfaces Angular et React, une application React
        Native pour les personnes malvoyantes. En chemin, je me suis
        intéressé à ce qui se passe <B>une fois le code fusionné</B>.
      </>,
      <>
        Aujourd&rsquo;hui, je fais du <B>platform engineering</B> : des
        modules Terraform plutôt que des clics dans la console, Argo CD plutôt
        que des déploiements manuels, des images signées et scannées, et des
        tableaux de bord et alertes qui signalent un problème avant les
        utilisateurs. Je l&rsquo;ai mis en pratique d&rsquo;un cloud privé
        OpenStack jusqu&rsquo;à une plateforme GitOps sur EKS.
      </>,
      <>
        Je cherche un{" "}
        <B>stage PFE en Cloud, DevOps ou Platform Engineering</B>, en Tunisie
        ou en Europe, dans une équipe qui livre souvent et qui tient à le
        faire en sécurité.
      </>,
    ],
  },
};

export function AboutPage({ lang }: { lang: Lang }): ReactNode {
  const bio = BIO[lang];
  const t = getDictionary(lang).about;
  const other: Lang = lang === "en" ? "fr" : "en";
  return (
    <main id="main-content">
      <section className="head person">
        <div className="wrap split">
          <div>
            <h1>
              {bio.hello} {profile.name}
            </h1>
            {bio.paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            <a href={profile.cv[other]} download hrefLang={other} lang={other}>
              {t.otherCv}
            </a>
          </div>
          <img src={profile.portrait.light} alt={profile.name} width={448} height={448} />
        </div>
      </section>
      <Experience lang={lang} />
      <section className="tint">
        <div className="wrap lessons">
          <div>
            <h2>{t.education}</h2>
            <ul className="points">
              {getEducation(lang).map((e) => (
                <li key={e.school}>
                  <strong>{e.school}</strong>
                  <br />
                  {e.degree}, {e.period}
                </li>
              ))}
            </ul>
          </div>
          <dl className="facts">
            <dt>{t.basedIn}</dt>
            <dd>{profile.location}</dd>
            <dt>{t.lookingFor}</dt>
            <dd>{t.lookingForValue}</dd>
            <dt>{t.languages}</dt>
            <dd>
              {getLanguages(lang)
                .map((l) => `${l.name} (${l.level.toLowerCase()})`)
                .join(", ")}
            </dd>
          </dl>
        </div>
      </section>
      <Tools lang={lang} />
    </main>
  );
}
