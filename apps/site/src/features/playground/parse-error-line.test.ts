import { describe, expect, it } from "vitest";
import { parseErrorLine } from "./parse-error-line";

describe("parseErrorLine", () => {
  it("reads the line the interpreter reports", () => {
    expect(parseErrorLine("[줄 12] 0으로 나눌 수 없습니다.")).toBe(12);
  });

  it("ignores errors from another tab", () => {
    expect(parseErrorLine("[수학.hik 줄 2] 0으로 나눌 수 없습니다.")).toBeNull();
  });

  it("returns null when there is no line", () => {
    expect(parseErrorLine("Maximum call stack size exceeded")).toBeNull();
  });
});
