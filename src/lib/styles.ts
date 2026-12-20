/** Shared class strings, named once so the same look is not written twice. */

/** Coarse-pointer bump for kit Chip/Button, whose own sizes stay compact with a fine pointer. */
export const TOUCH = "pointer-coarse:min-h-11";

export const LABEL = "text-meta text-muted";
export const META = "text-meta text-muted";

export const SELECT_CLASS =
  "h-8 w-full rounded-control border border-border bg-surface px-2.5 text-body-lg text-text transition-colors duration-(--dur-fast) hover:bg-surface-2 disabled:opacity-50 pointer-coarse:min-h-11";

export const NAV_ITEM =
  "flex h-8 w-full items-center gap-2 rounded-control px-2 text-left text-body transition-colors duration-(--dur-fast) hover:bg-text/8 pointer-coarse:min-h-11";
export const NAV_ACTIVE = "bg-text/8 font-medium text-text";
export const NAV_IDLE = "text-muted";
