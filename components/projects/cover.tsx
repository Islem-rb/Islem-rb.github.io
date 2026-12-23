import { ViewTransition, type ReactNode } from "react";

import { cargoOf } from "@/lib/cargo";

/**
 * A project's picture. It has the same transition name in the grid and on the
 * project page, so it grows from one into the other. `doors` opens it like a
 * container when it comes into view.
 */
export function Cover({ slug, doors = false }: { slug: string; doors?: boolean }): ReactNode {
  const { cover, label } = cargoOf(slug);
  return (
    <ViewTransition name={`cover-${slug}`} share="grow" default="none">
      <div className={doors ? "cover doors" : "cover"} data-reveal={doors ? "" : undefined}>
        {cover ? <img src={cover} alt="" decoding="async" /> : <span className="steel" aria-hidden="true">{label}</span>}
      </div>
    </ViewTransition>
  );
}
