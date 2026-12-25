import { describe, expect, it } from "vitest";
import { indentationAfter, indentLines } from "./indentation";

describe("indentationAfter", () => {
  it("keeps the indentation of the line", () => {
    expect(indentationAfter("출력(1)")).toBe("");
    expect(indentationAfter("    출력(1)")).toBe("    ");
  });

  it("goes four spaces deeper after a colon, even when a comment follows it", () => {
    expect(indentationAfter("    만약 참 라면:")).toBe("        ");
    expect(indentationAfter("시도: // 처음")).toBe("    ");
  });
});

describe("indentLines", () => {
  it("moves every line four spaces in and leaves empty lines empty", () => {
    expect(indentLines("가\n\n    나")).toBe("    가\n\n        나");
  });
});
