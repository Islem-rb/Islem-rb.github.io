"use client";

import { useState, type ReactNode } from "react";

export function CopyEmail({ email, label, done }: { email: string; label: string; done: string }): ReactNode {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="btn quiet"
      onClick={() => {
        navigator.clipboard.writeText(email).then(
          () => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2500);
          },
          () => undefined,
        );
      }}
    >
      <span aria-live="polite">{copied ? done : label}</span>
    </button>
  );
}
