import { Tile } from "@wefaber/ui";
import { ThemeSelect } from "@/components/ThemeSelect";
import { AUDIT } from "@/data/gaps";
import { MODE_LABELS, themeById, type ThemeId, type ThemeMode } from "@/lib/theme";
import { CodeBlock } from "./workbench/CodeBlock";

interface ColorRole {
  name: string;
  token: string;
  note: string;
  swatch: string;
}

const COLOR_ROLES: ColorRole[] = [
  { name: "bg", token: "--bg", note: "Lienzo", swatch: "bg-bg" },
  { name: "surface", token: "--surface", note: "Superficie", swatch: "bg-surface" },
  { name: "surface-2", token: "--surface-2", note: "Capa interior", swatch: "bg-surface-2" },
  { name: "surface-3", token: "--surface-3", note: "Capa activa", swatch: "bg-surface-3" },
  { name: "border", token: "--border", note: "Hairline", swatch: "bg-border" },
  { name: "text", token: "--text", note: "Tinta", swatch: "bg-text" },
  { name: "muted", token: "--text-muted", note: "Tinta secundaria", swatch: "bg-muted" },
  { name: "accent", token: "--accent", note: "Acento", swatch: "bg-accent" },
  { name: "on-accent", token: "--on-accent", note: "Sobre acento", swatch: "bg-on-accent" },
  { name: "danger", token: "--danger", note: "Peligro", swatch: "bg-danger" },
  { name: "warning", token: "--warning", note: "Aviso", swatch: "bg-warning" },
  { name: "success", token: "--success", note: "Éxito", swatch: "bg-success" },
  { name: "review", token: "--review", note: "Revisión", swatch: "bg-review" },
];

export interface TemasSectionProps {
  theme: ThemeId;
  mode: ThemeMode;
  onChange: (theme: ThemeId, mode: ThemeMode) => void;
}

/** Temas: switch between the four @wefaber/tokens themes, see role colors and copy the token sheet. */
export function TemasSection({ theme, mode, onChange }: TemasSectionProps) {
  const current = themeById(theme);
  const modes = current.modes.map((item) => MODE_LABELS[item].toLowerCase()).join(" y ");

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-h1 font-semibold">Temas</h1>
        <p className="max-w-prose text-body-lg text-muted">
          Los roles de @wefaber/tokens que usan los componentes del kit. Elegí un tema para ver la
          vista previa, las variaciones y el código con esos valores.
        </p>
      </header>
      <ThemeSelect theme={theme} mode={mode} onChange={onChange} />
      <p className="max-w-prose text-body text-muted">
        {current.name} viene de {current.product}. Modo por defecto:{" "}
        {MODE_LABELS[current.defaultMode].toLowerCase()}. Modos disponibles: {modes}. Archivo:{" "}
        <code className="font-mono text-meta text-text">
          @wefaber/tokens/themes/{current.id}.css
        </code>{" "}
        (tokens {AUDIT.npmTokens} en npm).
      </p>
      <Tile title="Colores de rol">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {COLOR_ROLES.map((role) => (
            <li key={role.name} className="flex items-center gap-2">
              <span
                aria-hidden
                className={`size-7 shrink-0 rounded-control border border-border ${role.swatch}`}
              />
              <span className="flex min-w-0 flex-col">
                <code className="font-mono text-meta text-text">{role.token}</code>
                <span className="text-caption text-muted">{role.note}</span>
              </span>
            </li>
          ))}
        </ul>
      </Tile>
      <div className="flex flex-col gap-2">
        <h2 className="text-h3 font-semibold">Tokens CSS</h2>
        <p className="max-w-prose text-body text-muted">
          El archivo tal cual lo publica @wefaber/tokens. Copialo si necesitás el tema en otro
          proyecto o compará los valores entre modos.
        </p>
        <CodeBlock code={current.css} label={`Tema ${current.name}`} />
      </div>
    </div>
  );
}
