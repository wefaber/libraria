import { useEffect, useId, useState, type ReactNode } from "react";
import { Box, ListFilter, SlidersHorizontal } from "runeicons-react";
import { EmptyState, Field } from "@wefaber/ui";
import type { CatalogEntry } from "@/lib/catalog-types";
import { CATALOG, groupedCatalog, searchCatalog } from "@/lib/catalog";
import { SECTIONS, type Section } from "@/lib/workspace";
import { LABEL, NAV_ACTIVE, NAV_IDLE, NAV_ITEM } from "@/lib/styles";

const SECTION_ICONS: Record<Section, typeof Box> = {
  componentes: Box,
  brechas: ListFilter,
  temas: SlidersHorizontal,
};

function NavButton({
  active,
  icon,
  onClick,
  children,
}: {
  active: boolean;
  icon?: ReactNode;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-current={active ? "page" : undefined}
      onClick={onClick}
      className={`${NAV_ITEM} ${active ? NAV_ACTIVE : NAV_IDLE}`}
    >
      {icon && (
        <span aria-hidden className="grid shrink-0 place-items-center">
          {icon}
        </span>
      )}
      <span className="truncate">{children}</span>
    </button>
  );
}

function ComponentLinks({
  entries,
  component,
  onComponent,
}: {
  entries: CatalogEntry[];
  component: string;
  onComponent: (id: string) => void;
}) {
  return entries.map((entry) => (
    <NavButton key={entry.id} active={component === entry.id} onClick={() => onComponent(entry.id)}>
      {entry.name}
    </NavButton>
  ));
}

function ComponentIndex({
  component,
  onComponent,
}: {
  component: string;
  onComponent: (id: string) => void;
}) {
  const searchId = useId();
  const [query, setQuery] = useState("");
  const groups = groupedCatalog(searchCatalog(CATALOG, query));
  const total = groups.reduce((count, group) => count + group.entries.length, 0);

  useEffect(() => {
    const focusSearch = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = target ? ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) : false;
      const modK = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
      if (typing || (!modK && event.key !== "/")) return;
      event.preventDefault();
      document.getElementById(searchId)?.focus();
    };
    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, [searchId]);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2 px-2">
        <label htmlFor={searchId} className={LABEL}>
          Componentes
        </label>
        <span className={`font-mono ${LABEL}`}>/</span>
      </div>
      <Field
        id={searchId}
        type="search"
        density="compact"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Buscar componente"
      />
      <span role="status" aria-live="polite" className="px-2 text-meta text-muted">
        {query.trim() ? `${total} ${total === 1 ? "resultado" : "resultados"}` : ""}
      </span>
      {groups.length === 0 ? (
        <EmptyState className="mt-1">
          Ningún componente coincide con la búsqueda. Probá con otro nombre o borrá la búsqueda.
        </EmptyState>
      ) : (
        groups.map((group) => (
          <div key={group.group} className="flex flex-col gap-0.5 pt-1">
            <span className={`px-2 pb-0.5 ${LABEL}`}>{group.group}</span>
            <ComponentLinks
              entries={group.entries}
              component={component}
              onComponent={onComponent}
            />
          </div>
        ))
      )}
    </div>
  );
}

export interface NavIndexProps {
  section: Section;
  component: string;
  onSection: (section: Section) => void;
  onComponent: (id: string) => void;
}

/** Desktop index: the three sections of Libraria and, inside Componentes, the kit catalog. */
export function NavIndex({ section, component, onSection, onComponent }: NavIndexProps) {
  return (
    <nav
      aria-label="Índice de Libraria"
      className="sticky top-12 hidden h-[calc(100dvh-3rem)] w-60 shrink-0 flex-col gap-5 overflow-y-auto border-r border-border bg-bg p-4 md:flex"
    >
      <div className="flex flex-col gap-1">
        <span className={`px-2 pb-1 ${LABEL}`}>Secciones</span>
        {SECTIONS.map((item) => {
          const Icon = SECTION_ICONS[item.id];
          return (
            <NavButton
              key={item.id}
              active={section === item.id}
              icon={<Icon size={16} />}
              onClick={() => onSection(item.id)}
            >
              {item.label}
            </NavButton>
          );
        })}
      </div>
      {section === "componentes" && (
        <ComponentIndex component={component} onComponent={onComponent} />
      )}
    </nav>
  );
}
