import type * as MonacoEditor from "monaco-editor";
import type { languages, editor, IRange } from "monaco-editor";
import { BUILTIN_FUNCTIONS } from "./hongik-builtins";
import { keywordCompletionItems } from "./hongik-keywords";

const snippetCompletions: {
  label: string;
  detail: string;
  documentation: string;
  insertText: string;
}[] = [
  {
    label: "함수 정의",
    detail: "함수 선언 템플릿",
    documentation: "새로운 함수를 정의합니다.\n\n함수 이름(타입 매개변수) -> 반환타입:\n    리턴 값",
    insertText: [
      "함수 ${1:이름}(${2:매개변수}) -> ${3:정수}:",
      "\t리턴 ${4:값}",
    ].join("\n"),
  },
  {
    label: "만약-라면",
    detail: "조건문 템플릿",
    documentation: "조건 분기문을 생성합니다.\n\n만약 조건 라면:\n    ...",
    insertText: [
      "만약 ${1:조건} 라면:",
      "\t${2:// 참일 때}",
    ].join("\n"),
  },
  {
    label: "만약-아니면",
    detail: "조건문 + else 템플릿",
    documentation: "조건 분기문과 else 블록을 생성합니다.\n\n만약 조건 라면:\n    ...\n아니면:\n    ...",
    insertText: [
      "만약 ${1:조건} 라면:",
      "\t${2:// 참일 때}",
      "아니면:",
      "\t${3:// 거짓일 때}",
    ].join("\n"),
  },
  {
    label: "반복 동안 (while)",
    detail: "while 반복문 템플릿",
    documentation: "조건 기반 반복문을 생성합니다.\n\n반복 조건 동안:\n    ...",
    insertText: [
      "반복 ${1:조건} 동안:",
      "\t${2:// 본문}",
    ].join("\n"),
  },
  {
    label: "반복 부터 까지 (for-range)",
    detail: "범위 반복문 템플릿",
    documentation: "범위 기반 반복문을 생성합니다.\n\n반복 정수 i = 1 부터 10 까지:\n    출력(i)",
    insertText: [
      "반복 정수 ${1:i} = ${2:1} 부터 ${3:10} 까지:",
      "\t${4:// 본문}",
    ].join("\n"),
  },
  {
    label: "반복 부터 전까지 (끝 값 빼기)",
    detail: "끝 값 앞에서 멈추는 반복문 템플릿",
    documentation: "끝 값 앞에서 멈추는 반복문을 생성합니다.\n\n반복 정수 i = 0 부터 5 전까지:\n    출력(i)",
    insertText: [
      "반복 정수 ${1:i} = ${2:0} 부터 ${3:10} 전까지:",
      "\t${4:// 본문}",
    ].join("\n"),
  },
  {
    label: "각각 에서 (forEach)",
    detail: "forEach 반복문 템플릿",
    documentation: "배열의 각 원소를 순회합니다.\n\n각각 정수 원소 배열 에서:\n    출력(원소)",
    insertText: [
      "각각 ${1:정수} ${2:원소} ${3:배열} 에서:",
      "\t${4:// 본문}",
    ].join("\n"),
  },
  {
    label: "번 반복",
    detail: "횟수 반복문 템플릿",
    documentation: "정한 횟수만큼 반복합니다.\n\n3번 반복:\n    \"안녕\"을 출력한다",
    insertText: ["${1:3}번 반복:", "\t${2:// 본문}"].join("\n"),
  },
  {
    label: "의 … 마다 (forEach)",
    detail: "원소마다 반복하는 문장 템플릿",
    documentation: "배열의 원소마다 반복합니다.\n\n명단의 문자 이름마다:\n    이름을 출력한다",
    insertText: ["${1:명단}의 ${2:문자} ${3:이름}마다:", "\t${4:// 본문}"].join("\n"),
  },
  {
    label: "것만 고른 결과 (filter)",
    detail: "조건에 맞는 원소 고르기",
    documentation: "조건에 맞는 원소만 담은 배열을 만듭니다.\n\n점수에서 60 이상인 것만 고른 결과",
    insertText: "${1:점수}에서 ${2:60 이상인} 것만 고른 결과",
  },
  {
    label: "클래스 정의",
    detail: "클래스 선언 템플릿",
    documentation: "새로운 클래스를 정의합니다.\n\n클래스 이름:\n    속성\n    생성(매개변수):\n        ...",
    insertText: [
      "클래스 ${1:이름}:",
      "\t${2:문자} ${3:속성}",
      "",
      "\t생성(${4:매개변수}):",
      "\t\t자기.${3:속성} = ${4:매개변수}",
      "",
      "\t함수 ${5:메서드}() -> ${6:문자}:",
      "\t\t${7:리턴 자기.${3:속성}}",
    ].join("\n"),
  },
  {
    label: "시도-실패",
    detail: "try-catch 템플릿",
    documentation: "에러 처리 블록을 생성합니다.\n\n시도:\n    ...\n실패 오류:\n    출력(오류)",
    insertText: [
      "시도:",
      "\t${1:// 시도할 코드}",
      "실패 ${2:오류}:",
      "\t출력(${2:오류})",
    ].join("\n"),
  },
  {
    label: "비교문 (match/switch)",
    detail: "match/switch 템플릿",
    documentation: "값에 따라 분기하는 비교문을 생성합니다.\n\n비교 값:\n    경우 1:\n        ...\n    기본:\n        ...",
    insertText: [
      "비교 ${1:값}:",
      "\t경우 ${2:1}:",
      "\t\t${3:// 처리}",
      "\t경우 ${4:2}:",
      "\t\t${5:// 처리}",
      "\t기본:",
      "\t\t${6:// 기본 처리}",
    ].join("\n"),
  },
  {
    label: "변수 선언 (정수)",
    detail: "정수형 변수 선언",
    documentation: "정수형 변수를 선언합니다.\n\n정수 변수명 = 0",
    insertText: "정수 ${1:변수명} = ${2:0}",
  },
  {
    label: "변수 선언 (문자)",
    detail: "문자열 변수 선언",
    documentation: '문자열 변수를 선언합니다.\n\n문자 변수명 = "값"',
    insertText: '문자 ${1:변수명} = "${2:값}"',
  },
  {
    label: "변수 선언 (배열)",
    detail: "배열 변수 선언",
    documentation: "배열 변수를 선언합니다.\n\n배열 목록 = [1, 2, 3]",
    insertText: "배열 ${1:목록} = [${2:값}]",
  },
  {
    label: "변수 선언 (사전)",
    detail: "사전 변수 선언",
    documentation: '사전 변수를 선언합니다.\n\n사전 정보 = {"키": "값"}',
    insertText: '사전 ${1:정보} = {"${2:키}": "${3:값}"}',
  },
  {
    label: "출력문",
    detail: "출력 함수 호출",
    documentation: '값을 콘솔에 출력합니다.\n\n출력("메시지")',
    insertText: '출력(${1:"메시지"})',
  },
  {
    label: "가져오기 (import)",
    detail: "모듈 가져오기 템플릿",
    documentation: '외부 파일을 가져옵니다.\n\n가져오기 "파일명.hik"',
    insertText: '가져오기 "${1:파일명.hik}"',
  },
];

