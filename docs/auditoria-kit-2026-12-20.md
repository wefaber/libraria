# Auditoría de componentes — WeFaber kit vs proyectos de la org (2026-12-20)

## Portada

- **Fecha:** 2026-12-20.
- **Alcance:** 141 repos git bajo `E:/Proyectos` escaneados (36 con dependencias `@wefaber/*`, 21 con `@wefaber/ui` — 20 distintos porque `codemode` está duplicado —, 26 con `@wefaber/tokens`, 15 con `@wefaber/orb`). La auditoría previa del 2026-12-15 inspeccionó 49 proyectos con UI React (1.266 archivos de componentes en 45 repos); los 141 incluyen repos sin UI.
- **Cómo se obtuvo:** escaneo automático `kit-audit-scan.ts` (2026-12-20 15:52) que lee `package.json` y detecta imports de `@wefaber/ui` y `@wefaber/tokens` en `.tsx/.jsx`; auditoría detallada del 2026-12-15 (inventario de componentes locales y análisis de candidatos); lectura directa del kit local (`feat/charts`), del PR #64 y de la integración actual de Libraria.
- **Fuentes:** `E:/Proyectos/_scratch/kit-component-audit-2026-12-15.md` (auditoría previa); `E:/Proyectos/_scratch/kit-audit-scan-2026-12-20.txt` y `.json` + `kit-audit-scan.ts` (escaneo de 141 repos); `WeFaber/herramientas/kit/packages/{ui/src/{registry.ts,index.ts},ui/package.json,tokens/package.json,tokens/themes/*.css}`; `WeFaber/productos/Libraria/src/data/gaps.ts` y la integración de Libraria (`package.json`, `src/catalog/extras.tsx`, `src/lib/{catalog,workspace,theme}.ts`, `src/features/{BrechasParts,TemasSection}.tsx`).
- **Salida gemela:** `E:/Proyectos/_scratch/kit-component-audit-2026-12-20.md` (mismo contenido).

| Indicador | Valor |
|---|---|
| Repos escaneados | 141 |
| Repos con `@wefaber/ui` | 21 (20 distintos) |
| Repos con `@wefaber/tokens` | 26 (21 con ui + 5 solo tokens) |
| Repos con `@wefaber/orb` | 15 |
| Al día con ui 0.6.x + tokens 0.2.5 | 3 (Libraria, indice-capital-oriental, ether-care) |
| Componentes `@wefaber/ui` 0.6.1 | 10 con meta en registry + 7 exports sin meta propio (más `MenuItem`/`MenuSeparator` y helpers) |
| Candidatos fuera del kit (A1–A19) | 19 (9 alta, 9 media, 1 baja) |

---

## 1. Resumen ejecutivo y qué integrar al DS y al kit npm

