import { EmptyState } from "@wefaber/ui";
import type { CatalogEntry } from "@/lib/catalog-types";
import { PropControlRow } from "./PropControl";

export interface PropsPanelProps {
  entry: CatalogEntry;
  values: Record<string, unknown>;
  onChange: (key: string, value: unknown) => void;
}

/** Inspector for the selected component: one control per prop the meta declares. */
export function PropsPanel({ entry, values, onChange }: PropsPanelProps) {
  const controls = Object.entries(entry.props);
  if (!controls.length) {
    return <EmptyState>Esta ficha no tiene propiedades editables.</EmptyState>;
  }
  return (
    <div className="flex flex-col gap-4">
      {controls.map(([key, control]) => (
        <PropControlRow
          key={key}
          name={key}
          control={control}
          value={values[key]}
          onChange={(next) => onChange(key, next)}
        />
      ))}
      <p className="text-meta text-muted">Los cambios se guardan solos en este navegador.</p>
    </div>
  );
}
