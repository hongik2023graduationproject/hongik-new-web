import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { HONGIK_KEYWORDS, keywordCompletionItems, wordsIn, type HighlightGroup } from "./hongik-keywords";

// 키워드의 기준은 hong-ik 저장소다. 그 문법 파일(wasm-latest 릴리스의 hongik.tmLanguage.json)을
// scripts/sync-wasm.sh가 받아 두고, 여기서 분류별 단어가 표와 같은지 본다.
const grammarFile = new URL("../../../components/docs/hongik.tmLanguage.json", import.meta.url);

const scopeOfGroup: Record<HighlightGroup, string[]> = {
  controlKeywords: ["keyword.control.hongik"],
  declarationKeywords: ["keyword.declaration.hongik"],
  selfKeywords: ["variable.language.hongik"],
  typeKeywords: ["storage.type.hongik"],
  constantLiterals: ["constant.language.boolean.hongik", "constant.language.null.hongik"],
};

interface GrammarRule {
  name?: string;
  match?: string;
  patterns?: GrammarRule[];
}

function grammarWords(scopes: string[]): string[] {
  const grammar = JSON.parse(readFileSync(grammarFile, "utf8")) as { repository: Record<string, GrammarRule> };
  const words: string[] = [];
  const visit = (rule: GrammarRule) => {
    if (rule.name && rule.match && scopes.includes(rule.name)) {
      const alternation = /\\b\(?([^)\\]+)\)?\\b/.exec(rule.match)?.[1] ?? "";
      words.push(...alternation.split("|"));
    }
    rule.patterns?.forEach(visit);
  };
  Object.values(grammar.repository).forEach(visit);
  return words.sort();
}

describe("hongik keyword table", () => {
  it("has the grammar file downloaded by scripts/sync-wasm.sh", () => {
    expect(existsSync(grammarFile), "run WASM_DEST=apps/site/public ./scripts/sync-wasm.sh first").toBe(true);
  });

  for (const [group, scopes] of Object.entries(scopeOfGroup) as [HighlightGroup, string[]][]) {
    it(`matches the hong-ik grammar for ${group}`, () => {
      expect([...wordsIn(group)].sort()).toEqual(grammarWords(scopes));
    });
  }

  it("offers every keyword as a completion with a description", () => {
    const items = keywordCompletionItems();
    expect(items.map((item) => item.label)).toEqual(HONGIK_KEYWORDS.map((keyword) => keyword.word));
    expect(items.every((item) => item.detail.length > 0 && item.insertText === item.label && item.kind === "Keyword")).toBe(true);
  });
});
