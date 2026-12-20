import { defineConfig } from "vitest/config";
import path from "node:path";

// Separate from vite.config.ts: tests are plain node and must not load the dev-only annotate plugin
// (which ships TypeScript source that Node will not strip under node_modules).
export default defineConfig({
  esbuild: { jsx: "automatic" },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
