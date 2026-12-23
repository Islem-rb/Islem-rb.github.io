import type { CSSProperties, ReactNode } from "react";

const CRATES = [
  [12, 15, "#efb02e"],
  [21, 15, "#ffffff"],
  [30, 15, "#e8553f"],
  [16.5, 7.5, "#7fc4d6"],
  [25.5, 7.5, "#efb02e"],
] as const;

/** The site's mark: a small ship with its containers. */
export function Logo(): ReactNode {
  return (
    <svg className="logo" viewBox="0 0 50 38" aria-hidden="true">
      <g className="boat">
        {CRATES.map(([x, y, fill], i) => (
          <g key={i} className="crate" style={{ "--i": i } as CSSProperties}>
            <rect x={x} y={y} width="8" height="6.5" fill={fill} />
            <path d={`M${x + 2.7} ${y + 1.4}v3.7M${x + 5.3} ${y + 1.4}v3.7`} stroke="#0c3f4d" strokeOpacity=".45" strokeWidth="1" />
          </g>
        ))}
        <path d="M40 9.5h5v12h-5z" fill="#fff" />
        <path d="M40.8 12h3.4v2.4h-3.4z" fill="#0c3f4d" />
        <path d="M2 22.5h46l-3.6 8.2a3 3 0 0 1-2.8 1.8H11.5a6 6 0 0 1-4.7-2.3z" fill="#fff" />
      </g>
      <path d="M1 36c3 0 3-1.6 6-1.6S10 36 13 36s3-1.6 6-1.6S22 36 25 36s3-1.6 6-1.6S34 36 37 36s3-1.6 6-1.6S46 36 49 36" fill="none" stroke="#7fc4d6" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
