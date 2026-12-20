import { useEffect, useState } from "react";
import { ArrowUp, X } from "runeicons-react";
import { Button, Dialog, Dock, IconButton, SectionTransition, Textarea, Tile } from "@wefaber/ui";
import type { CatalogEntry } from "@/lib/catalog-types";
import type { SnippetProps } from "@/lib/snippets";
import { genericSnippet, jsxText, kitImport, wrapSnippet } from "@/lib/snippets";

function DialogDemo({ title, body, closeLabel, glass, open: startOpen }: DialogDemoProps) {
  const [open, setOpen] = useState(startOpen);
  useEffect(() => setOpen(startOpen), [startOpen]);
  return (
    <div className="flex flex-col items-center gap-3">
      <Button variant="primary" onClick={() => setOpen(true)}>
        Abrir diálogo
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={title}
        closeLabel={closeLabel}
        glass={glass}
      >
        <p className="text-body-lg text-muted">{body}</p>
      </Dialog>
    </div>
  );
}

interface DialogDemoProps {
  title: string;
  body: string;
  closeLabel: string;
  glass: boolean;
  open: boolean;
}

function DockDemo({
  text,
  width,
  open: startOpen,
}: {
  text: string;
  width: number;
  open: boolean;
}) {
  const [open, setOpen] = useState(startOpen);
  useEffect(() => setOpen(startOpen), [startOpen]);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Abrir panel</Button>
      <Dock open={open} width={width}>
        <section className="flex h-full flex-col gap-3 rounded-panel border border-border bg-surface p-tile shadow-float">
          <header className="flex items-center justify-between gap-3">
            <h2 className="text-h3 font-semibold">Detalle</h2>
            <IconButton
              label="Cerrar panel"
              icon={<X size={18} />}
              onClick={() => setOpen(false)}
            />
          </header>
          <p className="text-body-lg text-muted">{text}</p>
        </section>
      </Dock>
    </>
  );
}

function TransitionDemo({ lift, from, to }: { lift: boolean; from: string; to: string }) {
  const [step, setStep] = useState(0);
  const change = () => setStep((value) => (value === 0 ? 1 : 0));
  return (
    <div className="flex flex-col items-center gap-3">
      <Button onClick={change}>Cambiar sección</Button>
      <div className="min-w-56">
        <SectionTransition id={String(step)} lift={lift}>
          <p className="rounded-card border border-border bg-surface-2 p-4 text-body">
            {step === 0 ? from : to}
          </p>
        </SectionTransition>
      </div>
    </div>
  );
}

function dialogSnippet(props: SnippetProps): string {
  const open = props.open === false ? "false" : "true";
  const glass = props.glass === true ? " glass" : "";
  return [
    'import { useState } from "react";',
    kitImport("Button", "Dialog"),
    "",
    "export function Ejemplo() {",
    `  const [open, setOpen] = useState(${open});`,
    "  return (",
    "    <>",
    '      <Button variant="primary" onClick={() => setOpen(true)}>Abrir diálogo</Button>',
    `      <Dialog open={open} onClose={() => setOpen(false)} title=${JSON.stringify(String(props.title ?? ""))} closeLabel=${JSON.stringify(String(props.closeLabel ?? "Cerrar"))}${glass}>`,
    `        <p className="text-body-lg text-muted">${jsxText(String(props.children ?? ""))}</p>`,
    "      </Dialog>",
    "    </>",
    "  );",
    "}",
    "",
  ].join("\n");
}

function dockSnippet(props: SnippetProps): string {
  const width = Number(props.width ?? 320);
  return [
    'import { useState } from "react";',
    'import { Button, Dock, IconButton } from "@wefaber/ui";',
    'import { X } from "runeicons-react";',
    "",
    "export function Ejemplo() {",
    "  const [open, setOpen] = useState(false);",
    "  return (",
    "    <>",
    "      <Button onClick={() => setOpen(true)}>Abrir panel</Button>",
    `      <Dock open={open} width={${width}}>`,
    '        <section className="flex h-full flex-col gap-3 rounded-panel border border-border bg-surface p-tile shadow-float">',
    '          <header className="flex items-center justify-between gap-3">',
    '            <h2 className="text-h3 font-semibold">Detalle</h2>',
    '            <IconButton label="Cerrar panel" icon={<X size={18} />} onClick={() => setOpen(false)} />',
    "          </header>",
    `          <p className="text-body-lg text-muted">${jsxText(String(props.children ?? ""))}</p>`,
    "        </section>",
    "      </Dock>",
    "    </>",
    "  );",
    "}",
    "",
  ].join("\n");
}

function transitionSnippet(props: SnippetProps): string {
  const lift = props.lift === false ? "false" : "true";
  const from = JSON.stringify(String(props.from ?? "Resumen del día"));
  const to = JSON.stringify(String(props.to ?? "Detalle del movimiento"));
  return [
    'import { useState } from "react";',
    kitImport("Button", "SectionTransition"),
    "",
    "export function Ejemplo() {",
    "  const [step, setStep] = useState(0);",
    "  return (",
    '    <div className="flex flex-col items-center gap-3">',
    "      <Button onClick={() => setStep((value) => (value === 0 ? 1 : 0))}>Cambiar sección</Button>",
    `      <SectionTransition id={String(step)} lift={${lift}}>`,
    '        <p className="rounded-card border border-border bg-surface-2 p-4 text-body">',
    `          {step === 0 ? ${from} : ${to}}`,
    "        </p>",
    "      </SectionTransition>",
    "    </div>",
    "  );",
    "}",
    "",
  ].join("\n");
}

