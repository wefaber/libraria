import { attrs, genericSnippet, kitImport, type SnippetProps } from "./snippets";

const ICONS: Record<string, { importName: string; jsx: string }> = {
  x: { importName: "X", jsx: "<X size={18} />" },
  settings: { importName: "Settings", jsx: "<Settings size={18} />" },
  trash: { importName: "Trash2", jsx: "<Trash2 size={18} />" },
};

function iconButtonSnippet(props: SnippetProps): string {
  const icon = ICONS[String(props.icon ?? "x")] ?? (ICONS.x as { importName: string; jsx: string });
  const rest: SnippetProps = { ...props };
  delete rest.icon;
  const a = attrs(rest, ["children"]);
  return [
    kitImport("IconButton"),
    `import { ${icon.importName} } from "runeicons-react";`,
    "",
    "export function Ejemplo() {",
    `  return <IconButton${a} icon={${icon.jsx}} />;`,
    "}",
    "",
  ].join("\n");
}

function findBarSnippet(props: SnippetProps): string {
  const query = JSON.stringify(String(props.query ?? ""));
  const total = Number(props.total ?? 0);
  const index = Number(props.index ?? 0);
  const lines = [
    'import { useState } from "react";',
    kitImport("FindBar", "type FindApi"),
    "",
    "export function Ejemplo() {",
    `  const [query, setQuery] = useState(${query});`,
    "  const find: FindApi = {",
    "    query,",
    "    setQuery,",
    `    total: ${total},`,
    `    index: ${index},`,
    "    next: () => {},",
    "    prev: () => {},",
    '    clear: () => setQuery(""),',
    "  };",
    "  return <FindBar find={find} />;",
    "}",
    "",
  ];
  return lines.join("\n");
}

function menuSnippet(props: SnippetProps): string {
  const align = JSON.stringify(String(props.align ?? "start"));
  const glass = props.glass === true ? " glass" : "";
  const lines = [
    kitImport("Menu", "MenuItem", "MenuSeparator"),
    "",
    "export function Ejemplo() {",
    "  return (",
    `    <Menu open={false} onOpenChange={() => {}} label="Cuenta" align=${align}${glass} trigger={(props) => (`,
    '      <button type="button" {...props}>Cuenta</button>',
    "    )}>",
    "      <MenuItem onSelect={() => {}}>Ajustes</MenuItem>",
    "      <MenuItem checked onSelect={() => {}}>Tema oscuro</MenuItem>",
    "      <MenuSeparator />",
    "      <MenuItem destructive onSelect={() => {}}>Salir</MenuItem>",
    "    </Menu>",
    "  );",
    "}",
    "",
  ];
  return lines.join("\n");
}

function onboardingSnippet(props: SnippetProps): string {
  const open = props.open === false ? "false" : "true";
  const initialStep = Number(props.initialStep ?? 0);
  const showSkip = props.showSkip === false ? "false" : "true";
  const lines = [
    kitImport("Onboarding", "type OnboardingLabels", "type OnboardingStep"),
    "",
    "// steps: título, descripción, ícono y contenido por paso (OnboardingStep).",
    "// labels: textos del diálogo (OnboardingLabels).",
    "const steps: OnboardingStep[] = [];",
    "const labels: OnboardingLabels = {",
    '  title: "Primeros pasos",',
    '  close: "Cerrar",',
    '  stepOf: "Paso {current} de {total}",',
    '  progress: "Progreso de la guía",',
    '  flow: "Flujo habitual",',
    '  next: "Siguiente",',
    '  previous: "Anterior",',
    '  finish: "Listo",',
    '  skip: "Saltar",',
    '  finishing: "Guardando…",',
    "};",
    "",
    "export function Ejemplo() {",
    "  return (",
    `    <Onboarding open={${open}} initialStep={${initialStep}} showSkip={${showSkip}}`,
    "      steps={steps} labels={labels} onClose={() => {}} />",
    "  );",
    "}",
    "",
  ];
  return lines.join("\n");
}

const SPECIAL: Record<string, (props: SnippetProps) => string> = {
  IconButton: iconButtonSnippet,
  FindBar: findBarSnippet,
  Popover: menuSnippet,
  Onboarding: onboardingSnippet,
};

/** TSX example for a component that ships a `*.meta.tsx` in @wefaber/ui. */
export function buildKitSnippet(name: string, props: SnippetProps): string {
  const special = SPECIAL[name];
  return special ? special(props) : genericSnippet(name, props);
}
