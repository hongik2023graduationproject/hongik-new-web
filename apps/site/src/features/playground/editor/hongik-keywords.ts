export type HighlightGroup = "controlKeywords" | "typeKeywords" | "declarationKeywords" | "selfKeywords" | "constantLiterals";

export interface HongikKeyword {
  word: string;
  highlight: HighlightGroup;
  detail: string;
}

export const HONGIK_KEYWORDS: readonly HongikKeyword[] = [
  { word: "정수", highlight: "typeKeywords", detail: "정수형 타입" },
  { word: "실수", highlight: "typeKeywords", detail: "실수형 타입" },
  { word: "문자", highlight: "typeKeywords", detail: "문자열 타입" },
  { word: "논리", highlight: "typeKeywords", detail: "논리형 타입 (참/거짓)" },
  { word: "배열", highlight: "typeKeywords", detail: "배열 타입" },
  { word: "사전", highlight: "typeKeywords", detail: "사전(딕셔너리) 타입" },
  { word: "만약", highlight: "controlKeywords", detail: "조건문 (if)" },
  { word: "라면", highlight: "controlKeywords", detail: "조건문 then" },
  { word: "아니면", highlight: "controlKeywords", detail: "else 블록" },
  { word: "반복", highlight: "controlKeywords", detail: "반복문" },
  { word: "동안", highlight: "controlKeywords", detail: "while 반복" },
  { word: "부터", highlight: "controlKeywords", detail: "범위 시작 (for-range)" },
  { word: "까지", highlight: "controlKeywords", detail: "범위 끝 (for-range)" },
  { word: "각각", highlight: "controlKeywords", detail: "forEach 반복" },
  { word: "에서", highlight: "controlKeywords", detail: "forEach 소스" },
  { word: "중단", highlight: "controlKeywords", detail: "반복 중단 (break)" },
  { word: "계속", highlight: "controlKeywords", detail: "다음 반복 (continue)" },
  { word: "리턴", highlight: "controlKeywords", detail: "값 반환 (return)" },
  { word: "생산", highlight: "controlKeywords", detail: "제너레이터 값 내보내기 (yield)" },
  { word: "시도", highlight: "controlKeywords", detail: "try 블록" },
  { word: "실패", highlight: "controlKeywords", detail: "catch 블록" },
  { word: "비교", highlight: "controlKeywords", detail: "match/switch 문" },
  { word: "경우", highlight: "controlKeywords", detail: "case 블록" },
  { word: "기본", highlight: "controlKeywords", detail: "default 블록" },
  { word: "가져오기", highlight: "controlKeywords", detail: "모듈 가져오기 (import)" },
  { word: "그리고", highlight: "controlKeywords", detail: "둘 다 참 (&&)" },
  { word: "또는", highlight: "controlKeywords", detail: "하나라도 참 (||)" },
  { word: "함수", highlight: "declarationKeywords", detail: "함수 선언" },
  { word: "클래스", highlight: "declarationKeywords", detail: "클래스 선언" },
  { word: "생성", highlight: "declarationKeywords", detail: "생성자 함수" },
  { word: "자기", highlight: "selfKeywords", detail: "현재 인스턴스 (this)" },
  { word: "부모", highlight: "selfKeywords", detail: "부모 클래스 (super)" },
  { word: "참", highlight: "constantLiterals", detail: "참 (true)" },
  { word: "거짓", highlight: "constantLiterals", detail: "거짓 (false)" },
  { word: "true", highlight: "constantLiterals", detail: "'참'과 같은 값" },
  { word: "false", highlight: "constantLiterals", detail: "'거짓'과 같은 값" },
  { word: "없음", highlight: "constantLiterals", detail: "null" },
];

export function wordsIn(group: HighlightGroup): string[] {
  return HONGIK_KEYWORDS.filter((keyword) => keyword.highlight === group).map((keyword) => keyword.word);
}

export function keywordCompletionItems(): { label: string; detail: string; insertText: string; kind: "Keyword" }[] {
  return HONGIK_KEYWORDS.map(({ word, detail }) => ({ label: word, detail, insertText: word, kind: "Keyword" }));
}
