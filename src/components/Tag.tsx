import type { ReactNode } from "react";

type TagTone = "neutral" | "accent" | "warning" | "success" | "danger";

const TONES: Record<TagTone, string> = {
  neutral: "bg-text/8 text-text",
  accent: "bg-accent text-on-accent",
  warning: "bg-warning/16 text-warning",
  success: "bg-success/16 text-success",
  danger: "bg-danger/16 text-danger",
};

/** Non-interactive status/label tag: the status role the kit does not ship yet (see Brechas). */
export function Tag({ children, tone = "neutral" }: { children: ReactNode; tone?: TagTone }) {
  return (
    <span
      className={`inline-flex h-6 shrink-0 items-center rounded-control px-2 font-mono text-meta ${TONES[tone]}`}
    >
      {children}
    </span>
  );
}
