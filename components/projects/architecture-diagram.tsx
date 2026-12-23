import type { CSSProperties, ReactNode } from "react";

import type { Architecture } from "@/lib/case-studies";

/** One column per stage, in the direction of delivery. Stacks on phones. */
export function ArchitectureDiagram({
  architecture: { lanes, feedback, note },
  label,
  feedbackLabel,
}: {
  architecture: Architecture;
  label: string;
  feedbackLabel: string;
}): ReactNode {
  return (
    <figure className="arch" data-reveal style={{ "--n": lanes.length } as CSSProperties}>
      <ol aria-label={label}>
        {lanes.map((lane, i) => (
          <li key={lane.title} style={{ "--i": i } as CSSProperties}>
            <h3>{lane.title}</h3>
            <ul>
              {lane.nodes.map((node) => (
                <li key={node}>{node}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
      {feedback || note ? (
        <figcaption>
          {feedback ? (
            <p>
              <strong>{feedbackLabel}:</strong> {feedback}.
            </p>
          ) : null}
          {note ? <p>{note}.</p> : null}
        </figcaption>
      ) : null}
    </figure>
  );
}
