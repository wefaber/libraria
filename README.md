# Libraria

Component workbench for the WeFaber kit: a live catalog of `@wefaber/ui` on top of the `@wefaber/tokens` themes, where you can edit props, try variations, mark a part for an AI reference, copy a TSX snippet for a PoC and see which components are in the kit and which are still missing.

Built on the house design system: tokens only, `@wefaber/ui` primitives, RuneIcons, left index divided into sections, autosave on every change. No navy glass, no own theme engine.

## What it does

- **Kit catalog, driven by metadata** — reads `@wefaber/ui/registry` (`*.meta.tsx`): every component that ships a meta appears with its description, parts, prop controls, ready-made examples and a renderer. Kit components without a meta yet (`Textarea`, `Tile`, `Dialog`, `Dock`, `SectionTransition`, `BackToTop` in 0.6.1) get a local ficha in `src/catalog/extras.tsx`, so every kit export can be opened. When a newer `@wefaber/ui` adds metas (the charts in 0.7.0), they show up without code changes; the group map already knows their names.
- **Workbench per component** — live preview with measured px/rem size, variations (`meta.examples`), parts row (`data-part` highlighting in the preview), TSX sample for the PoC with copy + `Reintentar` on failure, and a props inspector generated from `meta.props` (`select`, `boolean`, `text`, `number`).
- **Brechas** — the org audit, in-app: the kit components with a kit meta vs a local ficha, plus the reusable components found in project repos that are not in `@wefaber/ui` yet, filtered by priority with the proposed API (`src/data/gaps.ts`). The full report is [docs/auditoria-kit-2026-12-20.md](docs/auditoria-kit-2026-12-20.md).
- **Temas** — switch between the four `@wefaber/tokens` themes (`azul` JobIt, `forest` WePanel, `teal` LearnIt, `vault` MindVault) and the modes each supports; role color swatches and a copyable token stylesheet. The selected theme drives the preview live.
- **Autosave** — the workspace (section, component, theme, mode, props per component, active variation) is saved to `localStorage` with a 400 ms debounce; the top bar shows `Guardando…` / `Guardado` or the error with `Reintentar`. Nothing has a Guardar button.
- **Left index / mobile nav** — one section at a time (`Componentes`, `Brechas`, `Temas`); on desktop a fixed left index also lists the catalog by group with a search field, on phones the sections are chips plus a component picker.

## Stack

| Layer         | Technology                                                                                                                                  |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Runtime       | Bun                                                                                                                                         |
| Language      | TypeScript (strict), React 19, Vite                                                                                                         |
| Design system | [`@wefaber/ui`](https://www.npmjs.com/package/@wefaber/ui) 0.6.1 + [`@wefaber/tokens`](https://www.npmjs.com/package/@wefaber/tokens) 0.2.5 |
| Styling       | Tailwind CSS v4 (`@source` on `@wefaber/ui`, token roles from `@wefaber/tokens/theme.css`)                                                  |
| Icons         | `runeicons-react`                                                                                                                           |
| Motion        | `motion` (`LazyMotion` + `MotionConfig reducedMotion="user"`; `SectionTransition`)                                                          |
| Lint / format | `oxlint`, `oxfmt`                                                                                                                           |
| Testing       | Vitest (`src/lib/*.test.ts`)                                                                                                                |
| Gate          | `@wefaber/audit` (`audit` — AI slop + code quality scores)                                                                                  |

## Scripts

```bash
bun install
bun run dev            # Vite dev server
bun run build          # tsc -b + vite build + prerender (scripts/prerender.ts)
bun run preview        # serve dist/
bun run test           # vitest run
bun run typecheck      # tsc --noEmit
bun run lint           # oxlint
bun run format         # oxfmt
bun run format:check   # oxfmt --check src
bun run audit          # audit . --max-issues 0 --max-slop 15
bun run check          # typecheck + lint + format:check + test + audit
```

`bun run build` prerenders the app into `dist/index.html` (crawlers that run no JavaScript get the real page). The SSR pass loads `@wefaber/ui` TypeScript source, so `vite.config.ts` asks esbuild for the automatic JSX runtime; `vitest.config.ts` is separate because tests run in Node and must not load the dev-only `@wefaber/annotate` plugin.

## Project structure

```
src/
  App.tsx                     # LazyMotion + MotionConfig around AppShell
  index.css                   # Tailwind, azul theme default, @source @wefaber/ui, radius ladder
  entry-server.tsx            # build-time render() for the prerender script
  components/
    AppShell.tsx              # workspace state, theme effect, top bar + index + section transition
    TopBar.tsx                # brand + autosave indicator (Guardando… / Guardado / error)
    NavIndex.tsx              # desktop left index: sections + searchable component catalog
    MobileNav.tsx             # phone chips + component picker
    ThemeSelect.tsx           # theme + mode picker
    SelectField.tsx, Tag.tsx  # styled native select; non-interactive status tag
  features/
    ComponentesSection.tsx    # theme toolbar + workbench
    BrechasSection.tsx        # gap report, "En el kit" vs "Fuera del kit"
    BrechasParts.tsx          # kit list, candidates by priority, audit stats
    TemasSection.tsx          # theme picker, role colors, token sheet
    workbench/
      Workbench.tsx           # header, preview, variations, parts, code, inspector
      PreviewStage.tsx        # live render + measured size + part highlight
      PropsPanel.tsx          # one row per meta prop
      PropControl.tsx         # select / boolean / text / number controls
      CodeBlock.tsx           # code sample + copy with error retry
  catalog/extras.tsx          # local fichas for kit components without a meta
  data/gaps.ts                # audit metadata + candidates (Brechas)
  lib/
    catalog.ts                # registry metas + extras, defaults, examples, search, groups
    catalog-types.ts          # CatalogEntry shape
    theme.ts                  # four token themes (raw CSS) + helpers
    theme-runtime.ts          # applyTheme(): swap stylesheet + mode class
    workspace.ts              # WorkspaceState, defaults, sanitize, load/save
    use-workspace.ts          # state + debounced autosave + status/retry
    use-element-size.ts       # ResizeObserver size of the preview
    snippets.ts               # generic TSX snippet helpers
    kit-snippets.ts           # per-component snippets for kit metas
    styles.ts                 # shared class strings
    clipboard.ts              # clipboard write with a readable error
docs/
  README.md                   # docs index
  auditoria-kit-2026-12-20.md # org component audit: kit vs projects vs candidates
  libraria-project-brief.md   # original project brief (historic)
```

## Adding a component

1. If it is in the kit with a `*.meta.tsx`, bump `@wefaber/ui` and it appears in the catalog from `@wefaber/ui/registry`.
2. If the kit export has no meta yet, add a ficha to `src/catalog/extras.tsx` with `props`, `examples`, `render` and `snippet`, plus its group in `src/lib/catalog.ts`; remove it from `extras.tsx` once the kit ships the meta (ids already present in the registry are filtered out).
3. For new kit components outside the known groups, add a name → group entry to `GROUPS` in `src/lib/catalog.ts`.

## Done checklist

- `bun run check` passes (typecheck, lint, format:check, tests, audit).
- `audit` reports slop 0 and quality 0 issues on `src`.
- Prerender still writes the page: `bun run build` ends with `prerendered: … KB`.
- The screen works at 360 px and 1440 px, in the four themes and both modes, with keyboard and reduced motion.

## License

Private — WeFaber.
