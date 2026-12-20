export type GapPriority = "alta" | "media" | "baja";

export interface GapCandidate {
  id: string;
  name: string;
  priority: GapPriority;
  /** How many projects need it, as counted in the audit. */
  reach: string;
  where: string;
  proposal: string;
}

/**
 * Result of the org-wide component audit (2026-12-20): reusable components that live in project repos
 * and are not in @wefaber/ui yet. Full report: E:/Proyectos/_scratch/kit-component-audit-2026-12-20.md
 */
export const AUDIT = {
  date: "2026-12-20",
  projectsScanned: 141,
  npmUi: "0.6.1",
  npmTokens: "0.2.5",
  pending:
    "La 0.7.0 del kit (charts + tokens 0.3.0) está en el PR #64 de wefaber/kit, todavía sin publicar en npm.",
  note: "El meta llamado Popover en @wefaber/ui 0.6.1 dibuja el Menu; el Popover primitivo y Textarea, Dialog, Tile, Dock, SectionTransition y BackToTop no traen meta propio y acá tienen ficha local.",
};

export const GAP_CANDIDATES: GapCandidate[] = [
  {
    id: "select",
    name: "Select / Combobox",
    priority: "alta",
    reach: "8+ proyectos",
    where:
      "jobit (Select.tsx, Combobox.tsx); codemode; adastra-site; shadcn en cdn-panel, ohmygantt, novum-cal y txAdmin",
    proposal:
      "Select({ label, options, value, onChange, invalid }) con listbox ARIA, flechas, Home/End, Enter/Space y type-ahead; Combobox suma búsqueda.",
  },
  {
    id: "tabs",
    name: "Tabs / Segmented",
    priority: "alta",
    reach: "8+ proyectos",
    where:
      "jobit Tabs.tsx; arrangeit; wefaber-teleprompter; astra-phone; mindvault; shadcn en novum-cal y txAdmin",
    proposal:
      "Tabs({ items, value, onChange, variant: 'tabs' | 'segmented' }) con role tablist o radiogroup, foco roving, flechas y Home/End sobre Chip.",
  },
  {
    id: "badge",
    name: "Badge / Status",
    priority: "alta",
    reach: "13+ proyectos",
    where:
      "codemode Status; wegraph-work StatusChip y Pill; ether-panel StatusBadge; wefaber-status StatusDot; mydefense StatusTag; shadcn badge",
    proposal:
      "Badge({ tone, icon, children }) no interactivo, con icono más palabras y nunca color solo; Chip sigue siendo el botón.",
  },
  {
    id: "toast",
    name: "Toast / Notificación",
    priority: "alta",
    reach: "8+ proyectos",
    where:
      "arrangeit Toasts; ohmydiagrams Toasts; adastra-site useToast; learnit, cdn-panel y novum-cal usan sonner; txAdmin TxToaster",
    proposal:
      "ToastProvider + useToast().push({ tone, message, action }) con cola, region aria-live y una acción opcional (Reintentar).",
  },
  {
    id: "switch",
    name: "Switch / Checkbox / Radio",
    priority: "alta",
    reach: "6+ proyectos",
    where:
      "jobit Switch.tsx (role=switch, aria-checked y hint); arrangeit Toggle; ohmyforms Toggle; wefaber-teleprompter Toggle; shadcn checkbox",
    proposal:
      "Switch({ label, hint, checked, onChange }) con aria-describedby; Checkbox y Radio con la misma forma y foco visible.",
  },
  {
    id: "states",
    name: "Skeleton / Loading / ErrorState",
    priority: "alta",
    reach: "7+ proyectos",
    where:
      "codemode Loading y Failure; jobit States.tsx; ohmydiagrams Skeleton; adastra-site Skeleton y LoadError; wepanel QueryState",
    proposal:
      "Skeleton estático (sin loop), Loading con role=status y ErrorState({ message, onRetry }) que siempre ofrece la acción siguiente.",
  },
  {
    id: "formfield",
    name: "FormField (label + hint + error)",
    priority: "alta",
    reach: "6+ proyectos",
    where:
      "mydefense FormField.tsx; wegraph-work Field.tsx; arrangeit Field; adastra-site controls.tsx; shadcn label en cuatro repos",
    proposal:
      "FormField({ label, hint, error, children }) que genera id y aria-describedby y envuelve Field, Textarea, Select o Switch.",
  },
  {
    id: "confirm",
    name: "ConfirmDialog / AlertDialog",
    priority: "alta",
    reach: "4+ proyectos",
    where:
      "jobit ConfirmDialog.tsx; txAdmin ConfirmDialog y PromptDialog; findit Modal; astra-kit InputDialog",
    proposal:
      "ConfirmDialog({ open, title, description, confirmLabel, onConfirm }) con role=alertdialog y foco inicial en Cancelar.",
  },
  {
    id: "site",
    name: "Site shell (Nav, Footer, SectionHeader, Page, Reveal)",
    priority: "alta",
    reach: "7+ sitios",
    where:
      "learnit-site, we-show y wegraph-site comparten src/shared/* idéntico; ether-site, jobit-site y apolo-site son variantes",
    proposal:
      "Subpath @wefaber/site: SiteHeader, SiteFooter, SectionHeader, Page y Reveal sobre tokens y RuneIcons; es la mayor duplicación por bytes.",
  },
  {
    id: "sheet",
    name: "Sheet / Drawer",
    priority: "media",
    reach: "5+ proyectos",
    where:
      "astra-phone Sheet; adastra-site Dialog side=right; mindvault Sheet; wefaber-teleprompter Drawer; wepanel ItemDock; txAdmin sheet",
    proposal:
      "Dialog side='right' | 'bottom' o Sheet({ side, open, onClose }) con trampa de foco, Esc y retorno de foco.",
  },
  {
    id: "tooltip",
    name: "Tooltip",
    priority: "media",
    reach: "5+ proyectos",
    where:
      "shadcn en cdn-panel, ohmygantt y txAdmin; arrangeit Hint; astra-dev Tooltip; txAdmin HelpTooltip",
    proposal:
      "Tooltip({ label, children }) con role=tooltip, teclado y descarte por toque; IconButton hoy solo tiene title nativo.",
  },
  {
    id: "avatar",
    name: "Avatar",
    priority: "media",
    reach: "4 proyectos",
    where:
      "adastra-site IdentityMenu; shadcn avatar en ohmygantt y txAdmin; el Avatar viejo de Libraria",
    proposal:
      "Avatar({ src, alt, initials, size }) con fallback de iniciales para cuando no hay imagen.",
  },
  {
    id: "table",
    name: "Table primitives",
    priority: "media",
    reach: "6+ proyectos",
    where:
      "learnit DataTable; slop-report TellTable; wegraph-work StatsTable y SummaryTable; shadcn table en novum-cal y txAdmin",
    proposal:
      "Table, TableHead y TableRow con números tabular-nums y alineación; las tablas de datos siguen viviendo en cada app.",
  },
  {
    id: "progress",
    name: "Progress / Meter",
    priority: "media",
    reach: "6+ proyectos",
    where:
      "astra-kit Progress; ohmydiagrams ProgressBar; novum-cal progress; wefaber-teleprompter Progress; slop-report ScoreRing",
    proposal:
      "Progress({ value, max, label }) con role=progressbar, aria-valuenow y valor numérico visible.",
  },
  {
    id: "themetoggle",
    name: "ThemeToggle / ThemeProvider",
    priority: "media",
    reach: "6+ proyectos",
    where:
      "colectivo-site, ui-lab, astra-phone, novum-cal, txAdmin y wekit-site; Libraria tenía su propio ThemeProvider",
    proposal:
      "ThemeProvider + ThemeToggle sobre los temas de @wefaber/tokens: color-scheme, localStorage y tema del sistema, pintado antes del primer render.",
  },
  {
    id: "pageheader",
    name: "PageHeader",
    priority: "media",
    reach: "5+ proyectos",
    where:
      "jobit PageHeader.tsx; adastra-site Page; astra-dev PageHeader; txAdmin page-header; wefaber-status",
    proposal: "PageHeader({ title, lead, back, actions }) con foco en el h1 al navegar.",
  },
  {
    id: "alert",
    name: "Inline Alert / Banner",
    priority: "media",
    reach: "5+ proyectos",
    where:
      "astra-kit Alert; adastra-site Alert; shadcn alert; codemode Failure; astra-phone Banner",
    proposal:
      "Alert({ tone, icon, title, children, action }) con role=status o role=alert según urgencia.",
  },
  {
    id: "fields",
    name: "NumberField / Range / ColorField / Date",
    priority: "media",
    reach: "4–5 proyectos",
    where:
      "astra-kit fields.tsx; adastra-site controls.tsx; novum-cal NumberField; hive Slider; wefaber-teleprompter Range",
    proposal:
      "NumberField y SliderField sobre Field con etiqueta, error y valor tabular-nums; el resto por composición.",
  },
  {
    id: "accordion",
    name: "Accordion / Collapsible",
    priority: "baja",
    reach: "5 proyectos",
    where:
      "novum-cal collapsible; mydefense Fold; slop-report ShowMore; wefaber-status Incidents; el Accordion viejo de Libraria",
    proposal:
      "Collapsible({ trigger, children }) con aria-expanded y aria-controls; una sola variante, sin animación de altura.",
  },
];

export const PRIORITY_LABELS: Record<GapPriority, string> = {
  alta: "Prioridad alta",
  media: "Prioridad media",
  baja: "Prioridad baja",
};

export function candidatesByPriority(priority: GapPriority): GapCandidate[] {
  return GAP_CANDIDATES.filter((candidate) => candidate.priority === priority);
}
