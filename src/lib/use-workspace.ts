import { useCallback, useEffect, useRef, useState } from "react";
import { loadWorkspace, saveWorkspace, type WorkspaceState } from "./workspace";

export type SaveStatus = "idle" | "saved" | "saving" | "error";

const SAVE_DELAY = 400;

/**
 * Workspace state with autosave: every edit marks the state dirty, a short debounce writes it to
 * localStorage, and `status` reports Guardando… / Guardado / error so the top bar can show it.
 */
export function useWorkspace(validComponents: string[]) {
  const [state, setState] = useState<WorkspaceState>(() => loadWorkspace(validComponents));
  const [status, setStatus] = useState<SaveStatus>("idle");
  const dirty = useRef(false);
  const latest = useRef(state);
  latest.current = state;

  const update = useCallback((change: (current: WorkspaceState) => WorkspaceState) => {
    dirty.current = true;
    setState(change);
  }, []);

  useEffect(() => {
    if (!dirty.current) return;
    setStatus("saving");
    const timer = window.setTimeout(() => {
      try {
        saveWorkspace(latest.current);
        dirty.current = false;
        setStatus("saved");
      } catch {
        setStatus("error");
      }
    }, SAVE_DELAY);
    return () => window.clearTimeout(timer);
  }, [state]);

  const retry = useCallback(() => {
    try {
      saveWorkspace(latest.current);
      dirty.current = false;
      setStatus("saved");
    } catch {
      setStatus("error");
    }
  }, []);

  return { state, update, status, retry };
}
