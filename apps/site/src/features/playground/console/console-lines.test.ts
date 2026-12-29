import { describe, expect, it } from "vitest";
import { lineClassName, selectLines, splitByQuery } from "./console-lines";

const lines = ["가나", "[경고] 가", "[에러] 0으로 나눌 수 없습니다.", "[시스템 에러] 멈춤"].map((text) => ({ text, ts: 0 }));

describe("selectLines", () => {
  it("keeps the original line numbers after filtering", () => {
    const numbers = (...args: [Parameters<typeof selectLines>[1], string]) => selectLines(lines, ...args).map((line) => line.number);
    expect(numbers("all", "")).toEqual([1, 2, 3, 4]);
    expect(numbers("output", "")).toEqual([1, 2]);
    expect(numbers("error", "")).toEqual([3, 4]);
    expect(numbers("all", "가")).toEqual([1, 2]);
    expect(numbers("error", "가")).toEqual([]);
  });

  it("ignores case when searching", () => {
    expect(selectLines([{ text: "Hello", ts: 0 }], "all", "hELL")).toHaveLength(1);
  });
});

describe("lineClassName", () => {
  it("colors errors, warnings and hints", () => {
    expect(["[에러] 가", "[경고] 가", "[도움말] 가", "가"].map((text) => lineClassName({ text, ts: 0 }))).toEqual([
      "text-destructive",
      "text-warning",
      "text-muted-foreground",
      "",
    ]);
  });
});

describe("a value that looks like an error", () => {
  const value = { text: "[에러] 가", ts: 0, isValue: true };

  it("is neither coloured nor listed as one", () => {
    expect(lineClassName(value)).toBe("");
    expect(selectLines([value], "error", "")).toEqual([]);
    expect(selectLines([value], "output", "")).toHaveLength(1);
  });
});

describe("splitByQuery", () => {
  it("marks every match and keeps the text in between", () => {
    expect(splitByQuery("다라가다", "다").map((part) => [part.text, part.matched])).toEqual([
      ["다", true],
      ["라가", false],
      ["다", true],
    ]);
  });

  it("returns the whole text when nothing matches or the query is empty", () => {
    expect(splitByQuery("가나", "다")).toEqual([{ text: "가나", start: 0, matched: false }]);
    expect(splitByQuery("가나", "")).toEqual([{ text: "가나", start: 0, matched: false }]);
  });
});
