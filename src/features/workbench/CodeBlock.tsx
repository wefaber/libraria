import { useState } from "react";
import { Button } from "@wefaber/ui";
import { Check, Copy } from "runeicons-react";
import { copyText } from "@/lib/clipboard";
import { META, TOUCH } from "@/lib/styles";

type CopyState = "idle" | "copied" | "error";

const PRE_CLASS =
  "max-h-80 overflow-auto rounded-card border border-border bg-surface-2 p-3 font-mono text-meta leading-5 text-text";

/** Code sample with a copy button for PoCs; a failure keeps focus on the button, now reading Reintentar. */
export function CodeBlock({ code, label }: { code: string; label: string }) {
  const [state, setState] = useState<CopyState>("idle");

  const copy = async () => {
    try {
      await copyText(code);
      setState("copied");
    } catch {
      setState("error");
    }
  };

  const buttonText =
    state === "copied" ? "Copiar de nuevo" : state === "error" ? "Reintentar" : "Copiar";
  const message =
    state === "copied"
      ? "Copiado al portapapeles."
      : state === "error"
        ? "No se pudo copiar. Probá de nuevo."
        : "";

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={META}>{label}</span>
        <Button variant="secondary" className={TOUCH} onClick={copy}>
          <span aria-hidden className="grid place-items-center">
            {state === "copied" ? <Check size={14} /> : <Copy size={14} />}
          </span>
          {buttonText}
        </Button>
      </div>
      <span
        role={state === "error" ? "alert" : "status"}
        aria-live="polite"
        className={state === "error" ? "text-meta text-danger" : "sr-only"}
      >
        {message}
      </span>
      <pre tabIndex={0} aria-label={label} className={PRE_CLASS}>
        <code>{code}</code>
      </pre>
    </div>
  );
}
