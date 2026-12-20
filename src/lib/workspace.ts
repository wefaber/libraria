import { isThemeId, supportsMode, themeById, type ThemeId, type ThemeMode } from "./theme";

export type Section = "componentes" | "brechas" | "temas";

export const SECTIONS: { id: Section; label: string }[] = [
  { id: "componentes", label: "Componentes" },
  { id: "brechas", label: "Brechas" },
  { id: "temas", label: "Temas" },
];

export const STORAGE_KEY = "libraria.workspace.v2";

export interface WorkspaceState {
  section: Section;
  /** Id of the selected catalog entry. */
  component: string;
  theme: ThemeId;
  mode: ThemeMode;
  /** Edited props per component id. */
  props: Record<string, Record<string, unknown>>;
  /** Selected example (variation) per component id; null means "ajustes propios". */
  example: Record<string, string | null>;
}

export function defaultWorkspace(): WorkspaceState {
  return {
    section: "componentes",
    component: "Button",
    theme: "azul",
    mode: "light",
    props: {},
    example: {},
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isSection(value: unknown): value is Section {
  return value === "componentes" || value === "brechas" || value === "temas";
}

function cleanProps(value: unknown): Record<string, Record<string, unknown>> {
  if (!isRecord(value)) return {};
  const out: Record<string, Record<string, unknown>> = {};
  for (const [key, entry] of Object.entries(value)) {
    if (isRecord(entry)) out[key] = entry;
  }
  return out;
}

function cleanExamples(value: unknown): Record<string, string | null> {
  if (!isRecord(value)) return {};
  const out: Record<string, string | null> = {};
  for (const [key, entry] of Object.entries(value)) {
    out[key] = typeof entry === "string" ? entry : null;
  }
  return out;
}

/** Accepts a stored workspace only if it is shaped like one; anything unknown falls back to defaults. */
export function sanitizeWorkspace(raw: unknown, validComponents: string[]): WorkspaceState {
  const base = defaultWorkspace();
  if (!isRecord(raw)) return base;
  const theme = isThemeId(raw.theme) ? raw.theme : base.theme;
  const wantedMode: ThemeMode = raw.mode === "dark" || raw.mode === "light" ? raw.mode : base.mode;
  const mode = supportsMode(theme, wantedMode) ? wantedMode : themeById(theme).defaultMode;
  const component =
    typeof raw.component === "string" && validComponents.includes(raw.component)
      ? raw.component
      : base.component;
  return {
    section: isSection(raw.section) ? raw.section : base.section,
    component,
    theme,
    mode,
    props: cleanProps(raw.props),
    example: cleanExamples(raw.example),
  };
}

export function loadWorkspace(validComponents: string[]): WorkspaceState {
  if (typeof window === "undefined") return defaultWorkspace();
  try {
    const text = window.localStorage.getItem(STORAGE_KEY);
    return text ? sanitizeWorkspace(JSON.parse(text), validComponents) : defaultWorkspace();
  } catch {
    return defaultWorkspace();
  }
}

export function saveWorkspace(state: WorkspaceState): void {
  if (typeof window === "undefined") throw new Error("No hay almacenamiento disponible.");
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
