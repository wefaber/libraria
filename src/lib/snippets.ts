export type SnippetProps = Record<string, unknown>;

/** A single JSX attribute: booleans use the shorthand, numbers get braces, strings get quotes. */
function attr(name: string, value: unknown): string {
  if (value === undefined || value === null || value === false || value === "") return "";
  if (value === true) return ` ${name}`;
  if (typeof value === "number") return ` ${name}={${value}}`;
  if (typeof value === "string") return ` ${name}=${JSON.stringify(value)}`;
  return "";
}

/** All JSX attributes for a prop bag, skipping `children` and any extra names. */
export function attrs(props: SnippetProps, skip: string[] = []): string {
  const omitted = new Set(["children", ...skip]);
  let out = "";
  for (const [name, value] of Object.entries(props)) {
    if (omitted.has(name)) continue;
    out += attr(name, value);
  }
  return out;
}

/** Escapes text for JSX children so braces or angle brackets in edited copy never break the snippet. */
export function jsxText(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/[{}]/g, (brace) => (brace === "{" ? '{"{"}' : '{"}"}'));
}

export function tag(name: string, props: SnippetProps, skip: string[] = []): string {
  const open = `<${name}${attrs(props, skip)}`;
  const text = typeof props.children === "string" ? jsxText(props.children) : null;
  return text === null ? `${open} />` : `${open}>${text}</${name}>`;
}

export function kitImport(...names: string[]): string {
  return `import { ${names.join(", ")} } from "@wefaber/ui";`;
}

/** Wraps a JSX return expression in a PoC-shaped component with the kit import (and optional sibling imports). */
export function wrapSnippet(imports: string[], body: string, extra: string[] = []): string {
  const lines = [...extra, ...imports, "", "export function Ejemplo() {", "  return ("];
  for (const line of body.split("\n")) lines.push(`    ${line}`);
  lines.push("  );", "}", "");
  return lines.join("\n");
}

/** `import { Name } from "@wefaber/ui"` plus `<Name {...props} />`; good enough for plain kit components. */
export function genericSnippet(
  component: string,
  props: SnippetProps,
  skip: string[] = [],
): string {
  return wrapSnippet([kitImport(component)], tag(component, props, skip));
}
