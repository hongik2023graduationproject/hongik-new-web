import { describe, expect, it } from "vitest";
import { formatCode } from "./format-code";
import { examples } from "./data/examples";
import { createDefaultTab } from "./store/tabs";

describe("formatCode", () => {
  it.each([["기본 코드", createDefaultTab().code], ...examples.map((example) => [example.name, example.code])])(
    "leaves well-formed code alone: %s",
    (_name, code) => {
      expect(formatCode(code)).toBe(code);
    },
  );

  it("keeps the statement after a block outside the block", () => {
    const code = "함수 가():\n    출력(1)\n출력(2)";
    expect(formatCode(code)).toBe(code);
  });

  it("turns tabs and uneven widths into four spaces per level", () => {
    const code = "만약 참 라면:\n\t만약 참 라면:\n\t\t출력(1)\n\t출력(2)\n출력(3)\n반복 참 동안:\n  중단";
    expect(formatCode(code)).toBe(
      "만약 참 라면:\n    만약 참 라면:\n        출력(1)\n    출력(2)\n출력(3)\n반복 참 동안:\n    중단",
    );
  });

  it("removes trailing spaces and extra blank lines", () => {
    expect(formatCode("출력(1)  \n\n\n\n출력(2)\n")).toBe("출력(1)\n\n출력(2)\n");
  });

  it("indents blocks that were pasted without any indentation", () => {
    expect(formatCode("함수 가():\n리턴 1\n\n함수 나():\n리턴 2")).toBe("함수 가():\n    리턴 1\n\n함수 나():\n    리턴 2");
    expect(formatCode("만약 x 라면:\n출력(1)\n아니면:\n출력(2)")).toBe("만약 x 라면:\n    출력(1)\n아니면:\n    출력(2)");
    expect(formatCode("비교 x:\n경우 1:\n출력(1)\n경우 2:\n출력(2)\n기본:\n출력(3)")).toBe(
      "비교 x:\n    경우 1:\n        출력(1)\n    경우 2:\n        출력(2)\n    기본:\n        출력(3)",
    );
  });

  it("moves lines inside brackets together with the line that opened them", () => {
    expect(formatCode("함수 가():\n  배열 a = [\n    1,\n    2,\n  ]\n  출력(a)")).toBe(
      "함수 가():\n    배열 a = [\n      1,\n      2,\n    ]\n    출력(a)",
    );
  });

  it("does not touch the inside of a string that spans lines", () => {
    const code = '문자 시 = "가\n   나  \n다:"\n출력(시)';
    expect(formatCode(code)).toBe(code);
  });

  it("ignores colons in comments and strings", () => {
    const code = '출력("비율:")   // 결과:\n출력(1)';
    expect(formatCode(code)).toBe(code);
    expect(formatCode("만약 x 라면:   // 확인\n  출력(1)")).toBe("만약 x 라면:   // 확인\n    출력(1)");
  });

  it("gives the same result when run twice", () => {
    const once = formatCode("함수 가():\n\t출력([\n\t1,\n\t])\n리턴");
    expect(formatCode(once)).toBe(once);
  });

  it("does not let the indentation of a comment change the blocks", () => {
    expect(formatCode("만약 x 라면:\n    출력(1)\n// 메모\n    출력(2)\n출력(3)")).toBe(
      "만약 x 라면:\n    출력(1)\n// 메모\n    출력(2)\n출력(3)",
    );
    expect(formatCode("만약 x 라면:\n// 메모\n  출력(1)\n출력(2)")).toBe("만약 x 라면:\n// 메모\n    출력(1)\n출력(2)");
    expect(formatCode("만약 x 라면:\n    /* 가\n    나 */\n    출력(1)\n출력(2)")).toBe(
      "만약 x 라면:\n    /* 가\n    나 */\n    출력(1)\n출력(2)",
    );
  });

  it("keeps an unevenly indented body in one block", () => {
    expect(formatCode("만약 x 라면:\n      출력(1)\n    출력(2)\n출력(3)")).toBe(
      "만약 x 라면:\n    출력(1)\n    출력(2)\n출력(3)",
    );
  });

  it("moves a line with odd indentation to the nearer block", () => {
    expect(formatCode("만약 x 라면:\n    출력(1)\n   출력(2)\n출력(3)")).toBe(
      "만약 x 라면:\n    출력(1)\n    출력(2)\n출력(3)",
    );
    expect(formatCode("만약 x 라면:\n    만약 y 라면:\n        출력(1)\n       출력(2)\n     출력(3)")).toBe(
      "만약 x 라면:\n    만약 y 라면:\n        출력(1)\n        출력(2)\n    출력(3)",
    );
    expect(formatCode("만약 x 라면:\n            출력(1)\n    출력(2)\n출력(3)")).toBe(
      "만약 x 라면:\n    출력(1)\n    출력(2)\n출력(3)",
    );
    expect(formatCode("만약 x 라면:\n    출력(1)\n 출력(2)")).toBe("만약 x 라면:\n    출력(1)\n출력(2)");
  });
});
