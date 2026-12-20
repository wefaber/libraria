import { useState } from "react";
import { Button, Chip, Tile } from "@wefaber/ui";
import { Tag } from "@/components/Tag";
import { CATALOG, groupedCatalog } from "@/lib/catalog";
import type { CatalogEntry } from "@/lib/catalog-types";
import { AUDIT, GAP_CANDIDATES, candidatesByPriority, type GapPriority } from "@/data/gaps";
import { TOUCH } from "@/lib/styles";

const PRIORITIES: GapPriority[] = ["alta", "media", "baja"];
const PRIORITY_SHORT: Record<GapPriority, string> = { alta: "Alta", media: "Media", baja: "Baja" };

const LIST_CLASS =
  "flex flex-col divide-y divide-border rounded-panel border border-border bg-surface";

function EntryRow({ entry, onOpen }: { entry: CatalogEntry; onOpen: (id: string) => void }) {
  const fromKit = entry.origin === "kit";
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
      <div className="flex min-w-0 flex-col gap-0.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-body-lg font-medium">{entry.name}</span>
          <Tag tone={fromKit ? "success" : "neutral"}>
            {fromKit ? "Meta del kit" : "Ficha local"}
          </Tag>
        </div>
        <span className="text-meta text-muted">{entry.description}</span>
      </div>
      <Button
        variant="secondary"
        className={TOUCH}
        aria-label={`Abrir ficha de ${entry.name}`}
        onClick={() => onOpen(entry.id)}
      >
        Abrir
      </Button>
    </li>
  );
}

/** Every component in the catalog, grouped, with where its ficha comes from. */
export function KitList({ onOpen }: { onOpen: (id: string) => void }) {
  const groups = groupedCatalog(CATALOG);
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1 rounded-panel border border-border bg-surface-2 p-4">
        <p className="text-body-lg text-text">{AUDIT.pending}</p>
        <p className="text-body text-muted">{AUDIT.note}</p>
      </div>
      {groups.map((group) => (
        <section key={group.group} className="flex flex-col gap-2">
          <h2 className="text-h3 font-semibold">{group.group}</h2>
          <ul className={LIST_CLASS}>
            {group.entries.map((entry) => (
              <EntryRow key={entry.id} entry={entry} onOpen={onOpen} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function CandidateRow({ candidate }: { candidate: (typeof GAP_CANDIDATES)[number] }) {
  return (
    <li className="flex flex-col gap-1.5 px-4 py-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-body-lg font-medium">{candidate.name}</span>
        <span className="text-meta text-muted">{candidate.reach}</span>
      </div>
      <p className="text-body text-muted">{candidate.where}</p>
      <code className="block whitespace-pre-wrap font-mono text-meta leading-5 text-text">
        {candidate.proposal}
      </code>
    </li>
  );
}

/** Reusable components that live in project repos and are not in @wefaber/ui yet; one priority at a time. */
export function CandidateList() {
  const [priority, setPriority] = useState<GapPriority>("alta");
  return (
    <div className="flex flex-col gap-3">
      <div
        className="flex flex-wrap items-center gap-2"
        role="group"
        aria-label="Filtrar candidatos por prioridad"
      >
        {PRIORITIES.map((item) => (
          <Chip
            key={item}
            className={TOUCH}
            selected={priority === item}
            onClick={() => setPriority(item)}
          >
            {PRIORITY_SHORT[item]} ({candidatesByPriority(item).length})
          </Chip>
        ))}
      </div>
      <ul className={LIST_CLASS}>
        {candidatesByPriority(priority).map((candidate) => (
          <CandidateRow key={candidate.id} candidate={candidate} />
        ))}
      </ul>
    </div>
  );
}

/** Counts of the audit, in one strip instead of three cards. */
export function AuditStats() {
  const kitMetas = CATALOG.filter((entry) => entry.origin === "kit").length;
  const local = CATALOG.length - kitMetas;
  const stats = [
    { label: "En el catálogo", value: CATALOG.length },
    { label: `Fichas de @wefaber/ui ${AUDIT.npmUi}`, value: kitMetas },
    { label: "Fichas locales", value: local },
    { label: "Candidatos fuera del kit", value: GAP_CANDIDATES.length },
  ];
  return (
    <Tile title={`Resumen · auditoría de ${AUDIT.projectsScanned} proyectos (${AUDIT.date})`}>
      <dl className="flex flex-wrap gap-x-8 gap-y-3">
        {stats.map((stat) => (
          <div key={stat.label} className="flex flex-col">
            <dt className="text-meta text-muted">{stat.label}</dt>
            <dd className="font-mono text-h2 font-semibold tabular-nums">{stat.value}</dd>
          </div>
        ))}
      </dl>
    </Tile>
  );
}
