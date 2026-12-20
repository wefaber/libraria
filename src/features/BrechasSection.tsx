import { useState } from "react";
import { Chip } from "@wefaber/ui";
import { CATALOG } from "@/lib/catalog";
import { TOUCH } from "@/lib/styles";
import { GAP_CANDIDATES } from "@/data/gaps";
import { AuditStats, CandidateList, KitList } from "./BrechasParts";

type GapView = "kit" | "candidatos";

/** Brechas: what the kit covers today, which fichas are local, and which candidates to add next. */
export function BrechasSection({ onOpenComponent }: { onOpenComponent: (id: string) => void }) {
  const [view, setView] = useState<GapView>("candidatos");

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-h1 font-semibold">Brechas del kit</h1>
        <p className="max-w-prose text-body-lg text-muted">
          Qué componentes entran en el taller de Libraria, cuáles ya están en @wefaber/ui y cuáles
          conviene sumar al sistema de diseño y al paquete de npm.
        </p>
      </header>
      <AuditStats />
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Vista de brechas">
        <Chip className={TOUCH} selected={view === "kit"} onClick={() => setView("kit")}>
          En el catálogo ({CATALOG.length})
        </Chip>
        <Chip
          className={TOUCH}
          selected={view === "candidatos"}
          onClick={() => setView("candidatos")}
        >
          Fuera del kit ({GAP_CANDIDATES.length})
        </Chip>
      </div>
      {view === "kit" ? <KitList onOpen={onOpenComponent} /> : <CandidateList />}
    </div>
  );
}
