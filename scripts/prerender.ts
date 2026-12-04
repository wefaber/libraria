/**
 * Renders the built App to HTML and writes it into dist/index.html, so crawlers
 * that do not run JavaScript (GPTBot, ClaudeBot, PerplexityBot) read the page.
 * The client still mounts with createRoot, which replaces this markup.
 *
 *   bun scripts/prerender.ts
 */
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createServer } from "vite";

const root = resolve(import.meta.dirname, "..");
const vite = await createServer({
  configFile: resolve(root, "vite.config.ts"),
  server: { middlewareMode: true, hmr: false },
  appType: "custom",
  logLevel: "error",
});

try {
  const { render } = (await vite.ssrLoadModule("/src/entry-server.tsx")) as {
    render: () => string;
  };
  const html = render();
  if (html.length < 1000) throw new Error(`prerender produced only ${html.length} chars`);

  const file = resolve(root, "dist", "index.html");
  const page = await readFile(file, "utf8");
  if (!page.includes('<div id="root"></div>'))
    throw new Error("empty #root not found in index.html");
  await writeFile(
    file,
    page.replace('<div id="root"></div>', `<div id="root">${html}</div>`),
    "utf8",
  );
  console.log(`prerendered: ${Math.round(html.length / 1024)} KB into ${file}`);
} finally {
  await vite.close();
}
