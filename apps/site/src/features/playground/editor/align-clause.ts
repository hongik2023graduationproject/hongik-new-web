import type { editor } from "monaco-editor";
import { clauseIndentation, indentationOf } from "~/lib/clause-indentation";

/** `아니면:`이나 `실패 오류:`의 콜론을 치면 짝이 되는 줄에 맞춘다. */
export function alignClauseOnColon(editorInstance: editor.IStandaloneCodeEditor): void {
  editorInstance.onDidChangeModelContent(({ changes, isFlush, isRedoing, isUndoing }) => {
    if (isFlush || isRedoing || isUndoing || changes.length !== 1 || changes[0]!.text !== ":") return;
    // 글자를 넣는 동작이 커서까지 옮긴 뒤에 고친다.
    queueMicrotask(() => align(editorInstance));
  });
}

function align(editorInstance: editor.IStandaloneCodeEditor): void {
  const model = editorInstance.getModel();
  const position = editorInstance.getPosition();
  if (!model || !position) return;

  const { lineNumber, column } = position;
  const lines = model.getLinesContent();
  const line = lines[lineNumber - 1]!.slice(0, column - 1);
  const current = indentationOf(line);
  const indentation = clauseIndentation(lines.slice(0, lineNumber - 1), line);
  if (indentation === null || indentation === current) return;

  editorInstance.pushUndoStop();
  editorInstance.executeEdits("hongik.alignClause", [
    {
      range: { startLineNumber: lineNumber, startColumn: 1, endLineNumber: lineNumber, endColumn: current.length + 1 },
      text: indentation,
    },
  ]);
  editorInstance.pushUndoStop();
}
