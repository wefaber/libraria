import type { ComponentMeta } from "@wefaber/ui";
import { metas } from "@wefaber/ui/registry";
import { EXTRAS } from "@/catalog/extras";
import type { CatalogEntry } from "./catalog-types";
import { buildKitSnippet } from "./kit-snippets";

const GROUPS: Record<string, string> = {
  Button: "Acciones",
  IconButton: "Acciones",
  Chip: "Acciones",
  Kbd: "Acciones",
  Field: "Formularios",
  Textarea: "Formularios",
  Aura: "Superficies",
  Tile: "Superficies",
  EmptyState: "Superficies",
  Popover: "Overlays",
  Onboarding: "Overlays",
  Dialog: "Overlays",
  Dock: "Estructura",
  SectionTransition: "Estructura",
  BackToTop: "Estructura",
  FindBar: "Búsqueda",
  ChartCard: "Datos",
  CandlestickChart: "Datos",
  CategoryBar: "Datos",
  DonutChart: "Datos",
  FlowChart: "Datos",
  RadialBars: "Datos",
  RibbonChart: "Datos",
};

const GROUP_ORDER = [
  "Acciones",
  "Formularios",
  "Superficies",
  "Overlays",
  "Estructura",
  "Búsqueda",
  "Datos",
  "Otros",
];

type AnyMeta = ComponentMeta<Record<string, unknown>>;

function fromMeta(meta: AnyMeta): CatalogEntry {
  const examples = (meta.examples ?? []) as { name: string; props: Record<string, unknown> }[];
  return {
    id: meta.name,
    name: meta.name,
    description: meta.description,
    parts: meta.parts ?? {},
    props: meta.props ?? {},
    examples,
    render: meta.render,
    origin: "kit",
    group: GROUPS[meta.name] ?? "Otros",
    snippet: (props) => buildKitSnippet(meta.name, props),
  };
}

const kitEntries = (metas as unknown as AnyMeta[]).map(fromMeta);
const kitIds = new Set(kitEntries.map((entry) => entry.id));

/** Every component Libraria can open: kit metas from @wefaber/ui plus local fichas for the ones without a meta. */
export const CATALOG: CatalogEntry[] = [
  ...kitEntries,
  ...EXTRAS.filter((entry) => !kitIds.has(entry.id)),
];

export function entryById(id: string): CatalogEntry {
  return CATALOG.find((entry) => entry.id === id) ?? (CATALOG[0] as CatalogEntry);
}

/** Control defaults merged with the first example, so a fresh component opens in a sensible state. */
function defaultProps(entry: CatalogEntry): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, control] of Object.entries(entry.props)) {
    if (control.default !== undefined) out[key] = control.default;
  }
  return { ...out, ...entry.examples[0]?.props };
}

export function resolveProps(
  entry: CatalogEntry,
  stored: Record<string, unknown> | undefined,
): Record<string, unknown> {
  return { ...defaultProps(entry), ...stored };
}

/** Full prop bag for an example: defaults, then the example's partial props on top. */
export function applyExample(entry: CatalogEntry, exampleName: string): Record<string, unknown> {
  const example = entry.examples.find((item) => item.name === exampleName);
  return { ...defaultProps(entry), ...example?.props };
}

/** Active example name, or null once a prop was edited by hand. */
export function activeExample(
  entry: CatalogEntry,
  selected: string | null | undefined,
): string | null {
  if (selected !== undefined) return selected;
  return entry.examples[0]?.name ?? null;
}

export function searchCatalog(entries: CatalogEntry[], query: string): CatalogEntry[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return entries;
  return entries.filter((entry) =>
    `${entry.name} ${entry.group} ${entry.description}`.toLowerCase().includes(needle),
  );
}

export function groupedCatalog(
  entries: CatalogEntry[],
): { group: string; entries: CatalogEntry[] }[] {
  return GROUP_ORDER.map((group) => ({
    group,
    entries: entries.filter((entry) => entry.group === group),
  })).filter((section) => section.entries.length > 0);
}
