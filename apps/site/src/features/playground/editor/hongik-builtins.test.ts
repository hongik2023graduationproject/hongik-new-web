import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BUILTIN_FUNCTIONS, CONJUGATED_BUILTINS } from "./hongik-builtins";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

describe("built-in function table", () => {
  it("lists every callable built-in in the hong-ik grammar", () => {
    const grammar = JSON.parse(read("../../../components/docs/hongik.tmLanguage.json")) as {
      repository: { builtins: { patterns: { name: string; match: string }[] } };
    };
    const fallback = grammar.repository.builtins.patterns.find((pattern) => pattern.name === "support.function.hongik")!;
    const words = /\(([^)]+)\)/.exec(fallback.match)![1]!.split("|");
    // '반복'은 반복문 키워드와 겹쳐 함수로 부를 수 없다.
    const callable = words.filter((word) => word !== "반복").sort();
    expect(BUILTIN_FUNCTIONS.map((builtin) => builtin.label).sort()).toEqual(callable);
  });

  it("lists every conjugated built-in in the hong-ik grammar", () => {
    const grammar = read("../../../components/docs/hongik.tmLanguage.json");
    const words = /(출력한다\|[^)]+)\)/.exec(grammar)![1]!.split("|");
    expect([...CONJUGATED_BUILTINS].sort()).toEqual(words.sort());
  });
});
