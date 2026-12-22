import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { darkPalette, lightPalette } from "./code-palette";

describe("code palettes", () => {
  const css = readFileSync(new URL("../styles/tokens.css", import.meta.url), "utf8");
  const [light, dark] = [css.slice(0, css.indexOf("@media")), css.slice(css.indexOf(":root[data-theme='dark']"))];

  for (const [name, palette, tokens] of [
    ["light", lightPalette, light],
    ["dark", darkPalette, dark],
  ] as const) {
    it(`uses only colours defined in tokens.css (${name})`, () => {
      const { dark: _dark, ...colors } = palette;
      for (const color of Object.values(colors)) expect(tokens).toContain(color);
    });
  }
});
