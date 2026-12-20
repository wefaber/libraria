import { ThemeSelect } from "@/components/ThemeSelect";
import type { CatalogEntry } from "@/lib/catalog-types";
import type { ThemeId, ThemeMode } from "@/lib/theme";
import type { WorkspaceState } from "@/lib/workspace";
import { Workbench } from "./workbench/Workbench";

export interface ComponentesSectionProps {
  entry: CatalogEntry;
  state: WorkspaceState;
  update: (change: (current: WorkspaceState) => WorkspaceState) => void;
}

/** Componentes: theme toolbar above the workbench, because the toolbar filters what the preview shows. */
export function ComponentesSection({ entry, state, update }: ComponentesSectionProps) {
  const pickTheme = (theme: ThemeId, mode: ThemeMode) =>
    update((current) => ({ ...current, theme, mode }));

  return (
    <div className="flex flex-col gap-6">
      <ThemeSelect theme={state.theme} mode={state.mode} onChange={pickTheme} />
      <Workbench entry={entry} state={state} update={update} />
    </div>
  );
}
