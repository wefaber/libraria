import azulCss from "@wefaber/tokens/themes/azul.css?raw";
import forestCss from "@wefaber/tokens/themes/forest.css?raw";
import tealCss from "@wefaber/tokens/themes/teal.css?raw";
import vaultCss from "@wefaber/tokens/themes/vault.css?raw";

export type ThemeId = "azul" | "forest" | "teal" | "vault";
export type ThemeMode = "light" | "dark";

interface ThemeDef {
  id: ThemeId;
  name: string;
  /** The product the theme comes from. */
  product: string;
  modes: ThemeMode[];
  defaultMode: ThemeMode;
  /** The raw theme stylesheet from @wefaber/tokens, injected at runtime. */
  css: string;
}

export const THEMES: ThemeDef[] = [
  {
    id: "azul",
    name: "Azul",
    product: "JobIt",
    modes: ["light", "dark"],
    defaultMode: "light",
    css: azulCss,
  },
  {
    id: "forest",
    name: "Forest",
    product: "WePanel",
    modes: ["dark", "light"],
    defaultMode: "dark",
    css: forestCss,
  },
  {
    id: "teal",
    name: "Teal",
    product: "LearnIt",
    modes: ["light", "dark"],
    defaultMode: "light",
    css: tealCss,
  },
  {
    id: "vault",
    name: "Vault",
    product: "MindVault",
    modes: ["light"],
    defaultMode: "light",
    css: vaultCss,
  },
];

export const MODE_LABELS: Record<ThemeMode, string> = {
  light: "Claro",
  dark: "Oscuro",
};

export function isThemeId(value: unknown): value is ThemeId {
  return THEMES.some((theme) => theme.id === value);
}

export function themeById(id: ThemeId): ThemeDef {
  return THEMES.find((theme) => theme.id === id) ?? (THEMES[0] as ThemeDef);
}

export function supportsMode(id: ThemeId, mode: ThemeMode): boolean {
  return themeById(id).modes.includes(mode);
}
