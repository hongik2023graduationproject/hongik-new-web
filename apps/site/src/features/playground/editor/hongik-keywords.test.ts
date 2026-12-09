import { describe, expect, it } from "vitest";
import { keywordCompletionItems, wordsIn } from "./hongik-keywords";

// 표로 옮기기 전 hongik-language.ts의 분류별 배열과 hongik-completions.ts의 키워드 자동완성을 그대로 적어 둔다.
// Monarch 분류 배열은 순서와 상관없이 단어 집합으로 쓰여 단어만 비교한다.
// 표가 바뀌어 하이라이팅 색이나 자동완성 목록이 달라지면 여기서 걸린다.

describe("hongik keyword table", () => {
  it("builds controlKeywords with the same words", () => {
    expect([...wordsIn("controlKeywords")].sort()).toEqual(["만약", "라면", "아니면", "아니라면", "반복", "동안", "부터", "까지", "각각", "에서", "멈춤", "계속", "리턴", "비교", "경우", "기본", "시도", "실패", "마침내", "그리고", "또는", "아님"].sort());
  });

  it("builds typeKeywords with the same words", () => {
    expect([...wordsIn("typeKeywords")].sort()).toEqual(["정수", "실수", "문자", "불린", "논리", "배열", "사전", "상수"].sort());
  });

  it("builds declarationKeywords with the same words", () => {
    expect([...wordsIn("declarationKeywords")].sort()).toEqual(["함수", "클래스", "생성", "생성자", "새로운", "가져오기"].sort());
  });

  it("builds selfKeywords with the same words", () => {
    expect([...wordsIn("selfKeywords")].sort()).toEqual(["자기", "부모"].sort());
  });

  it("builds constantLiterals with the same words", () => {
    expect([...wordsIn("constantLiterals")].sort()).toEqual(["참", "거짓", "없음"].sort());
  });

  it("builds the keyword completions in the same order with the same details", () => {
    expect(keywordCompletionItems()).toEqual([
      { label: "정수", detail: "정수형 타입", insertText: "정수", kind: "Keyword" },
      { label: "실수", detail: "실수형 타입", insertText: "실수", kind: "Keyword" },
      { label: "문자", detail: "문자열 타입", insertText: "문자", kind: "Keyword" },
      { label: "논리", detail: "논리형 타입 (true/false)", insertText: "논리", kind: "Keyword" },
      { label: "불린", detail: "불린형 타입", insertText: "불린", kind: "Keyword" },
      { label: "배열", detail: "배열 타입", insertText: "배열", kind: "Keyword" },
      { label: "사전", detail: "사전(딕셔너리) 타입", insertText: "사전", kind: "Keyword" },
      { label: "상수", detail: "상수 선언", insertText: "상수", kind: "Keyword" },
      { label: "만약", detail: "조건문 (if)", insertText: "만약", kind: "Keyword" },
      { label: "라면", detail: "조건문 then", insertText: "라면", kind: "Keyword" },
      { label: "아니면", detail: "else 블록", insertText: "아니면", kind: "Keyword" },
      { label: "아니라면", detail: "else if 블록", insertText: "아니라면", kind: "Keyword" },
      { label: "반복", detail: "반복문", insertText: "반복", kind: "Keyword" },
      { label: "동안", detail: "while 반복", insertText: "동안", kind: "Keyword" },
      { label: "부터", detail: "범위 시작 (for-range)", insertText: "부터", kind: "Keyword" },
      { label: "까지", detail: "범위 끝 (for-range)", insertText: "까지", kind: "Keyword" },
      { label: "각각", detail: "forEach 반복", insertText: "각각", kind: "Keyword" },
      { label: "에서", detail: "forEach 소스", insertText: "에서", kind: "Keyword" },
      { label: "멈춤", detail: "반복 중단 (break)", insertText: "멈춤", kind: "Keyword" },
      { label: "계속", detail: "다음 반복 (continue)", insertText: "계속", kind: "Keyword" },
      { label: "함수", detail: "함수 선언", insertText: "함수", kind: "Keyword" },
      { label: "리턴", detail: "값 반환 (return)", insertText: "리턴", kind: "Keyword" },
      { label: "클래스", detail: "클래스 선언", insertText: "클래스", kind: "Keyword" },
      { label: "자기", detail: "현재 인스턴스 (this)", insertText: "자기", kind: "Keyword" },
      { label: "부모", detail: "부모 클래스 (super)", insertText: "부모", kind: "Keyword" },
      { label: "생성", detail: "생성자 함수", insertText: "생성", kind: "Keyword" },
      { label: "생성자", detail: "생성자 함수", insertText: "생성자", kind: "Keyword" },
      { label: "새로운", detail: "인스턴스 생성 (new)", insertText: "새로운", kind: "Keyword" },
      { label: "시도", detail: "try 블록", insertText: "시도", kind: "Keyword" },
      { label: "실패", detail: "catch 블록", insertText: "실패", kind: "Keyword" },
      { label: "마침내", detail: "finally 블록", insertText: "마침내", kind: "Keyword" },
      { label: "비교", detail: "match/switch 문", insertText: "비교", kind: "Keyword" },
      { label: "경우", detail: "case 블록", insertText: "경우", kind: "Keyword" },
      { label: "기본", detail: "default 블록", insertText: "기본", kind: "Keyword" },
      { label: "가져오기", detail: "모듈 가져오기 (import)", insertText: "가져오기", kind: "Keyword" },
      { label: "참", detail: "true", insertText: "참", kind: "Keyword" },
      { label: "거짓", detail: "false", insertText: "거짓", kind: "Keyword" },
      { label: "없음", detail: "null", insertText: "없음", kind: "Keyword" },
      { label: "그리고", detail: "논리 AND (&&)", insertText: "그리고", kind: "Keyword" },
      { label: "또는", detail: "논리 OR (||)", insertText: "또는", kind: "Keyword" },
      { label: "아님", detail: "논리 NOT (!)", insertText: "아님", kind: "Keyword" },
      { label: "오류", detail: "에러 발생", insertText: "오류", kind: "Keyword" },
    ]);
  });
});
