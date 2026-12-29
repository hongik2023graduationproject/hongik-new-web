import { describe, expect, it } from "vitest";
import { indentationAfter, indentLines, outdentLines } from "./indentation";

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

describe("outdentLines", () => {
  it("moves every line back to the previous multiple of four", () => {
    expect(outdentLines("        가\n      나\n    다\n  라\n마\n\n    ")).toBe("    가\n    나\n다\n라\n마\n\n");
  });
});
