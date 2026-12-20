import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { CATALOG } from "./lib/catalog";
import { applyTheme } from "./lib/theme-runtime";
import { loadWorkspace } from "./lib/workspace";
import "./index.css";

// Paint the stored theme before React renders so the first frame is already the chosen theme and mode.
const stored = loadWorkspace(CATALOG.map((entry) => entry.id));
applyTheme(stored.theme, stored.mode);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