/** Kit components that do not ship a `*.meta.tsx` yet; Libraria gives them a local ficha. */
export const EXTRAS: CatalogEntry[] = [
  {
    id: "Textarea",
    name: "Textarea",
    origin: "local",
    group: "Formularios",
    description:
      "Campo de varias líneas con el mismo aspecto que Field; invalid marca aria-invalid y el borde de peligro.",
    parts: {},
    props: {
      placeholder: { type: "text", default: "Contá qué pasó en la reunión" },
      invalid: { type: "boolean", default: false },
      disabled: { type: "boolean", default: false },
    },
    examples: [
      { name: "Vacío", props: { placeholder: "Contá qué pasó en la reunión" } },
      { name: "Inválido", props: { defaultValue: "Muy corto", invalid: true } },
      { name: "Deshabilitado", props: { defaultValue: "No editable", disabled: true } },
    ],
    render: (p) => (
      <Textarea
        className="w-72"
        aria-label="Resumen"
        placeholder={p.placeholder}
        invalid={p.invalid}
        disabled={p.disabled}
        defaultValue={p.defaultValue}
      />
    ),
    snippet: (p) =>
      genericSnippet("Textarea", { ...p, "aria-label": "Resumen", className: "w-72" }),
  },
  {
    id: "Tile",
    name: "Tile",
    origin: "local",
    group: "Superficies",
    description:
      "Superficie de tarjeta con título y acciones; inset es el contenedor de sección para contenido que ya vive dentro de un tile.",
    parts: { header: "Título y acciones del tile." },
    props: {
      title: { type: "text", default: "Resumen del día" },
      inset: { type: "boolean", default: false },
      children: { type: "text", default: "Tres movimientos nuevos esta mañana." },
    },
    examples: [
      { name: "Tarjeta", props: {} },
      { name: "Inset", props: { inset: true, title: "Dentro de un tile" } },
    ],
    render: (p) => (
      <Tile title={p.title} inset={p.inset} className="w-72">
        <p className="text-body-lg text-muted">{p.children}</p>
      </Tile>
    ),
    snippet: (p) =>
      wrapSnippet(
        [kitImport("Tile")],
        [
          `<Tile title=${JSON.stringify(String(p.title ?? ""))}${p.inset === true ? " inset" : ""}>`,
          `  <p className="text-body-lg text-muted">${jsxText(String(p.children ?? ""))}</p>`,
          "</Tile>",
        ].join("\n"),
      ),
  },
  {
    id: "Dialog",
    name: "Dialog",
    origin: "local",
    group: "Overlays",
    description:
      "Modal sobre el <dialog> nativo: atrapa el foco, la página de atrás queda inerte y Esc lo cierra. Solid por defecto; glass es opt-in.",
    parts: { header: "Título y botón de cierre." },
    props: {
      open: { type: "boolean", default: false },
      title: { type: "text", default: "Eliminar borrador" },
      closeLabel: { type: "text", default: "Cerrar" },
      glass: { type: "boolean", default: false },
      children: {
        type: "text",
        default: "El borrador se borra para siempre. No se puede deshacer.",
      },
    },
    examples: [
      { name: "Cerrado", props: {} },
      { name: "Abierto", props: { open: true } },
      { name: "Glass", props: { open: true, glass: true } },
    ],
    render: (p) => (
      <DialogDemo
        title={p.title}
        body={p.children}
        closeLabel={p.closeLabel}
        glass={p.glass}
        open={p.open}
      />
    ),
    snippet: dialogSnippet,
  },
  {
    id: "Dock",
    name: "Dock",
    origin: "local",
    group: "Estructura",
    description:
      "Panel que flota a la derecha sin quitarle ancho a la página; se abre por una acción explícita y el contenido trae su propio encabezado y cierre.",
    parts: {},
    props: {
      open: { type: "boolean", default: false },
      width: { type: "number", min: 240, max: 560, step: 20, default: 320 },
      children: { type: "text", default: "Detalle del commit 464bd26: port de los charts al kit." },
    },
    examples: [
      { name: "Cerrado", props: { open: false } },
      { name: "Abierto", props: { open: true } },
    ],
    render: (p) => <DockDemo text={p.children} width={p.width} open={p.open} />,
    snippet: dockSnippet,
  },
  {
    id: "SectionTransition",
    name: "SectionTransition",
    origin: "local",
    group: "Estructura",
    description:
      "Fundido de 200 ms al cambiar de sección; lift suma un leve movimiento vertical cuando el contenido no tiene hijos fixed. Respeta movimiento reducido.",
    parts: {},
    props: {
      lift: { type: "boolean", default: true },
      from: { type: "text", default: "Resumen del día" },
      to: { type: "text", default: "Detalle del movimiento" },
    },
    examples: [
      { name: "Con elevación", props: { lift: true } },
      { name: "Solo opacidad", props: { lift: false } },
    ],
    render: (p) => <TransitionDemo lift={p.lift} from={p.from} to={p.to} />,
    snippet: transitionSnippet,
  },
  {
    id: "BackToTop",
    name: "BackToTop",
    origin: "local",
    group: "Estructura",
    description:
      "Botón flotante para volver arriba; aparece cuando la página pasó 240 px de scroll. Acá se muestra estático: en la app flota abajo a la derecha.",
    parts: {},
    props: { label: { type: "text", default: "Volver arriba" } },
    examples: [
      { name: "Por defecto", props: { label: "Volver arriba" } },
      { name: "En inglés", props: { label: "Back to top" } },
    ],
    render: (p) => (
      <div className="flex flex-col items-center gap-3 text-center">
        <span
          aria-hidden
          className="inline-grid size-11 place-items-center rounded-control border border-border bg-surface text-text shadow-float"
        >
          <ArrowUp size={18} />
        </span>
        <span className="max-w-60 text-meta text-muted">{p.label}</span>
      </div>
    ),
    snippet: (p) => genericSnippet("BackToTop", { label: p.label }),
  },
];
