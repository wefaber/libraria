import { useId } from "react";
import { Chip } from "@wefaber/ui";
import { CATALOG } from "@/lib/catalog";
import { SECTIONS, type Section } from "@/lib/workspace";
import { TOUCH } from "@/lib/styles";
import { SelectField } from "./SelectField";

export interface MobileNavProps {
  section: Section;
  component: string;
  onSection: (section: Section) => void;
  onComponent: (id: string) => void;
}

/** Phone layout: section chips plus the component picker, sticky under the top bar. */
export function MobileNav({ section, component, onSection, onComponent }: MobileNavProps) {
  const selectId = useId();
  const options = CATALOG.map((entry) => ({
    value: entry.id,
    label: `${entry.group} · ${entry.name}`,
  }));
  return (
    <div className="sticky top-12 z-20 flex flex-col gap-2 border-b border-border bg-bg px-4 py-3 md:hidden">
      <div className="flex items-center gap-1.5 overflow-x-auto">
        {SECTIONS.map((item) => (
          <Chip
            key={item.id}
            className={TOUCH}
            selected={section === item.id}
            onClick={() => onSection(item.id)}
          >
            {item.label}
          </Chip>
        ))}
      </div>
      {section === "componentes" && (
        <div className="flex items-center gap-2">
          <label htmlFor={selectId} className="shrink-0 text-meta text-muted">
            Componente
          </label>
          <SelectField id={selectId} value={component} options={options} onChange={onComponent} />
        </div>
      )}
    </div>
  );
}
