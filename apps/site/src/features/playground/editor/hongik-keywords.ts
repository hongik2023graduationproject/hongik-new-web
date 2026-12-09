export type HighlightGroup = "controlKeywords" | "typeKeywords" | "declarationKeywords" | "selfKeywords" | "constantLiterals";

export interface HongikKeyword {
  word: string;
  highlight: HighlightGroup | null;
  detail: string;
}

export const HONGIK_KEYWORDS: readonly HongikKeyword[] = [
  { word: "정수", highlight: "typeKeywords", detail: "정수형 타입" },
  { word: "실수", highlight: "typeKeywords", detail: "실수형 타입" },
  { word: "문자", highlight: "typeKeywords", detail: "문자열 타입" },
  { word: "논리", highlight: "typeKeywords", detail: "논리형 타입 (true/false)" },
  { word: "불린", highlight: "typeKeywords", detail: "불린형 타입" },
  { word: "배열", highlight: "typeKeywords", detail: "배열 타입" },
  { word: "사전", highlight: "typeKeywords", detail: "사전(딕셔너리) 타입" },
  { word: "상수", highlight: "typeKeywords", detail: "상수 선언" },
  { word: "만약", highlight: "controlKeywords", detail: "조건문 (if)" },
  { word: "라면", highlight: "controlKeywords", detail: "조건문 then" },
  { word: "아니면", highlight: "controlKeywords", detail: "else 블록" },
  { word: "아니라면", highlight: "controlKeywords", detail: "else if 블록" },
  { word: "반복", highlight: "controlKeywords", detail: "반복문" },
  { word: "동안", highlight: "controlKeywords", detail: "while 반복" },
  { word: "부터", highlight: "controlKeywords", detail: "범위 시작 (for-range)" },
  { word: "까지", highlight: "controlKeywords", detail: "범위 끝 (for-range)" },
  { word: "각각", highlight: "controlKeywords", detail: "forEach 반복" },
  { word: "에서", highlight: "controlKeywords", detail: "forEach 소스" },
  { word: "멈춤", highlight: "controlKeywords", detail: "반복 중단 (break)" },
  { word: "계속", highlight: "controlKeywords", detail: "다음 반복 (continue)" },
  { word: "함수", highlight: "declarationKeywords", detail: "함수 선언" },
  { word: "리턴", highlight: "controlKeywords", detail: "값 반환 (return)" },
  { word: "클래스", highlight: "declarationKeywords", detail: "클래스 선언" },
  { word: "자기", highlight: "selfKeywords", detail: "현재 인스턴스 (this)" },
  { word: "부모", highlight: "selfKeywords", detail: "부모 클래스 (super)" },
  { word: "생성", highlight: "declarationKeywords", detail: "생성자 함수" },
  { word: "생성자", highlight: "declarationKeywords", detail: "생성자 함수" },
  { word: "새로운", highlight: "declarationKeywords", detail: "인스턴스 생성 (new)" },
  { word: "시도", highlight: "controlKeywords", detail: "try 블록" },
  { word: "실패", highlight: "controlKeywords", detail: "catch 블록" },
  { word: "마침내", highlight: "controlKeywords", detail: "finally 블록" },
  { word: "비교", highlight: "controlKeywords", detail: "match/switch 문" },
  { word: "경우", highlight: "controlKeywords", detail: "case 블록" },
  { word: "기본", highlight: "controlKeywords", detail: "default 블록" },
  { word: "가져오기", highlight: "declarationKeywords", detail: "모듈 가져오기 (import)" },
  { word: "참", highlight: "constantLiterals", detail: "true" },
  { word: "거짓", highlight: "constantLiterals", detail: "false" },
  { word: "없음", highlight: "constantLiterals", detail: "null" },
  { word: "그리고", highlight: "controlKeywords", detail: "논리 AND (&&)" },
  { word: "또는", highlight: "controlKeywords", detail: "논리 OR (||)" },
  { word: "아님", highlight: "controlKeywords", detail: "논리 NOT (!)" },
  { word: "오류", highlight: null, detail: "에러 발생" },
];

export function wordsIn(group: HighlightGroup): string[] {
  return HONGIK_KEYWORDS.filter((keyword) => keyword.highlight === group).map((keyword) => keyword.word);
}

export function keywordCompletionItems(): { label: string; detail: string; insertText: string; kind: "Keyword" }[] {
  return HONGIK_KEYWORDS.map(({ word, detail }) => ({ label: word, detail, insertText: word, kind: "Keyword" }));
}
