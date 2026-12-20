import { useEffect } from "react";
import { BackToTop, SectionTransition } from "@wefaber/ui";
import { BrechasSection } from "@/features/BrechasSection";
import { ComponentesSection } from "@/features/ComponentesSection";
import { TemasSection } from "@/features/TemasSection";
import { CATALOG, entryById } from "@/lib/catalog";
import type { ThemeId, ThemeMode } from "@/lib/theme";
import { applyTheme } from "@/lib/theme-runtime";
import { useWorkspace } from "@/lib/use-workspace";
import type { Section } from "@/lib/workspace";
import { MobileNav } from "./MobileNav";
import { NavIndex } from "./NavIndex";
import { TopBar } from "./TopBar";

const VALID_IDS = CATALOG.map((entry) => entry.id);

/** Libraria shell: top bar with autosave state, index on the left (chips on phones) and one section at a time. */
export function AppShell() {
  const { state, update, status, retry } = useWorkspace(VALID_IDS);
  const entry = entryById(state.component);

  useEffect(() => {
    applyTheme(state.theme, state.mode);
  }, [state.theme, state.mode]);

  const goSection = (section: Section) => update((current) => ({ ...current, section }));
  const goComponent = (id: string) =>
    update((current) => ({ ...current, section: "componentes", component: id }));
  const pickTheme = (theme: ThemeId, mode: ThemeMode) =>
    update((current) => ({ ...current, theme, mode }));

  const transitionId = state.section === "componentes" ? `componente:${entry.id}` : state.section;

  // A section or component change starts at the top; editing props or theme never moves the scroll.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [transitionId]);

  return (
    <div className="min-h-dvh bg-bg text-text">
      <TopBar status={status} onRetry={retry} />
      <MobileNav
        section={state.section}
        component={state.component}
        onSection={goSection}
        onComponent={goComponent}
      />
      <div className="flex">
        <NavIndex
          section={state.section}
          component={state.component}
          onSection={goSection}
          onComponent={goComponent}
        />
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-[1200px]">
            <SectionTransition id={transitionId} lift={false}>
              {state.section === "componentes" && (
                <ComponentesSection entry={entry} state={state} update={update} />
              )}
              {state.section === "brechas" && <BrechasSection onOpenComponent={goComponent} />}
              {state.section === "temas" && (
                <TemasSection theme={state.theme} mode={state.mode} onChange={pickTheme} />
              )}
            </SectionTransition>
          </div>
        </main>
      </div>
      <BackToTop label="Volver arriba" />
    </div>
  );
}
