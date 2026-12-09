// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import { extractCode } from "./extract-code";

function rootWith(html: string): HTMLElement {
  const root = document.createElement("div");
  root.innerHTML = html;
  return root;
}

describe("extractCode", () => {
  it("reads the copy button's data-code, whose line separator is U+007F", () => {
    // Expressive Code wraps each line in a div, so <code> text has no newlines; the copy button keeps them as U+007F.
    const root = rootWith('<button data-code="a\u007fb"></button><pre><code><div class="ec-line">ignored</div></code></pre>');
    expect(extractCode(root)).toBe("a\nb");
  });

  it("joins Expressive Code line divs when there is no copy button", () => {
    const root = rootWith('<pre><code><div class="ec-line">x</div><div class="ec-line">y</div></code></pre>');
    expect(extractCode(root)).toBe("x\ny");
  });

  it("falls back to the plain text of pre > code", () => {
    expect(extractCode(rootWith("<pre><code>z</code></pre>"))).toBe("z");
  });

  it("returns null when the slot has no code block", () => {
    expect(extractCode(rootWith("<p>no code</p>"))).toBeNull();
  });
});
