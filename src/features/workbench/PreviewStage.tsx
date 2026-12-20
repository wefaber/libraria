import { useEffect, useRef } from "react";
import type { CatalogEntry } from "@/lib/catalog-types";
import { useElementSize } from "@/lib/use-element-size";
import { META } from "@/lib/styles";

const STAGE =
  "flex min-h-80 w-full flex-col items-center justify-center gap-4 overflow-auto rounded-panel border border-border bg-surface p-6 sm:p-10";

export interface PreviewStageProps {
  entry: CatalogEntry;
  values: Record<string, unknown>;
  /** Part selected in the Partes row; matching [data-part] nodes get outlined. */
  highlightPart: string | null;
}

/** Live preview of the selected entry with the current props, plus its measured px/rem size. */
export function PreviewStage({ entry, values, highlightPart }: PreviewStageProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const size = useElementSize(contentRef);
  const valuesKey = JSON.stringify(values);

  useEffect(() => {
    const root = contentRef.current;
    if (!root) return;
    for (const node of root.querySelectorAll<HTMLElement>("[data-part]")) {
      node.removeAttribute("data-libraria-part");
    }
    if (!highlightPart) return;
    const selector = `[data-part="${highlightPart.replace(/"/g, '\\"')}"]`;
    for (const node of root.querySelectorAll<HTMLElement>(selector)) {
      node.setAttribute("data-libraria-part", "on");
    }
  }, [highlightPart, entry.id, valuesKey]);

  return (
    <div className={STAGE}>
      <div ref={contentRef} className="flex max-w-full flex-wrap items-center justify-center gap-3">
        {/* Keyed by props so stateful kit demos (FindBar, Menu) restart from the new props. */}
        <div key={valuesKey} className="contents">
          {entry.render(values)}
        </div>
      </div>
      <div
        className={`flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-mono tabular-nums ${META}`}
      >
        <span>
          {size.width} × {size.height} px
        </span>
        <span aria-hidden>·</span>
        <span>
          {(size.width / 16).toFixed(2)} × {(size.height / 16).toFixed(2)} rem
        </span>
      </div>
    </div>
  );
}
