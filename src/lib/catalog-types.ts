import type { ReactNode } from "react";
import type { PropControl } from "@wefaber/ui";

export interface CatalogExample {
  name: string;
  props: Record<string, unknown>;
}

/**
 * One entry of the Libraria catalog: the metadata contract from @wefaber/ui (`*.meta.tsx`) plus
 * where the ficha comes from. `kit` = meta shipped by @wefaber/ui; `local` = ficha written in
 * Libraria for a kit component that does not ship a meta yet.
 */
export interface CatalogEntry {
  id: string;
  name: string;
  description: string;
  parts: Record<string, string>;
  props: Record<string, PropControl>;
  examples: CatalogExample[];
  // The meta contract types each component's props; the catalog reads them dynamically.
  // oxlint-disable-next-line no-explicit-any
  render: (props: any) => ReactNode;
  origin: "kit" | "local";
  group: string;
  snippet: (props: Record<string, unknown>) => string;
}
