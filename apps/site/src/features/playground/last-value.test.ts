import { describe, expect, it } from "vitest";
import { lastValue } from "./last-value";

describe("lastValue", () => {
  it.each([
    ["1 + 2", "3"],
    ["정수변환(\"3\")", "3"],
    ["[1,\n    2]\n// 끝", "[1, 2]"],
    ["만약 참 라면:\n    출력(1)\n\"\"", ""],
    ["함수(정수 x) x", "<함수>"],
  ])("is the value of a program that ends with an expression: %s", (code, result) => {
    expect(lastValue(code, result)).toBe(result);
  });

  it.each([
    ["정수 가 = 1", "없음"],
    ["출력(1)", "없음"],
    ["리턴 3", "3"],
    ["만약 참 라면:\n    리턴 3\n", "3"],
    ["리턴 3\n정수 가 = 1", "3"],
    ["1", null],
  ])("is nothing when the CLI prints nothing: %s", (code, result) => {
    expect(lastValue(code, result)).toBeNull();
  });
});