**Estado en una frase:** el kit publicado es `@wefaber/ui` 0.6.1 + `@wefaber/tokens` 0.2.5; la 0.7.0 con charts (PR #64, `feat/charts`, commit `464bd26`) está abierta sin mergear ni publicar, y solo 3 proyectos de la org están al día con el kit.

Hechos que ordenan el trabajo:

- El 0.6.1 ya trae 10 componentes con meta (incluye `Onboarding`, PR #56) y 7 exports sin meta propio (`Textarea`, `Dialog`, `Tile`, `Popover`, `Dock`, `SectionTransition`, `BackToTop`).
- Libraria quedó hoy sobre 0.6.1 + 0.2.5 y cubre la brecha de metas faltantes con 6 fichas locales (sección 7).
- El grueso del UI de la org (jobit, learnit, mindvault, wepanel, arrangeit, OhMyOrg, Novum, marketing) sigue sin depender del kit; casi todos los consumidores de `@wefaber/ui` están en 0.3.x o 0.2.0.
- Nuevos consumidores respecto del 2026-12-15: `sitios/indice-capital-oriental` (al día), `faku-org/ether-care` (ui `^0.6.0`), `faku-org/mychecklist`, `faku-org/cortex`, `faku-org/hades` (config/quality/slop e importa `Onboarding` sin declarar `@wefaber/ui`), `eternum/eternum-board` (ui `^0.3.0`). `apolo-site` y `ether-site` subieron a orb `^0.9.0`.

### Ya publicable en npm (sin diseñar API nueva)

| # | Acción | Por qué | Efecto |
|---|---|---|---|
| 1 | Mergear el PR #64 de `wefaber/kit` y publicar `@wefaber/ui` 0.7.0 + `@wefaber/tokens` 0.3.0 | Charts (`ChartCard`, `CandlestickChart`, `CategoryBar`, `DonutChart`, `FlowChart`, `RadialBars`, `RibbonChart`) ya portados y testeados (`charts.test.tsx`, 210 líneas) | Cubre el viejo A14 (chart frame) y desbloquea migrar `astra-dev`, `slop-report`, `wefaber-status`, `novum-cal`, `jobit` |
| 2 | Agregar metas al registry para `Textarea`, `Tile`, `Dialog`, `Dock`, `SectionTransition`, `BackToTop` y decidir el `Popover` primitivo | Las fichas locales de Libraria ya tienen props, ejemplos y snippets; portarlas a `*.meta.tsx` no cambia la API | El catálogo deja de tener fichas locales; el Studio y wekit-site documentan el 100% de los exports |
| 3 | Subir consumidores con rango compatible: `ether-care` (`ui ^0.6.0` → `^0.6.1`), y los sitios que ya usan orb 0.9.0 (`apolo-site`, `ether-site`) a `ui ^0.6.1` + `tokens ^0.2.5` | El rango `^0.6.0` ya resuelve 0.6.1; apolo y ether solo atrasan ui/tokens | Reduce el drift sin tocar código |

### Requiere diseño de API (orden por impacto, alineado con `gaps.ts`)

| # | Componente | Reach | Evidencia | Decisión de API en una línea |
|---|---|---|---|---|
| 4 | `Select` + `Combobox` | 8+ proyectos | jobit `Select.tsx`/`Combobox.tsx`, codemode, adastra-site, shadcn ×4 | `Select({ label, options, value, onChange, invalid })` con listbox ARIA, flechas, Home/End, Enter/Space y type-ahead; `Combobox` suma búsqueda |
| 5 | `Tabs` / `Segmented` | 8+ proyectos | jobit `Tabs.tsx`, arrangeit, teleprompter, astra-phone, mindvault, shadcn ×2 | `Tabs({ items, value, onChange, variant })` con roving focus sobre `Chip` (`role="tab"` ya soportado) |
| 6 | `Badge` / `Status` | 13+ proyectos | codemode `Status`, wegraph-work `StatusChip`, wefaber-status `StatusDot`, mydefense `StatusTag` | `Badge({ tone, icon, children })` no interactivo, icono + palabras, nunca color solo; `Chip` sigue siendo botón |
| 7 | `Toast` | 8+ proyectos | arrangeit `Toasts`, ohmydiagrams, adastra-site `useToast`, sonner ×3 | `ToastProvider` + `useToast().push({ tone, message, action })` con cola, `aria-live` y acción opcional |
| 8 | `Switch` / `Checkbox` / `Radio` | 6+ proyectos | jobit `Switch.tsx`, arrangeit `Toggle`, ohmyforms, teleprompter, shadcn | `Switch({ label, hint, checked, onChange })` con `aria-describedby`; misma forma para Checkbox y Radio |
| 9 | `Skeleton` / `Loading` / `ErrorState` | 7+ proyectos | codemode `Loading`/`Failure`, jobit `States.tsx`, wepanel `QueryState`, adastra-site | Skeleton estático (sin loop), `Loading` con `role=status`, `ErrorState({ message, onRetry })` |
| 10 | `FormField` | 6+ proyectos | mydefense `FormField.tsx`, wegraph-work `Field.tsx`, arrangeit, adastra-site, shadcn label ×4 | `FormField({ label, hint, error, children })` que genera `id` y `aria-describedby` y envuelve Field/Textarea/Select/Switch |
| 11 | `ConfirmDialog` | 4+ proyectos | jobit `ConfirmDialog.tsx`, txAdmin, findit `Modal`, astra-kit `InputDialog` | `role="alertdialog"`, foco inicial en Cancelar, `onConfirm` |
| 12 | `site` (subpath `@wefaber/site`) | 7+ sitios | `learnit-site`, `we-show`, `wegraph-site` con `src/shared/*` byte-idéntico; ether/jobit/apolo drift | `SiteHeader`, `SiteFooter`, `SectionHeader`, `Page`, `Reveal` sobre tokens y RuneIcons |
| 13 | Mejoras a `EmptyState`, `Field`, `Dialog`, `Tile`, `Dock`, `Popover` **antes** de migrar proyectos | 7+ cada uno | sección 8 | `EmptyState` con icon/title/description/action; `Dialog` con description/footer/side/dismissible; `Tile` con headingLevel/description/footer; `Dock` con label/header/Esc; `Popover` con foco inicial y ancho; `Field` con label/hint/error |

Regla: no pedirle a un proyecto que migre a un componente del kit que hoy tiene menos API que su versión local (Dialog, EmptyState, Tile, Dock, Popover, Button).

---

## 2. Estado actual del kit

### Versiones: npm vs kit local vs PR #64

| Paquete | npm | Kit local (`feat/charts`, `464bd26`) | Nota |
|---|---|---|---|
| `@wefaber/ui` | **0.6.1** | **0.7.0** | 0.7.0 = 0.6.1 + 7 charts con meta; solo en PR #64 (abierto, sin publicar) |
| `@wefaber/tokens` | **0.2.5** | **0.3.0** | 0.3.0 agrega tokens de charts por tema (+17 líneas en azul/forest/teal, +10 en vault); sin publicar |
| `@wefaber/orb` | 0.9.1 (consumido por `ether-care ^0.9.1`) | 0.9.1 | alineado |
| `@wefaber/gitview` | — | 0.2.4 | consumidores en `^0.2.1` / `^0.1.0` |
| `@wefaber/accounts` | — | 0.1.3 | consumidores en `^0.1.1` / `^0.1.0` |
| `@wefaber/embed` | — | 0.1.3 | consumidores en `^0.1.1` / `^0.1.0` |
| `@wefaber/ask` / `@wefaber/audit` | — | 0.1.1 / 0.1.2 | ask sin consumidores; Libraria usa `audit ^0.1.1` |
| `@wefaber/annotate`, `config`, `quality`, `slop` | 0.1.2 / 0.1.3 / 0.2.0 / 0.5.4 | 0.1.2 / 0.1.3 / 0.2.0 / 0.5.4 | alineados; los consumen `indice-capital-oriental` y `hades` (y `project` config) |

"Kit local" es el working tree en `feat/charts`: `git status -sb` da `## feat/charts...origin/feat/charts` y `origin/main..HEAD` tiene un solo commit (`464bd26`). El PR #64 (`gh pr list -R wefaber/kit`) figura **OPEN**.

### `@wefaber/ui` 0.6.1: export, meta y ficha

Registry `./registry` (`packages/ui/src/registry.ts`) en 0.6.1: **10 metas**. En la rama `feat/charts` pasa a **17** (suma los 7 charts).

| Export | Meta en registry 0.6.1 | Ficha local Libraria | Estado |
|---|---|---|---|
| `Aura` (+ `AuraTone`) | sí | — | en kit |
| `Button` | sí | — | en kit |
| `Chip` | sí | — | en kit |
| `EmptyState` | sí | — | en kit (API mínima, ver sección 8) |
| `Field` | sí | — | en kit (solo texto) |
| `FindBar` (+ `useTextFind`, utils de find) | sí | — | en kit |
| `IconButton` | sí | — | en kit |
| `Kbd` (+ `keyCaps`, `isTyping`) | sí | — | en kit |
| `Menu`, `MenuItem`, `MenuSeparator` | sí, con nombre **"Popover"** (el meta dibuja el Menu) | — | en kit; el meta no se llama como el export |
| `Onboarding` (+ helpers `onboarding.ts`) | sí | — | en kit desde 0.6.x (PR #56) |
| `Textarea` | no | ficha local | sin meta propio |
| `Dialog` | no | ficha local | sin meta propio |
| `Tile` | no | ficha local | sin meta propio |
| `Dock` | no | ficha local | sin meta propio |
| `SectionTransition` | no | ficha local | sin meta propio |
| `BackToTop` | no | ficha local | sin meta propio |
| `Popover` primitivo (+ `useClosePopover`, `PopoverTriggerProps`) | no | sin ficha local | sin meta propio; la entrada "Popover" del catálogo es el meta de Menu |
| Helpers: `useDismiss`, `defineMeta`, `defineStudio`, tipos `ComponentMeta`, `PropControl`, `StudioProject` | — | — | utilidades |

### 0.7.0 pendiente (PR #64, rama `feat/charts`)

7 componentes nuevos, todos con meta propio (registry pasaría a 17) y test (`charts.test.tsx`):

| Export | Meta | Origen |
|---|---|---|
| `ChartCard` (+ `ChartKpi`, `ChartLegendRow`) | `charts/ChartCard.meta.tsx` | Ad Astra DS |
| `CandlestickChart` (+ `Candle`) | `charts/CandlestickChart.meta.tsx` | Ad Astra DS |
| `CategoryBar` (+ `CategoryBarItem`) | `charts/CategoryBar.meta.tsx` | Ad Astra DS |
| `DonutChart` (+ `DonutDatum`) | `charts/DonutChart.meta.tsx` | Ad Astra DS |
| `FlowChart` (+ `FlowMarker`, `FlowSeries`) | `charts/FlowChart.meta.tsx` | Ad Astra DS |
| `RadialBars` | `charts/RadialBars.meta.tsx` | Ad Astra DS |
| `RibbonChart` (+ `RibbonGroup`) | `charts/RibbonChart.meta.tsx` | Ad Astra DS |
| Helpers `SERIES_COLORS`, `seriesColor` (`charts/util.ts`) | — | — |

El catálogo de Libraria ya tiene grupo "Datos" y snippets para los 7 charts, pero solo se ven cuando la dependencia resuelve a una versión publicada que los exporte (hoy `package.json` pinea `0.6.1` exacta, así que no aparecen hasta publicar 0.7.0).

### Tokens y temas

`@wefaber/tokens` 0.2.5 trae 4 temas, un archivo por producto en `packages/tokens/themes/`:

| Tema | Producto | Modos | Modo por defecto | Archivo |
|---|---|---|---|---|
| Azul | JobIt | claro y oscuro | claro | `themes/azul.css` |
| Forest | WePanel | oscuro y claro | oscuro | `themes/forest.css` |
| Teal | LearnIt | claro y oscuro | claro | `themes/teal.css` |
| Vault | MindVault | solo claro | claro | `themes/vault.css` |

Modo por `.dark` / `[data-theme="dark"]` (y `.light` / `[data-theme="light"]` donde el tema es oscuro por defecto) sobre `:root`, con `color-scheme` incluido. Los roles que usan los componentes del kit: `--bg`, `--surface`, `--surface-2`, `--surface-3`, `--border`, `--text`, `--text-muted`, `--accent`, `--on-accent`, `--danger`, `--warning`, `--success`, `--review`.

### Paquetes laterales `@wefaber/*`

- `@wefaber/codemode`, `codemode-mcp`, `codemode-cli`, `codemode-sandbox-quickjs`: 5 repos consumidores (`dash`, `mail`, `mychecklist`, `ohmymail`, `eternum-board`) además de los 2 clones del monorepo. Fuera del alcance del kit UI.
- `@wefaber/config` (8 repos), `quality` (2), `slop` (2), `annotate` (1): adoptados primero por `indice-capital-oriental` y `hades`.
- `@wefaber/ask`: sin consumidores.

---

## 3. Matriz de proyectos

Estado según versión pineada contra npm de hoy (ui 0.6.1, tokens 0.2.5). "Al día" = `^0.6.1`/`0.6.1` + `^0.2.5`/`0.2.5`. Solo proyectos con alguna dependencia `@wefaber/*` o `@adastrarp/ui`; los demás no usan el kit.

| Proyecto | Paquete(s) | Versiones | Estado |
|---|---|---|---|
| **WeFaber** | | | |
| `productos/Libraria` | root | ui `0.6.1`, tokens `0.2.5` | **Al día** |
| `sitios/indice-capital-oriental` | root | ui `^0.6.1`, tokens `^0.2.5`, annotate `^0.1.2`, config `^0.1.3`, quality `^0.2.0`, slop `^0.5.4` | **Al día** |
| `sitios/apolo-site` | root | ui `^0.3.2`, tokens `^0.2.1`, orb `^0.9.0` | Atrasado (orb al día) |
| `sitios/ether-site` | root | ui `^0.3.2`, tokens `^0.2.1`, orb `^0.9.0` | Atrasado (orb al día) |
| `findit`; `herramientas/slop-report` | root | ui `^0.3.4`, tokens `^0.2.3` (findit además orb `^0.7.2`) | Atrasado |
| `productos/mydefense` | root | ui `^0.3.2`, tokens `^0.2.1`, accounts `^0.1.1`, embed `^0.1.1` | Atrasado |
| `codemode` / `herramientas/codemode` | `apps/panel` | ui `^0.3.2`, tokens `^0.2.1` (+ paquetes workspace) | Atrasado (2 clones) |
| `gravida-devpanel`; `herramientas/tabula` | root | ui `^0.3.1`, tokens `^0.2.1`, orb `^0.5.1`, gitview `^0.2.1` | Atrasado (misma familia) |
| `sitios/wekit-site` | root | ui `^0.3.1`, tokens `^0.2.1`, orb `^0.5.1`, gitview `^0.2.1`, embed `^0.1.0`, config `^0.1.0` | Atrasado (es el catálogo) |
| `sitios/colectivo-site` | root | ui `^0.3.0`, tokens `^0.2.0`, orb `^0.1.0`, config `^0.1.0` | Muy atrasado |
| `eternum/eternum-board` | root | ui `^0.3.0`, tokens `^0.2.0`, orb `^0.1.0`, gitview `^0.1.0`, codemode `^0.3.1` | Muy atrasado |
| `sitios/jobit-site`, `learnit-site`, `we-show`, `wegraph-site` | root | ui `^0.2.0`, tokens `^0.1.0` | Muy atrasado (4) |
| `herramientas/cdn-panel` | `web/` | tokens `^0.1.0`, orb `^0.1.0` | Muy atrasado (sin ui) |
| **faku-org** | | | |
| `ether-care` | root | ui `^0.6.0`, tokens `^0.2.5`, orb `^0.9.1` | **Al día** (`^0.6.0` resuelve 0.6.1) |
| `cortex` | root | ui `^0.3.2`, tokens `^0.2.1` | Atrasado |
| `mychecklist` | root | ui `^0.3.0`, tokens `^0.2.0`, config `^0.1.0` (+ codemode `^0.4.0`) | Atrasado |
| `VoiceTalk` (orb `^0.9.0`); `mdstories`; `mymarkdown`; `ohmyfiles` | root | tokens `^0.2.1`, `^0.2.3`, `^0.2.0`, `^0.2.0` | Solo tokens, atrasados |
| `learnit` | root + `api/` | accounts `^0.1.0` (×2) | Solo accounts, atrasado; UI shadcn |
| `hades` | root | config `^0.1.3`, quality `^0.2.0`, slop `^0.5.4`; importa `Onboarding` de `@wefaber/ui` | Dependencia fantasma: declarar `@wefaber/ui` |
| `dash`, `mail`, `ohmymail` | root | codemode `^0.4.0`/`0.3.1`, codemode-mcp, sandbox | Solo paquetes codemode |
| `ether-showcase`, `stream-panel` | root | orb `^0.2.0`, config `^0.1.0` | Muy atrasado (orb) |
| **Astra / otros** | | | |
| `Astra/adastra-site` (pin `0.7.0` + accounts `^0.1.1`); `Astra/astra-dev` (orb `^0.7.0` + embed `^0.1.1`) | root + `server/` | orb 0.7.x, accounts/embed `^0.1.1` | Atrasado; sin ui/tokens |
| `Astra/astra-phone`, `Astra/astra-ui` | root | `@adastrarp/ui ^0.1.0` | Kit paralelo de Astra, no es `@wefaber/ui` |
| `_tools/project` | root | config `^0.1.3` | Al día (config) |

**Totales:** 36 repos con `@wefaber/*` (más 2 con `@adastrarp/ui`, que son otro kit): 3 al día con ui 0.6.x (Libraria e indice-capital-oriental en 0.6.1, ether-care en `^0.6.0`); 21 con `@wefaber/ui`; 26 con tokens (21 + 5 solo tokens); 15 con orb; 10 solo con paquetes laterales (config/quality/slop/annotate/codemode/accounts/embed).

Nuevos respecto del 2026-12-15: `indice-capital-oriental`, `ether-care`, `mychecklist`, `cortex`, `hades`, `eternum-board` (este último figuraba como omitido en la previa), `mdstories`, `mymarkdown`, `ohmyfiles`, `dash`, `mail`, `ohmymail`, `_tools/project`. Cambios: `apolo-site` y `ether-site` orb `^0.7.0` → `^0.9.0`; `Libraria` pasó de "no usa kit" a ui 0.6.1 + tokens 0.2.5.

Proyectos con UI React que **no** usan el kit (auditoría previa): `jobit`, `mindvault`, `wepanel`, `arrangeit`, `Musik`, `ether-panel`, `hive`, `ui-lab`, `wefaber-status`, `wefaber-teleprompter`, `wegraph-work`, `wedash`, `astra-kit`, `txAdmin`, `OhMyOrg/*` (8), `Novum/novum`, `novum-cal`, `sitios/wefaber`, `talentum-web`.

---

## 4. Componentes por proyecto vs kit: inventario resumido

Reusa el inventario de la auditoría 2026-12-15 y lo cruza con lo que hoy está en el kit (0.6.1 + PR #64). "—" = nada relevante.

| Proyecto | Locales reutilizables (2026-12-15) | Ya en kit | Fuera del kit |
|---|---|---|---|
| `jobit` | `Select`, `Combobox`, `Tabs`, `Switch`, `ConfirmDialog`, `Confirm`, `Aura`/`AuraSpark`, `ShareMenu`, `Embed`, `FadeUp`, `JobListSkeleton`/`ErrorState`, `PageHeader`, `SiteFooter`, `BrandLockup` | Button, Chip, Field/Textarea, Dialog (base), EmptyState (base), Tile, Kbd, IconButton, Aura (otro significado) | A1, A2, A5, A8, A6, A16, A3, A4, AuraSpark (mejora de Aura) |
| `learnit` | shadcn `button`/`card`/`input`/`separator`, `ToasterWrapper` (sonner), `DataTable`, `Sidebar` | — | A4, A13, Tile/Card, A7 |
| `mindvault` | `concept.tsx` (`AppBar`, `Sheet`, `ChipGroup`, `StateIcon`, `ValenceSlider`), `SyncBadge`, `IntensityChart`, `WeekStrip` | — | A10, A3, A2, A14 |
| `wepanel` | `Button`, `Tile`, `Kbd` (copias verbatim del kit), `HelpDialog`, `QueryState`, `Markdown`, `SpaceDot`, `LabelChip`, `ItemDock`, `Shell`, `CommandHub` | Button, Tile, Kbd (copias locales) | A6, A17, A10, A3, A8 |
| `codemode` ×2 | `ui.tsx` (`Status`, `Mono`, `Stat`, `Loading`, `Failure`, `Empty`, `Bar`, `Select`, `Label`, `Missing`) | Button, Chip, Field, EmptyState, Dialog, Dock, Tile, BackToTop, SectionTransition, IconButton | A3, A6, A1, A7 |
| `findit` | `Modal` (wrapper sobre Dialog que agrega `subtitle`) | Button, Chip, EmptyState, IconButton, Kbd, Field, Textarea, Dialog, Menu | Mejora de Dialog (`description`) en vez de wrapper |
| `gravida-devpanel` / `tabula` | `Loader`, `SectionBoundary`, `PrefsControls`, `Shortcuts`, `RowDock` | Button, Chip, Tile, Dialog, Dock, EmptyState, Field, IconButton, Kbd, Menu, Popover, BackToTop, SectionTransition, Textarea | A6, A15, A16 |
| `mydefense` | `FormField`, `IssueSummary`, `VisibilityField`, `StatusTag`, `PathChips`, `Fold`, `Lead`, `Note`, `Empty`, `TabView` | Button, Chip, Field, Textarea, Dialog, BackToTop, SectionTransition | A7, A3, A19, A2 |
| `arrangeit` | `ui.tsx` (`Button`, `IconButton`, `Panel`, `SectionTitle`, `StatusDot`, `Hint`, `Segmented`, `Toggle`, `Field`, `TextInput`, `EmptyState`), `Toasts`, `TopBar`, `Sidebar` | — | A4, A2, A3, A5, A7, A11 |
| `Libraria` | (antes) `base/Button`, `App.tsx` inline (Input, Card, Badge, Avatar, Accordion, Tabs, Dialog, Form…), `ColorConfig`, `TypographyConfig`, `GlassSlider`, `ThemeProvider` | **Todo el chrome con kit 0.6.1**: Button, Chip, Field, Textarea, Tile, EmptyState, IconButton, Dialog, Dock, SectionTransition, BackToTop; 6 fichas locales para exports sin meta | Reemplazados; ya no hay primitives propios |
| `cdn-panel` | shadcn: `badge`, `button`, `card`, `dialog`, `dropdown-menu` (15 exports), `input`, `label`, `select`, `separator`, `skeleton`, `sonner`, `tooltip` | — | A1–A7, A11–A13; extender Menu (submenús) |
| `slop-report` | `ScoreRing`, `CategoryBars`, `ShowMore`, `TellTable`, `SourcePanel`, `ExportBar` | Button, Tile, EmptyState, Field | A14 (ScoreRing/CategoryBars → ChartCard/`CategoryBar` 0.7.0), A19, A13 |
| `ether-panel` | `BackToTop` (texto, dock-aware), `Dock` (detalle de run), `StatusBadge`, `FilterBar`, `Shortcuts`, `Header` | — | BackToTop ya tiene `label`/`right` en 0.6.x; Dock necesita header/close/Esc; A3, A2 |
| `wefaber-status` | `StatusDot` (pulso), `ServiceCard`, `UptimeBar`, `LatencyBars`, `Incidents` | — | A3, A14, A19, charts (0.7.0) |
| `wefaber-teleprompter` | `Group`, `Segmented`, `Range`, `Toggle`, `Drawer`, `Panels`, `Stage`/`Progress`, `HintPill`, `Notes` | — | A2, A5, A18, A10, A14 |
| `hive` | `ui.tsx` (`Segmented`, `Slider`, `SaveState`, `SvgString`, `Tile`, `Sizes`, `Legend`, `Lead`, `Note`, `Stat`), `lightbox` | — | A2, A18, A6, charts |
| `wegraph-work` | atoms `Badge`/`Bar`/`Button`/`IconButton`/`Pill`, molecules `Card`/`Empty`/`Field`/`Notice`/`SectionHeader`/`StatusChip`, tablas | — | A3, A14, A7, A17, A13 |
| `OhMyOrg/*` | ohmydiagrams `Skeleton`/`ProgressBar`/`Toasts`/`ThemeButton`; ohmyforms `Button`/`Input`/`Toggle`; ohmygantt shadcn; ohmymail `ToastList`; ohmygrid `SkeletonCell`/`BannerCell`; ohmycharts `BurndownChart` | — | A6, A14, A4, A15, A5, A3, A1 |
| `novum-cal` | shadcn (16 archivos: alert, badge, button, card, chart, checkbox, collapsible, input, label, progress, select, separator, sonner, table, tabs, textarea), `ThemeToggle`, `NumberField` | — | A1–A7, A14, A15, A18, A19 |
| `astra-dev` | `BackToTop`, `PageHeader`, `CommandPalette`, `Kbd`/`Shortcut`, `Breadcrumbs`, `chart/shared.tsx` (`Swatch`, `Legend`, `Tooltip`, `DataTable`, `ChartCard`) | ChartCard/`Legend` cubierto por 0.7.0 | A11, A16, A13, `Shortcut` |
| `astra-phone` | `Sheet`, `Banner`/`Toast`, `Tabbar`, `Segmented`, `ThemeToggle` | — | A10, A4, A2, A15 |
| `adastra-site` | `primitives.tsx` (Button, Tag, TierBadge, Card, Alert, Field), `Stepper`, `Dialog` (side/footer), `Page`/`PageHeader`/`EmptyState`, `Reading` (Toc, SearchBar, ListSkeleton), `admin/controls.tsx`, `frame.tsx` (Skeleton, LoadError, NotFoundState), `ToastProvider`, `Avatar`/`IdentityMenu`, `SiteHeader`/`SiteFooter` | — | A1–A4, A6–A8, A9, A10, A12, A16–A18 |
| `astra-kit` (`@adastrarp/ui`) / `txAdmin` | kit paralelo (Button, Chip, Field, Dialog, fields, Progress, Alert, Notifications) / shadcn vendorizado (25 archivos) + `ConfirmDialog`, `PromptDialog`, `PageHeader` | — | No migrar (arquitectura / fork upstream) |
| `ui-lab` | `ThemeToggle`, `AppShell`, `SideIndex` (índice izquierdo), `SectionView`, `TokenFoundation` | — | A15; `SideIndex` es patrón de navegación |
| `sitios/*` marketing | `src/shared/*`: Nav, Footer, SectionHeader, Page, Reveal, Atmosphere, Shot, i18n; variantes en apolo, colectivo, wefaber, wekit-site, talentum-web | — | A9 (site shell) |
| `eternum-board`, `ether-care`, `mychecklist`, `cortex`, `hades` | sin inventario previo (no estaban en la auditoría 2026-12-15) | consumen kit 0.3.x/0.6.x | relevar en la próxima pasada |

---

## 5. Brechas: candidatos fuera del kit (A1–A19)

Alineado con `GAP_CANDIDATES` de `Libraria/src/data/gaps.ts` (19 candidatos: 9 alta, 9 media, 1 baja). Renumerado en el orden de `gaps.ts`; el viejo A14 (chart frame) queda cubierto por `ChartCard` + helpers en el PR #64 (0.7.0) y sale de la lista. El viejo A21 (`Kbd`) ya está en el kit.

| # | Candidato | Prioridad | Reach | Dónde | Propuesta de API (una línea) |
|---|---|---|---|---|---|
| A1 | Select / Combobox | alta | 8+ proyectos | jobit (`Select.tsx`, `Combobox.tsx`), codemode, adastra-site, shadcn en cdn-panel, ohmygantt, novum-cal, txAdmin | `Select({ label, options, value, onChange, invalid })` con listbox ARIA, flechas, Home/End, Enter/Space y type-ahead; `Combobox` suma búsqueda |
| A2 | Tabs / Segmented | alta | 8+ proyectos | jobit `Tabs.tsx`, arrangeit, wefaber-teleprompter, astra-phone, mindvault, shadcn en novum-cal y txAdmin | `Tabs({ items, value, onChange, variant: "tabs" \| "segmented" })` con tablist o radiogroup, foco roving, flechas y Home/End sobre Chip |
| A3 | Badge / Status | alta | 13+ proyectos | codemode `Status`, wegraph-work `StatusChip`/`Pill`, ether-panel `StatusBadge`, wefaber-status `StatusDot`, mydefense `StatusTag`, shadcn `badge` | `Badge({ tone, icon, children })` no interactivo, icono + palabras, nunca color solo |
| A4 | Toast / Notificación | alta | 8+ proyectos | arrangeit `Toasts`, ohmydiagrams `Toasts`, adastra-site `useToast`, sonner en learnit, cdn-panel y novum-cal, txAdmin `TxToaster` | `ToastProvider` + `useToast().push({ tone, message, action })` con cola, región `aria-live` y acción opcional (Reintentar) |
| A5 | Switch / Checkbox / Radio | alta | 6+ proyectos | jobit `Switch.tsx`, arrangeit `Toggle`, ohmyforms `Toggle`, wefaber-teleprompter `Toggle`, shadcn checkbox | `Switch({ label, hint, checked, onChange })` con `aria-describedby`; Checkbox y Radio con la misma forma y foco visible |
| A6 | Skeleton / Loading / ErrorState | alta | 7+ proyectos | codemode `Loading`/`Failure`, jobit `States.tsx`, ohmydiagrams `Skeleton`, adastra-site `Skeleton`/`LoadError`, wepanel `QueryState` | Skeleton estático (sin loop), `Loading` con `role=status`, `ErrorState({ message, onRetry })` con acción siguiente |
| A7 | FormField (label + hint + error) | alta | 6+ proyectos | mydefense `FormField.tsx`, wegraph-work `Field.tsx`, arrangeit, adastra-site, shadcn label en 4 repos | `FormField({ label, hint, error, children })` que genera `id` y `aria-describedby` y envuelve Field, Textarea, Select o Switch |
| A8 | ConfirmDialog / AlertDialog | alta | 4+ proyectos | jobit `ConfirmDialog.tsx`, txAdmin, findit `Modal`, astra-kit `InputDialog` | `ConfirmDialog({ open, title, description, confirmLabel, onConfirm })` con `role=alertdialog` y foco inicial en Cancelar |
| A9 | Site shell (Nav, Footer, SectionHeader, Page, Reveal) | alta | 7+ sitios | learnit-site, we-show y wegraph-site con `src/shared/*` idéntico; ether-site, jobit-site y apolo-site como variantes | Subpath `@wefaber/site`: `SiteHeader`, `SiteFooter`, `SectionHeader`, `Page`, `Reveal` sobre tokens y RuneIcons |
| A10 | Sheet / Drawer | media | 5+ proyectos | astra-phone `Sheet`, adastra-site `Dialog side=right`, mindvault `Sheet`, wefaber-teleprompter `Drawer`, wepanel `ItemDock`, txAdmin sheet | `Dialog side="right" \| "bottom"` o `Sheet({ side, open, onClose })` con trampa de foco, Esc y retorno de foco |
| A11 | Tooltip | media | 5+ proyectos | shadcn en cdn-panel, ohmygantt y txAdmin; arrangeit `Hint`; astra-dev `Tooltip`; txAdmin `HelpTooltip` | `Tooltip({ label, children })` con `role=tooltip`, teclado y descarte por toque; IconButton hoy solo tiene `title` |
| A12 | Avatar | media | 4 proyectos | adastra-site `IdentityMenu`, shadcn avatar en ohmygantt y txAdmin, el Avatar viejo de Libraria | `Avatar({ src, alt, initials, size })` con fallback de iniciales |
| A13 | Table primitives | media | 6+ proyectos | learnit `DataTable`, slop-report `TellTable`, wegraph-work `StatsTable`/`SummaryTable`, shadcn table en novum-cal y txAdmin | `Table`, `TableHead`, `TableRow` con `tabular-nums` y alineación; las tablas de datos quedan en cada app |
| A14 | Progress / Meter | media | 6+ proyectos | astra-kit `Progress`, ohmydiagrams `ProgressBar`, novum-cal progress, wefaber-teleprompter `Progress`, slop-report `ScoreRing` | `Progress({ value, max, label })` con `role=progressbar`, `aria-valuenow` y valor numérico visible |
| A15 | ThemeToggle / ThemeProvider | media | 6+ proyectos | colectivo-site, ui-lab, astra-phone, novum-cal, txAdmin, wekit-site; Libraria tenía su `ThemeProvider` | `ThemeProvider` + `ThemeToggle` sobre los temas de `@wefaber/tokens`: `color-scheme`, localStorage, tema del sistema, pintado antes del primer render |
| A16 | PageHeader | media | 5+ proyectos | jobit `PageHeader.tsx`, adastra-site `Page`, astra-dev `PageHeader`, txAdmin page-header, wefaber-status | `PageHeader({ title, lead, back, actions })` con foco en el `h1` al navegar |
| A17 | Inline Alert / Banner | media | 5+ proyectos | astra-kit `Alert`, adastra-site `Alert`, shadcn alert, codemode `Failure`, astra-phone `Banner` | `Alert({ tone, icon, title, children, action })` con `role=status` o `role=alert` según urgencia |
| A18 | NumberField / Range / ColorField / Date | media | 4–5 proyectos | astra-kit `fields.tsx`, adastra-site `controls.tsx`, novum-cal `NumberField`, hive `Slider`, wefaber-teleprompter `Range` | `NumberField` y `SliderField` sobre Field con etiqueta, error y valor `tabular-nums`; el resto por composición |
| A19 | Accordion / Collapsible | baja | 5 proyectos | novum-cal collapsible, mydefense `Fold`, slop-report `ShowMore`, wefaber-status `Incidents`, el Accordion viejo de Libraria | `Collapsible({ trigger, children })` con `aria-expanded` y `aria-controls`, una sola variante, sin animación de altura |

---

## 6. Componentes del kit sin meta o con ficha local (los 7)

| Export | Meta en 0.6.1 | Ficha local Libraria | Qué falta |
|---|---|---|---|
| `Textarea` | no | sí: `placeholder`, `invalid`, `disabled`; ejemplos Vacío / Inválido / Deshabilitado | Meta en registry (`Field.tsx` ya exporta Textarea); documentar altura/densidad y relación con Field/FormField |
| `Tile` | no | sí: `title`, `inset`, `children`; ejemplos Tarjeta / Inset | Meta en registry; deuda de API: `title` siempre es `<h2>` fijo, sin `headingLevel`/`as`, sin `description`/`footer` |
| `Dialog` | no | sí: `open`, `title`, `closeLabel`, `glass`, `children`; ejemplos Abierto / Glass / Cerrado | Meta en registry; API: `description` (`aria-describedby`), `footer`, `side`, `dismissible`, `initialFocus` (Cancelar en destructivos) |
| `Popover` (primitivo) | no | **no tiene** (la entrada "Popover" del catálogo es el meta de `Menu`, `Menu.meta.tsx:12`) | Decidir si el meta mantiene el nombre "Popover" o pasa a "Menu" y se agrega ficha del Popover genérico (`label`, `glass`, `align`, `trigger`, `panel`) |
| `Dock` | no | sí: `open`, `width`, `children`; ejemplos Cerrado / Abierto | Meta en registry; API: `label`/`aria-label`, header y cierre opcionales, Esc y retorno de foco (hoy es un `m.aside` desnudo) |
| `SectionTransition` | no | sí: `lift`, `from`, `to`; ejemplos Con elevación / Solo opacidad | Meta en registry; ya documenta 200 ms, `lift` y movimiento reducido |
| `BackToTop` | no | sí, estática: `label`; ejemplos Español / Inglés | Meta en registry; la ficha adorna un botón estático en vez de renderizar el export; sumar `threshold` y respeto a `prefers-reduced-motion` |

Efecto neto en el catálogo de Libraria: 10 metas del kit + 6 fichas locales = 16 entradas (sección 9).

---

## 7. Mejoras al kit existente

Condensado de la sección C del 2026-12-15, contrastado con el árbol actual del kit (rama `feat/charts`, que en estos archivos coincide con 0.6.1 salvo lo indicado).

| Componente | Problema (evidencia) | Cambio sugerido | Estado hoy |
|---|---|---|---|
| `Button` | Sin `sm`, `loading`/`aria-busy`, `asChild`/anchor; vocabulario de variantes divergente (`quiet`, `tonal`) | Agregar `sm`, `loading` y `ButtonLink`/`asChild`; documentar mapa de variantes | Sigue: `md`/`lg`, variantes primary/secondary/ghost/danger (`Button.tsx:3-13`) |
| `Chip` | Solo botón; sin variante no interactiva ni tono; `role="tab"` sin tablist | `Tabs` sobre Chip, o `Badge` aparte para estado | Sigue: button con `selected` → `aria-pressed`/`aria-selected` |
| `Field` / `Textarea` | Sin label/hint/error/`aria-describedby` ni ids; solo texto | `FormField` con label/hint/error; variantes Select/Checkbox/Switch | Sigue: Field marca `invalid` y nada más |
| `Dialog` | Sin `description`, `footer`, `side`, `dismissible`; backdrop siempre cierra; foco inicial en el botón de cierre | `description`, `footer`/`actions`, `side="center"\|"right"\|"bottom"`, `dismissible`, `initialFocus`; luego `ConfirmDialog` | Sigue (ahora sobre `<dialog>` nativo con `showModal`, `aria-labelledby`); backdrop cierra en `onClick` |
| `EmptyState` | Solo `children`, sin icon/title/description/action; sin Skeleton/ErrorState | Props `icon`, `title`, `description`, `action`; Skeleton/Loading/ErrorState | Sigue: caja punteada con `children` |
| `IconButton` | Solo `secondary`/`ghost`, `md`/`lg`; sin `active` (`aria-pressed`), `danger`, `sm` | `active`/`pressed`, `danger`, `sm` | Sigue (`IconButton.tsx:3-11`) |
| `Tile` | Encabezado siempre `<h2>`, sin `headingLevel`/`as`, `description` ni `footer` | `headingLevel`, `description`, `footer` | Sigue (`Tile.tsx:38` `<h2>` fijo); sí tiene `actions`, `inset`, `id` |
| `Dock` | `m.aside` sin `aria-label`, header, cierre, foco ni Esc; `width` numérico obligatorio | `label`, header/cierre opcionales, Esc + retorno de foco | Sigue (`Dock.tsx:10-36`) |
| `Popover` | Sin transferencia de foco al panel; solo `align start\|end`; sin ancho/collision | Foco inicial, `matchTriggerWidth`/ancho, colisión | Parcial: ya tiene `label`, `glass`, `align`, `trigger` render-prop y `panel` role/onKeyDown; falta foco y tamaño |
| `Menu` | Sin submenús, grupos/labels, radio items ni type-ahead | Type-ahead + grupos antes de pedir migración de `cdn-panel` | No reverificado en esta corrida |
| `BackToTop` | `threshold` fijo en 240 px; `behavior:"smooth"` ignora `prefers-reduced-motion`; sin modo texto | `threshold`, chequeo `matchMedia`, `children`/label visible | Parcial: ya tiene `label` y `right`; siguen 240 px fijos y smooth sin reduced-motion (`BackToTop.tsx:28,34`) |
| `Aura` | Colisión de nombre con el Aura de jobit (superficie con `on`/`busy`/`intro`); sin `AuraSpark` | Decidir significado canónico; exponer `AuraSpark` o renombrar | Sigue (no reverificado) |
| `Kbd` | Sin `Shortcut` (astra-dev tiene `Kbd` + `Shortcut`) | Agregar `Shortcut` o documentar composición | No reverificado |
| Catálogo `wekit-site` | Pineado a versiones viejas: ui `^0.3.1`, orb `^0.5.1`, tokens `^0.2.1`, gitview `^0.2.1`, embed `^0.1.0`, config `^0.1.0` | Subir deps, regenerar versiones, sumar metas nuevos | Confirmado en el escaneo 2026-12-20 |
| Kit paralelo Astra | `@adastrarp/ui` reimplementa Button, Chip, Field, IconButton, Kbd, Dialog, fields, Progress, Alert, Notifications | Decisión de arquitectura: skin sobre `@wefaber/ui` o fork explícito | Sin cambio |

---

## 8. Plan de adopción / migración sugerido

| Ola | Proyectos | Acción | Requiere |
|---|---|---|---|
| 0. Publicar | wefaber/kit PR #64 | Mergear, publicar `ui 0.7.0` + `tokens 0.3.0`; después PR de metas faltantes (6 + Popover) y publicar 0.7.x | Revisión de Faku |
| 1. Sitios | `indice-capital-oriental`, `Libraria` (listos); `ether-care` (`^0.6.0` → `^0.6.1`); `apolo-site`, `ether-site` (orb ya en 0.9.0 → ui `^0.6.1`, tokens `^0.2.5`) | Bump de versiones, sin refactor | Nada |
| 1b. Sitios atrasados | `wekit-site` (catálogo: subir todo), `colectivo-site`, `jobit-site`, `learnit-site`, `we-show`, `wegraph-site` | Primero bump a 0.6.1/0.2.5; el cambio de `src/shared/*` a site shell va cuando exista A9 | A9 para el refactor; bump ya |
| 2. wepanel | `wepanel` | Eliminar copias verbatim de Button/Tile/Kbd e importar del kit; migrar `QueryState`/`LabelChip` después | Button `sm`/`loading`, Tile `headingLevel`/`description`, A6, A3 |
| 3. Familia devpanel | `tabula` + `gravida-devpanel` (mismo PR) | ui `^0.3.1` → `^0.6.1`, tokens `^0.2.1` → `^0.2.5`, orb `^0.5.1` → `^0.9.1`, gitview `^0.2.1` → `^0.2.4`; unificar el código duplicado entre ambos | Publicar 0.7.0 si además quieren charts |
| 4. Consumidores ui 0.3.x | `findit`, `slop-report`, `mydefense`, `codemode` (dedupe de los 2 clones primero), `cortex`, `mychecklist`, `eternum-board` | Bump a `ui ^0.6.1` + `tokens ^0.2.5`; simplificar `findit/Modal` cuando Dialog tenga `description` | Nada para el bump; mejoras de Dialog para simplificar |
| 5. Solo tokens / laterales | `VoiceTalk`, `mdstories`, `mymarkdown`, `ohmyfiles`, `cdn-panel`, `hades` (declarar `@wefaber/ui` y pinear `^0.6.1`), `ether-showcase`, `stream-panel`, `adastra-site`/`astra-dev` (orb `0.7.0` → `^0.9.1`, accounts/embed al día) | Bumps de versión; `hades` además declara la dependencia que ya importa | Nada |
| 6. Donantes | `jobit` (Select, Tabs, Switch, ConfirmDialog), `adastra-site` (Dialog side/footer, Alert, field wrappers), `mydefense` (FormField), `arrangeit`/`ohmydiagrams` (Toasts), `astra-phone` (Sheet) | Portar el código a `@wefaber/ui` con diseño de API (sección 1); recién después migrar el donante | A1–A8, A10, A17, A18 |

**Qué no migrar:**

- shadcn/Radix vendorizado (`cdn-panel`, `ohmygantt`, `novum-cal`, `learnit`): son consumidores de componentes shadcn; migrar solo si el kit iguala la API (recién con Select, Tabs, Toast, Tooltip, Badge, Skeleton). `cdn-panel` además necesita submenús en Menu.
- `astra-kit` / `@adastrarp/ui` (`astra-kit`, `astra-ui`, `astra-phone`): kit paralelo con sus propios tokens; es decisión de arquitectura, no migración.
- `txAdmin`: fork upstream con shadcn vendorizado; no tocar.
- `herramientas/excalidraw`: upstream vendorizado; fuera de alcance.
- `jobit`, `mindvault`, `arrangeit`, `learnit`: tienen tokens/paletas propias; no pedir migración hasta que existan los componentes que hoy usan (son donantes, no receptores).

---

## 9. Integración en Libraria (2026-12-20)

Libraria pasó de workbench con primitives propios (`base/Button`, `ThemeContext`, `ColorConfig`, etc., borrados en el working tree) a workbench del kit:

| Pieza | Estado |
|---|---|
| Dependencias | `@wefaber/ui 0.6.1` + `@wefaber/tokens 0.2.5` exactas en `package.json`; `runeicons-react 0.1.1`, `motion ^14.1.0`, React 19; dev: `@wefaber/annotate ^0.2.0`, `@wefaber/audit ^0.1.1`; `bun.lock` confirma `@wefaber/ui@0.6.1` y `@wefaber/tokens@0.2.5` |
| Catálogo (`src/lib/catalog.ts`) | `CATALOG = metas de @wefaber/ui/registry + EXTRAS` (fichas locales sin duplicar ids). 16 entradas: 10 metas del kit + 6 fichas locales (`Textarea`, `Tile`, `Dialog`, `Dock`, `SectionTransition`, `BackToTop`). Agrupado en Acciones, Formularios, Superficies, Overlays, Estructura, Búsqueda, Datos (estos dos últimos se llenan con 0.7.0/FindBar). Búsqueda por nombre/grupo/descripción |
| Qué permite editar | Por componente: props tipadas con controles (`text`, `boolean`, `number`, select) con defaults; `props` editadas por componente y `example` (variación elegida) persistidos en `localStorage` (`libraria.workspace.v2`), con autosave debounced (400 ms) y estado Guardando… / Guardado / error con reintento (`use-workspace.ts`). Sanitización del workspace guardado (`sanitizeWorkspace`) |
| Variaciones | Cada ficha trae `examples` (p. ej. Dialog: Abierto / Glass / Cerrado; Textarea: Vacío / Inválido / Deshabilitado; Tile: Tarjeta / Inset; Dock: Cerrado / Abierto; BackToTop: Español / Inglés); editar una prop a mano pasa a "ajustes propios" (`activeExample`) |
| PoC TSX | Cada entrada genera snippet TSX copiable: `buildKitSnippet` para metas del kit (`kit-snippets.ts`, con `IconButton` + RuneIcons, `FindBar`, etc.) y snippets propios de las fichas locales (`extras.tsx`); `CodeBlock` + portapapeles |
| Chrome | AppShell con `TopBar`, `NavIndex` (índice fijo a la izquierda; `MobileNav` en teléfono), una sección a la vez, `SectionTransition` entre secciones, `BackToTop`; controles con `Button`, `IconButton`, `Chip`, `Field`, `EmptyState`, `Tile`, `Dialog`, `Dock` del kit; 17 archivos importan `@wefaber/ui` (20 imports); 0 hex `#rrggbb` crudos en `src` (solo tokens) |
| Sección Brechas | `BrechasParts.tsx` + `gaps.ts`: resumen con "En el catálogo" (16), "Fichas de @wefaber/ui 0.6.1" (10), "Fichas locales" (6), "Candidatos fuera del kit" (19); lista de componentes con origen ("Meta del kit" / "Ficha local") y candidatos A1–A19 agrupados por prioridad (alta / media / baja) con reach, dónde y propuesta; aviso de que 0.7.0 (charts + tokens 0.3.0) está en el PR #64 sin publicar |
| Sección Temas | `TemasSection.tsx`: selector de los 4 temas de `@wefaber/tokens` (Azul/JobIt, Forest/WePanel, Teal/LearnIt, Vault/MindVault) con modo cuando el tema lo soporta (`supportsMode`), 13 roles de color en vivo (`--bg` … `--review`), y el CSS crudo del tema (`?raw` de `@wefaber/tokens/themes/<id>.css`) en `CodeBlock`; `theme-runtime.ts` inyecta el stylesheet y alterna `.dark`/`.light` + `data-theme`, solo en cliente (prerender sin efectos) |
| Verificación | `bun run check` = `typecheck && lint && format:check && test && audit`; `audit . --max-issues 0 --max-slop 15`. Resultado del audit sobre `src`: **slop 0/100 (0 tells)** y **quality 0/100 (0 issues)**. Base previa de Libraria: slop 88/100 (10 tells), quality 100/100 (119 issues) |

Nota: la integración está en el working tree de Libraria (cambios sin commitear: `src/App.tsx`, `src/AppShell`, `src/components/*`, `src/features/*`, `src/lib/*`, `src/catalog/extras.tsx`, `src/data/gaps.ts`, borrados de `src/components/base/Button.tsx`, `src/lib/theme/ThemeContext.tsx`, `src/panels/*`, etc.). Este informe no commitea nada.

---

## 10. Anexo

### Archivos generados

| Archivo | Qué es |
|---|---|
| `E:/Proyectos/_scratch/kit-audit-scan.ts` | Generador: recorre repos git hasta profundidad 4 bajo `E:/Proyectos`, lee `package.json` y busca imports de `@wefaber/ui` y `@wefaber/tokens` en `.tsx/.jsx` |
| `E:/Proyectos/_scratch/kit-audit-scan-2026-12-20.json` | Salida estructurada: 141 filas `{ repo, files, wefaberDeps, uiImports, tokens }` |
| `E:/Proyectos/_scratch/kit-audit-scan-2026-12-20.txt` | Resumen legible: `repo \| fNN \| deps \| imports` |
| `E:/Proyectos/WeFaber/productos/Libraria/src/data/gaps.ts` | Datos estructurados del audit: `AUDIT` (fecha, 141 repos, npmUi 0.6.1, npmTokens 0.2.5, pendiente PR #64, nota de fichas locales) + `GAP_CANDIDATES` (19) + helpers por prioridad |
| `E:/Proyectos/WeFaber/productos/Libraria/docs/auditoria-kit-2026-12-20.md` | Este informe |
| `E:/Proyectos/_scratch/kit-component-audit-2026-12-20.md` | Copia idéntica de este informe |

### Limitaciones del escaneo

- **`package.json` acotado:** el escáner lee solo la raíz y los subdirectorios `web`, `ui`, `api`, `server`, `apps/panel`, `panel`, `client`, `app`. Proyectos con el `package.json` en otra ruta quedan sin dependencias detectadas; para esos casos rige la auditoría 2026-12-15.
- **Snapshot anterior a la edición de Libraria:** el escaneo corrió a las 15:52 del 2026-12-20; la integración de Libraria se editó después (archivos con mtime 15:57–16:06). Por eso el JSON muestra `uiImports: []` en `Libraria` e `indice-capital-oriental` aunque Libraria importa `@wefaber/ui` en 20 archivos; la matriz de la sección 3 usa `package.json`, no `uiImports`.
- **Detección de imports por regex:** no resuelve re-exports, barrels ni imports dinámicos; un import no prueba uso efectivo. `faku-org/hades` importa `Onboarding`/`OnboardingStep`/`OnboardingLabels` sin declarar `@wefaber/ui` en `package.json` (dependencia fantasma).
- **No consulta npm:** "npm latest" (ui 0.6.1, tokens 0.2.5) y el estado del PR #64 se verificaron por fuera; para paquetes laterales solo se contrasta lo que pinean los consumidores.
- **Límites del barrido de archivos:** profundidad 6, ignora `node_modules`, `dist`, `build`, `.next`, `_scratch`, `graphify-out`, `.worktrees`, `.agents`, `coverage`, y saltea archivos de más de 400 KB. Los conteos de archivos son `.tsx/.jsx` totales del repo, no componentes.
- **Cobertura:** los 141 repos incluyen proyectos sin UI (f0). La lista de 49 proyectos con React UI y el inventario de componentes locales vienen de la auditoría 2026-12-15; los consumidores nuevos (`eternum-board`, `ether-care`, `mychecklist`, `cortex`, `hades`) no tienen inventario de locales todavía.
- **Duplicados:** `WeFaber/codemode` y `WeFaber/herramientas/codemode` son dos copias del mismo panel y aparecen como filas separadas; `learnit` declara `accounts` en raíz y en `api/`.
