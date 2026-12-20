import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";

import { annotate } from "@wefaber/annotate";
export default defineConfig({
  plugins: [annotate(), tailwindcss()],
  // The kit ships TSX source; the prerender SSR pass transforms it too, so ask for the automatic JSX runtime.
  esbuild: { jsx: "automatic" },
  optimizeDeps: { include: ["@wefaber/ui", "@wefaber/ui/registry"] },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
