import { describe, expect, test } from "vitest";
import { attrs, genericSnippet, tag } from "./snippets";
import { buildKitSnippet } from "./kit-snippets";

describe("snippets", () => {
  test("attrs keeps strings, numbers and true flags, and drops empty or false values", () => {
    const out = attrs({
      variant: "primary",
      count: 3,
      disabled: true,
      hidden: false,
      empty: "",
      children: "Save",
    });
    expect(out).toBe(' variant="primary" count={3} disabled');
    expect(out).not.toContain("hidden");
    expect(out).not.toContain("empty");
    expect(out).not.toContain("children");
  });

  test("tag renders children between the tags or self-closes when there are none", () => {
    expect(tag("Button", { variant: "primary", children: "Save" })).toBe(
      '<Button variant="primary">Save</Button>',
    );
    expect(tag("Kbd", { keys: "Mod+K" })).toBe('<Kbd keys="Mod+K" />');
    expect(tag("Button", { children: "a < b {x}" })).toBe('<Button>a &lt; b {"{"}x{"}"}</Button>');
  });

  test("genericSnippet imports the component from @wefaber/ui inside Ejemplo", () => {
    const code = genericSnippet("Chip", { children: "E1", selected: true });
    expect(code).toContain('import { Chip } from "@wefaber/ui";');
    expect(code).toContain("export function Ejemplo()");
    expect(code).toContain("<Chip selected>E1</Chip>");
  });
});

describe("buildKitSnippet", () => {
  test("IconButton maps the icon key to a RuneIcons import", () => {
    const code = buildKitSnippet("IconButton", {
      icon: "trash",
      label: "Delete",
      variant: "ghost",
    });
    expect(code).toContain('import { IconButton } from "@wefaber/ui";');
    expect(code).toContain('import { Trash2 } from "runeicons-react";');
    expect(code).toContain(
      '<IconButton label="Delete" variant="ghost" icon={<Trash2 size={18} />} />',
    );
  });

  test("FindBar builds a FindApi with the current numbers", () => {
    const code = buildKitSnippet("FindBar", { query: "token", total: 12, index: 2 });
    expect(code).toContain("total: 12,");
    expect(code).toContain("index: 2,");
    expect(code).toContain('useState("token")');
    expect(code).toContain("<FindBar find={find} />");
  });

  test("Popover renders a Menu with the chosen align and glass", () => {
    const code = buildKitSnippet("Popover", { align: "end", glass: true });
    expect(code).toContain('align="end" glass');
    expect(code).toContain("<MenuItem");
  });

  test("Onboarding passes open, initialStep and showSkip", () => {
    const code = buildKitSnippet("Onboarding", { open: false, initialStep: 1, showSkip: false });
    expect(code).toContain("open={false}");
    expect(code).toContain("initialStep={1}");
    expect(code).toContain("showSkip={false}");
  });
});
