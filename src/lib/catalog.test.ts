import { describe, expect, test } from "vitest";
import {
  CATALOG,
  activeExample,
  applyExample,
  entryById,
  groupedCatalog,
  resolveProps,
  searchCatalog,
} from "./catalog";

describe("catalog", () => {
  test("every entry has a unique id, a group and a snippet that builds", () => {
    const ids = CATALOG.map((entry) => entry.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const entry of CATALOG) {
      expect(entry.group).toBeTruthy();
      expect(entry.snippet(resolveProps(entry, undefined)).length).toBeGreaterThan(20);
    }
  });

  test("includes kit metas and the local fichas of components without a meta", () => {
    expect(entryById("Button").origin).toBe("kit");
    expect(entryById("Textarea").origin).toBe("local");
    expect(entryById("Dialog").origin).toBe("local");
    expect(CATALOG.some((entry) => entry.id === "Popover")).toBe(true);
  });

  test("unknown ids fall back to the first catalog entry", () => {
    expect(entryById("Nope").id).toBe(CATALOG[0]?.id);
  });

  test("resolveProps opens on the first example and lets stored props win", () => {
    const button = entryById("Button");
    expect(resolveProps(button, undefined)).toMatchObject({
      variant: "primary",
      children: "Save",
      size: "md",
    });
    expect(resolveProps(button, { variant: "ghost", children: "Guardar" })).toMatchObject({
      variant: "ghost",
      children: "Guardar",
      size: "md",
    });
  });

  test("applyExample resets to defaults before applying the example", () => {
    const button = entryById("Button");
    const touch = applyExample(button, "Touch");
    expect(touch).toMatchObject({ variant: "primary", size: "lg", children: "Continue" });
    expect(touch.disabled).toBe(false);
  });

  test("activeExample follows the stored choice, null included", () => {
    const button = entryById("Button");
    expect(activeExample(button, undefined)).toBe(button.examples[0]?.name);
    expect(activeExample(button, "Touch")).toBe("Touch");
    expect(activeExample(button, null)).toBeNull();
  });

  test("searchCatalog matches name, group and description", () => {
    expect(searchCatalog(CATALOG, "button").map((entry) => entry.id)).toContain("Button");
    expect(searchCatalog(CATALOG, "formularios").map((entry) => entry.id)).toContain("Field");
    expect(searchCatalog(CATALOG, "   ")).toHaveLength(CATALOG.length);
    expect(searchCatalog(CATALOG, "zzzz-nada")).toEqual([]);
  });

  test("groupedCatalog returns only groups with entries, in house order", () => {
    const groups = groupedCatalog(CATALOG);
    expect(groups.length).toBeGreaterThan(0);
    expect(groups.every((group) => group.entries.length > 0)).toBe(true);
    expect(groups[0]?.group).toBe("Acciones");
    const filtered = groupedCatalog(searchCatalog(CATALOG, "zzzz-nada"));
    expect(filtered).toEqual([]);
  });
});
