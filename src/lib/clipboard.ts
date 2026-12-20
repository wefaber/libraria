/** Writes text to the clipboard or rejects with a readable message (insecure origins have no clipboard API). */
export async function copyText(text: string): Promise<void> {
  if (typeof navigator === "undefined" || !navigator.clipboard) {
    throw new Error("El navegador no permite copiar en este contexto.");
  }
  await navigator.clipboard.writeText(text);
}