export function registerHongikCompletions(
  monacoInstance: typeof MonacoEditor,
  languageId: string
): void {
  monacoInstance.languages.registerCompletionItemProvider(languageId, {
    provideCompletionItems(
      model: editor.ITextModel,
      position: { lineNumber: number; column: number }
    ): languages.ProviderResult<languages.CompletionList> {
      const word = model.getWordUntilPosition(position);
      const range: IRange = {
        startLineNumber: position.lineNumber,
        endLineNumber: position.lineNumber,
        startColumn: word.startColumn,
        endColumn: word.endColumn,
      };

      const suggestions: languages.CompletionItem[] = [];

      for (const kw of keywordCompletionItems()) {
        suggestions.push({
          label: kw.label,
          kind: monacoInstance.languages.CompletionItemKind.Keyword,
          detail: kw.detail,
          insertText: kw.insertText,
          range,
        });
      }

      for (const fn of BUILTIN_FUNCTIONS) {
        suggestions.push({
          label: fn.label,
          kind: monacoInstance.languages.CompletionItemKind.Function,
          detail: fn.detail,
          documentation: fn.documentation,
          insertText: fn.insertText,
          insertTextRules:
            monacoInstance.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          range,
        });
      }

      for (const snip of snippetCompletions) {
        suggestions.push({
          label: snip.label,
          kind: monacoInstance.languages.CompletionItemKind.Snippet,
          detail: snip.detail,
          documentation: snip.documentation,
          insertText: snip.insertText,
          insertTextRules:
            monacoInstance.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          range,
        });
      }

      return { suggestions };
    },
  });
}
