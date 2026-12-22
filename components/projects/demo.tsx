import type { ReactNode } from "react";

import type { Demo } from "@/lib/content";
import { getDictionary, type Lang } from "@/lib/i18n";

/**
 * Video and screenshots. Nothing heavy loads with the page: the video only
 * shows its poster until played, and screenshots load as they come into view.
 */
export function DemoMedia({ demo, name, lang }: { demo: Demo; name: string; lang: Lang }): ReactNode {
  const t = getDictionary(lang).projects;
  const { video, shots } = demo;
  return (
    <div className="demo">
      {video ? (
        <figure>
          <video controls playsInline preload="none" poster={video.poster} aria-label={t.demoVideo(name)}>
            <source src={video.src} type="video/mp4" />
          </video>
          <figcaption>
            {video.duration}
            {video.lang !== lang ? `, ${t.videoIn(video.lang).toLowerCase()}` : null}
          </figcaption>
        </figure>
      ) : null}
      {shots?.length ? (
        <ul className="shots" aria-label={t.screenshots}>
          {shots.map((shot) => (
            <li key={shot.src}>
              <a href={shot.src} target="_blank" rel="noopener noreferrer" aria-label={t.openImage(shot.alt[lang])}>
                <img src={shot.src} alt="" width={shot.width} height={shot.height} loading="lazy" decoding="async" />
              </a>
              <p>{shot.alt[lang]}</p>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
