import { Button } from "@wefaber/ui";
import type { SaveStatus } from "@/lib/use-workspace";
import { TOUCH } from "@/lib/styles";

function SaveIndicator({ status, onRetry }: { status: SaveStatus; onRetry: () => void }) {
  if (status === "error") {
    return (
      <div role="alert" className="flex flex-wrap items-center justify-end gap-2 text-meta">
        <span className="text-danger">
          No se pudo guardar en este navegador (almacenamiento bloqueado o lleno).
        </span>
        <Button variant="secondary" className={TOUCH} onClick={onRetry}>
          Reintentar
        </Button>
      </div>
    );
  }
  const text = status === "saving" ? "Guardando…" : status === "saved" ? "Guardado" : "";
  return (
    <span role="status" aria-live="polite" className="text-meta text-muted">
      {text}
    </span>
  );
}

export function TopBar({ status, onRetry }: { status: SaveStatus; onRetry: () => void }) {
  return (
    <header className="sticky top-0 z-30 flex h-12 items-center justify-between gap-3 border-b border-border bg-bg px-4">
      <div className="flex min-w-0 items-center gap-2">
        <span
          aria-hidden
          className="grid size-6 shrink-0 place-items-center rounded-control bg-accent font-mono text-meta font-semibold text-on-accent"
        >
          L
        </span>
        <span className="text-body-lg font-semibold">Libraria</span>
        <span className="hidden truncate text-meta text-muted sm:inline">
          Taller de componentes del kit WeFaber
        </span>
      </div>
      <SaveIndicator status={status} onRetry={onRetry} />
    </header>
  );
}
