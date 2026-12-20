import { themeById, type ThemeId, type ThemeMode } from "./theme";

/**
 * Applies a theme to the document (client only): swaps the token stylesheet and toggles the mode class
 * (`dark` / `light`). Called from an effect, never during render, so prerendering stays side-effect free.
 */
export function applyTheme(id: ThemeId, mode: ThemeMode): void {
  if (typeof document === "undefined") return;
  const theme = themeById(id);
  let style = document.getElementById("libraria-theme-css") as HTMLStyleElement | null;
  if (!style) {
    style = document.createElement("style");
    style.id = "libraria-theme-css";
    document.head.appendChild(style);
  }
  if (style.textContent !== theme.css) style.textContent = theme.css;
  const root = document.documentElement;
  root.classList.toggle("dark", mode === "dark");
  root.classList.toggle("light", mode === "light");
  root.dataset.theme = mode;
}
