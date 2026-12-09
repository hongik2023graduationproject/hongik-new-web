import { describe, expect, it } from "vitest";
import { parseErrorLine } from "./parse-error-line";

describe("parseErrorLine", () => {
  it("reads the interpreter's [줄 N] marker", () => {
    expect(parseErrorLine("[줄 2] 예상하지 못한 토큰입니다. 현재 토큰: 'COLON', 예상 토큰: '라면'")).toBe(2);
  });

  it("reads an English line marker in any case", () => {
    expect(parseErrorLine("Line 12: unexpected token")).toBe(12);
    expect(parseErrorLine("error at line 4")).toBe(4);
  });

  it("reads the line of a [line:column] location", () => {
    expect(parseErrorLine("[7:2] 오류")).toBe(7);
  });

  it("returns null when the message has no line", () => {
    expect(parseErrorLine("알 수 없는 오류")).toBeNull();
  });
});
