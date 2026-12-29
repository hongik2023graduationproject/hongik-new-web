import type { Monaco } from "@monaco-editor/react";
import type { editor } from "monaco-editor";
import { HONGIK_LANGUAGE_ID } from "./hongik-language";

/** 문자열을 닫는 따옴표를 치면 저절로 들어간 짝을 덮어쓴다. Monaco는 짝이 여러 줄로 갈라지면 짝을 잊어 하나를 더 남긴다. */
export function overtypeClosingQuote(editorInstance: editor.IStandaloneCodeEditor, monaco: Monaco): void {
  const endsInString = (code: string) =>
    monaco.editor.tokenize(`${code} `, HONGIK_LANGUAGE_ID).at(-1)?.at(-1)?.type.startsWith("string") ?? false;

  editorInstance.onDidChangeModelContent(({ changes, isFlush, isRedoing, isUndoing }) => {
    if (isFlush || isRedoing || isUndoing || changes.length !== 1) return;
    const { text: quote, rangeOffset } = changes[0]!;
    if (quote !== '"' && quote !== "'") return;

    const code = editorInstance.getValue();
    const end = rangeOffset + 1;
    if (code[end] !== quote || !endsInString(code.slice(0, rangeOffset)) || endsInString(code.slice(0, end))) return;

    // 글자를 넣는 동작이 커서까지 옮긴 뒤에 지운다.
    queueMicrotask(() => {
      const model = editorInstance.getModel()!;
      const { lineNumber, column } = model.getPositionAt(end);
      const pair = { startLineNumber: lineNumber, startColumn: column, endLineNumber: lineNumber, endColumn: column + 1 };
      editorInstance.executeEdits("hongik.overtypeClosingQuote", [{ range: pair, text: "" }]);
    });
  });
}
