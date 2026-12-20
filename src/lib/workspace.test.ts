import { describe, expect, test } from "vitest";
import { defaultWorkspace, sanitizeWorkspace } from "./workspace";

const COMPONENTS = ["Button", "Chip", "Textarea"];

describe("sanitizeWorkspace", () => {
  test("returns defaults for anything that is not an object", () => {
    expect(sanitizeWorkspace(null, COMPONENTS)).toEqual(defaultWorkspace());
    expect(sanitizeWorkspace("nope", COMPONENTS)).toEqual(defaultWorkspace());
    expect(sanitizeWorkspace([], COMPONENTS)).toEqual(defaultWorkspace());
  });

  test("keeps a valid stored workspace", () => {
    const stored = {
      section: "temas",
      component: "Chip",
      theme: "forest",
      mode: "light",
      props: { Chip: { children: "Hola", selected: true } },
      example: { Chip: "Selected" },
    };
    expect(sanitizeWorkspace(stored, COMPONENTS)).toEqual(stored);
  });

  test("falls back on unknown section, component, theme or mode", () => {
    const out = sanitizeWorkspace(
      { section: "otra", component: "Nope", theme: "neon", mode: "sepia", props: [], example: 3 },
      COMPONENTS,
    );
    expect(out.section).toBe("componentes");
    expect(out.component).toBe("Button");
    expect(out.theme).toBe("azul");
    expect(out.mode).toBe("light");
    expect(out.props).toEqual({});
    expect(out.example).toEqual({});
  });

  test("drops modes the theme does not support (vault has no dark)", () => {
    const out = sanitizeWorkspace({ theme: "vault", mode: "dark", component: "Chip" }, COMPONENTS);
    expect(out.theme).toBe("vault");
    expect(out.mode).toBe("light");
  });

  test("keeps only object props and string-or-null examples", () => {
    const out = sanitizeWorkspace(
      {
        props: { Button: { children: "Save" }, Chip: "bad", Kbd: [1] },
        example: { Button: null, Chip: "Rest", Kbd: 4 },
      },
      COMPONENTS,
    );
    expect(out.props).toEqual({ Button: { children: "Save" } });
    expect(out.example).toEqual({ Button: null, Chip: "Rest", Kbd: null });
  });
});
