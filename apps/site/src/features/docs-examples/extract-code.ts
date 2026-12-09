const COPY_BUTTON_LINE_SEPARATOR = /\u007f/g;

export function extractCode(root: HTMLElement): string | null {
  const copyButton = root.querySelector<HTMLElement>("[data-code]");
  if (copyButton?.dataset.code != null) return copyButton.dataset.code.replace(COPY_BUTTON_LINE_SEPARATOR, "\n");
  const codeElement = root.querySelector("pre code");
  if (!codeElement) return null;
  const lines = codeElement.querySelectorAll(".ec-line");
  if (lines.length) return Array.from(lines, (line) => line.textContent || "").join("\n");
  return codeElement.textContent || "";
}
