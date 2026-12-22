import Link from "next/link";
import type { ReactNode } from "react";

import { CopyEmail } from "@/components/layout/copy-email";
import { cvFor, profile } from "@/lib/content";
import { getDictionary, localePath, type Lang } from "@/lib/i18n";

/** The last section of every page: how to reach me. */
export function Contact({ lang }: { lang: Lang }): ReactNode {
  const dict = getDictionary(lang);
  const t = dict.contact;
  return (
    <footer className="contact" id="contact">
      <div className="wrap">
        <h2>{t.heading}</h2>
        <p className="lead">{t.body}</p>
        <p className="address">{profile.email}</p>
        <div className="actions">
          <a className="btn" href={`mailto:${profile.email}?subject=${encodeURIComponent(t.subject)}`}>
            {t.email}
          </a>
          <CopyEmail email={profile.email} label={t.copy} done={t.copied} />
          <a className="btn quiet" href={cvFor(lang)} download>
            {t.cv}
          </a>
        </div>
        <ul className="links">
          <li>
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
          </li>
          <li>
            <a href={profile.github} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          </li>
          <li>
            <Link href={localePath(lang, "/how-it-ships")}>{dict.ships.link}</Link>
          </li>
        </ul>
      </div>
    </footer>
  );
}
