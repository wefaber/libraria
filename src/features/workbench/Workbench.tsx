import { useEffect, useState } from "react";
import { Chip, Tile } from "@wefaber/ui";
import { Tag } from "@/components/Tag";
import type { CatalogEntry } from "@/lib/catalog-types";
import { activeExample, applyExample, resolveProps } from "@/lib/catalog";
import { TOUCH } from "@/lib/styles";
import type { WorkspaceState } from "@/lib/workspace";
import { CodeBlock } from "./CodeBlock";
import { PreviewStage } from "./PreviewStage";
import { PropsPanel } from "./PropsPanel";

export interface WorkbenchProps {
  entry: CatalogEntry;
  state: WorkspaceState;
  update: (change: (current: WorkspaceState) => WorkspaceState) => void;
}

function WorkbenchHeader({ entry }: { entry: CatalogEntry }) {
  const fromKit = entry.origin === "kit";
  return (
    <header className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="text-h1 font-semibold">{entry.name}</h1>
        <Tag tone={fromKit ? "success" : "neutral"}>{fromKit ? "Meta del kit" : "Ficha local"}</Tag>
        <span className="text-meta text-muted">{entry.group}</span>
      </div>
      <p className="max-w-prose text-body-lg text-muted">{entry.description}</p>
    </header>
  );
}

function ExamplesRow({
  entry,
  selected,
  onPick,
}: {
  entry: CatalogEntry;
  selected: string | null;
  onPick: (name: string) => void;
}) {
  if (!entry.examples.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-1 text-meta text-muted">Variaciones</span>
      {entry.examples.map((example) => (
        <Chip
          key={example.name}
          className={TOUCH}
          selected={selected === example.name}
          onClick={() => onPick(example.name)}
        >
          {example.name}
        </Chip>
      ))}
    </div>
  );
}

function PartsRow({
  entry,
  selected,
  onToggle,
}: {
  entry: CatalogEntry;
  selected: string | null;
  onToggle: (name: string) => void;
}) {
  const parts = Object.entries(entry.parts);
  if (!parts.length) return null;
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-meta text-muted">Partes</span>
        {parts.map(([part, description]) => (
          <Chip
            key={part}
            className={TOUCH}
            selected={selected === part}
            onClick={() => onToggle(part)}
            title={description}
          >
            {part}
          </Chip>
        ))}
      </div>
      <p className="text-meta text-muted">
        {selected && entry.parts[selected]
          ? entry.parts[selected]
          : "Elegí una parte para marcarla en la vista previa y nombrarla en una referencia."}
      </p>
    </div>
  );
}

/** Component workbench: preview + inspector + variations + parts + TSX sample. On phones the inspector sits right under the preview. */
export function Workbench({ entry, state, update }: WorkbenchProps) {
  const [part, setPart] = useState<string | null>(null);
  useEffect(() => setPart(null), [entry.id]);

  const values = resolveProps(entry, state.props[entry.id]);
  const selected = activeExample(entry, state.example[entry.id]);

  const pickExample = (name: string) =>
    update((current) => ({
      ...current,
      props: { ...current.props, [entry.id]: applyExample(entry, name) },
      example: { ...current.example, [entry.id]: name },
    }));

  const changeProp = (key: string, value: unknown) =>
    update((current) => ({
      ...current,
      props: { ...current.props, [entry.id]: { ...values, [key]: value } },
      example: { ...current.example, [entry.id]: null },
    }));

  return (
    <div className="flex flex-col gap-5">
      <WorkbenchHeader entry={entry} />
      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-5">
        <div className="min-w-0 lg:col-start-1 lg:row-start-1">
          <PreviewStage entry={entry} values={values} highlightPart={part} />
        </div>
        <aside className="lg:sticky lg:top-16 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
          <Tile title="Propiedades">
            <PropsPanel entry={entry} values={values} onChange={changeProp} />
          </Tile>
        </aside>
        <div className="flex min-w-0 flex-col gap-4 lg:col-start-1 lg:row-start-2">
          <ExamplesRow entry={entry} selected={selected} onPick={pickExample} />
          <PartsRow
            entry={entry}
            selected={part}
            onToggle={(name) => setPart(part === name ? null : name)}
          />
          <CodeBlock code={entry.snippet(values)} label="Código TSX para el PoC" />
        </div>
      </div>
    </div>
  );
}
