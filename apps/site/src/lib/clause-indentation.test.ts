import { describe, expect, it } from "vitest";
import { clauseIndentation } from "./clause-indentation";

const NESTED = ["만약 가 라면:", "    만약 나 라면:", "        출력(1)"];

describe("clauseIndentation", () => {
  it("aligns else with a predicate without 만약", () => {
    for (const head of ["체력이 0보다 크다면:", "명단에 이름이 있다면:", "점수가 80 이상이라면:"]) {
      expect(clauseIndentation([`    ${head}`, "        출력(1)"], "        아니면:")).toBe("    ");
    }
  });

  it("moves a clause out to the nearest open statement it belongs to", () => {
    expect(clauseIndentation(NESTED, "        아니면:")).toBe("    ");
    expect(clauseIndentation([...NESTED, "    아니면:", "        출력(2)"], "        아니면:")).toBe("");
    expect(clauseIndentation(["만약 가 라면:", "    출력(1)", "아니면 만약 나 라면:", "    출력(2)"], "    아니면:")).toBe("");
    expect(clauseIndentation(["시도:", "    비교 값:", "        기본:", "            출력(1)"], "            실패 오류:")).toBe("");
  });

  it("leaves a clause where it already lines up with an open statement", () => {
    expect(clauseIndentation(NESTED, "    아니면:")).toBe("    ");
    expect(clauseIndentation(NESTED, "아니면:")).toBe("");
  });

  it("looks past blank lines and comments, and past statements that are already closed", () => {
    expect(clauseIndentation(["    만약 가 라면:", "        출력(1)", "", "// 반대"], "        아니면:")).toBe("    ");
    expect(clauseIndentation(["만약 가 라면:", "    출력(1)", "출력(2)"], "    아니면:")).toBeNull();
  });

  it("answers only for clauses", () => {
    expect(clauseIndentation(NESTED, "        실패횟수:")).toBeNull();
    expect(clauseIndentation(NESTED, "        실패 오류:")).toBeNull();
    expect(clauseIndentation(NESTED, "        출력(1)")).toBeNull();
  });
});
