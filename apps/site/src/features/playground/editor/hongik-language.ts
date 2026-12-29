import type { editor, languages } from "monaco-editor";
import { darkPalette, lightPalette, type CodePalette } from "~/lib/code-palette";
import { OPENS_BLOCK } from "~/lib/opens-block";
import { BUILTIN_FUNCTIONS, CONJUGATED_BUILTINS } from "./hongik-builtins";
import { wordsIn } from "./hongik-keywords";

export const HONGIK_LANGUAGE_ID = "hongik";

export const hongikLanguageConfig: languages.LanguageConfiguration = {
  comments: {
    lineComment: "//",
    blockComment: ["/*", "*/"],
  },
  brackets: [
    ["{", "}"],
    ["[", "]"],
    ["(", ")"],
  ],
  autoClosingPairs: [
    { open: "{", close: "}", notIn: ["string"] },
    { open: "[", close: "]", notIn: ["string"] },
    { open: "(", close: ")", notIn: ["string"] },
    { open: '"', close: '"', notIn: ["string"] },
    { open: "'", close: "'", notIn: ["string"] },
  ],
  indentationRules: {
    increaseIndentPattern: OPENS_BLOCK,
    // Monaco는 짝을 보지 않고 내어 쓴다. 짝에 맞추는 일은 align-clause.ts가 한다.
    decreaseIndentPattern: /(?!)/,
  },
};

export const hongikTokensProvider: languages.IMonarchLanguage = {
  controlKeywords: wordsIn("controlKeywords"),

  typeKeywords: wordsIn("typeKeywords"),

  declarationKeywords: wordsIn("declarationKeywords"),

  selfKeywords: wordsIn("selfKeywords"),

  constantLiterals: wordsIn("constantLiterals"),

  builtinFunctions: BUILTIN_FUNCTIONS.map((builtin) => builtin.label),

  conjugatedBuiltins: CONJUGATED_BUILTINS,

  controlVerbs: ["돌려준다", "생산한다", "중단한다", "계속한다"],

  operators: [
    "=", ">", "<", "!", "~",
    "==", "!=", "<=", ">=",
    "+", "-", "*", "/", "%",
    "&&", "||",
  ],

  symbols: /[=><!~?:&|+\-*/^%]+/,

  tokenizer: {
    root: [
      [/\/\/.*$/, "comment"],
      [/\/\*/, "comment", "@comment"],

      [/"/, "string", "@string_double"],
      [/'/, "string", "@string_single"],

      [/(전)(까지)(?=\s*:|\s+[^\s=])/, ["keyword.control", "keyword.control"]],

      // 앞말에 붙여 쓴 문법 낱말: 끝까지, 3까지, 명단에서, 회원이라면
      [/(\d+|[가-힣a-zA-Z_][가-힣a-zA-Z0-9_]*?)(까지)(\s+)(포함)(?![가-힣a-zA-Z0-9_]|\s*\()/, [{ cases: { "\\d+": "number", "@default": "identifier" } }, "keyword.control", "white", "keyword.control"]],
      [/(\d+|[가-힣a-zA-Z_][가-힣a-zA-Z0-9_]*?)(이라면|라면|동안|부터|까지|에서)(?=\s*:|\s+[^\s=])/, [{ cases: { "\\d+": "number", "@default": "identifier" } }, "keyword.control"]],

      [/\d*\.\d+([eE][-+]?\d+)?/, "number.float"],
      [/\d+/, "number"],

      // '포함'은 내장 함수 이름이지만 '까지' 뒤에서는 문법에 쓰는 낱말이다
      [/(까지)(\s+)(포함)(?![가-힣a-zA-Z0-9_]|\s*\()/, ["keyword.control", "white", "keyword.control"]],

      [/[가-힣a-zA-Z_][가-힣a-zA-Z0-9_]*/, {
        cases: {
          "@controlKeywords": "keyword.control",
          "@controlVerbs": "keyword.control",
          "@typeKeywords": "keyword.type",
          "@declarationKeywords": "keyword.declaration",
          "@selfKeywords": "keyword.self",
          "@constantLiterals": "constant.language",
          "@builtinFunctions": "support.function",
          "@conjugatedBuiltins": "support.function",
          "@default": "identifier",
        },
      }],

      [/[ \t\r\n]+/, "white"],

      [/[{}()[\]]/, "@brackets"],
      [/@symbols/, {
        cases: {
          "@operators": "operator",
          "@default": "",
        },
      }],

      [/[;,.]/, "delimiter"],
    ],

    comment: [
      [/[^/*]+/, "comment"],
      [/\*\//, "comment", "@pop"],
      [/[/*]/, "comment"],
    ],

    string_double: [
      [/\{/, "string.interpolation", "@interpolation"],
      [/[^\\"{]+/, "string"],
      [/\\./, "string.escape"],
      [/"/, "string", "@pop"],
    ],

    string_single: [
      [/\{/, "string.interpolation", "@interpolation"],
      [/[^\\'{]+/, "string"],
      [/\\./, "string.escape"],
      [/'/, "string", "@pop"],
    ],

    interpolation: [
      [/[가-힣a-zA-Z_][가-힣a-zA-Z0-9_]*/, "string.interpolation"],
      [/\./, "string.interpolation"],
      [/\}/, "string.interpolation", "@pop"],
      [/./, "string"],
    ],
  },
};

function themeOf(palette: CodePalette): editor.IStandaloneThemeData {
  const rule = (token: string, color: string, fontStyle?: string) => ({ token, foreground: color.slice(1), fontStyle });
  return {
    base: palette.dark ? "vs-dark" : "vs",
    inherit: true,
    rules: [
      rule("keyword", palette.ink, "bold"),
      rule("keyword.type", palette.ink),
      rule("constant.language", palette.number),
      rule("support.function", palette.function),
      rule("identifier", palette.text),
      rule("string", palette.string),
      rule("string.escape", palette.number),
      rule("string.interpolation", palette.text),
      rule("number", palette.number),
      rule("comment", palette.comment),
      rule("operator", palette.text),
      rule("delimiter", palette.text),
    ],
    colors: {
      "editor.background": palette.paper,
      "editor.foreground": palette.text,
      "editor.lineHighlightBackground": palette.sunken,
      "editor.lineHighlightBorder": "#00000000",
      "editorCursor.foreground": palette.danger,
      "editor.selectionBackground": `${palette.ink}40`,
      "editorLineNumber.foreground": palette.comment,
      "editorLineNumber.activeForeground": palette.text,
      "editorBracketHighlight.foreground1": palette.text,
      "editorBracketHighlight.foreground2": palette.soft,
      "editorBracketHighlight.foreground3": palette.ink,
    },
  };
}

export const hongikLightTheme = themeOf(lightPalette);
export const hongikDarkTheme = themeOf(darkPalette);
