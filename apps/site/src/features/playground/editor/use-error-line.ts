import type { editor } from "monaco-editor";
import { useEffect } from "react";
import { useAppSelector } from "../store/hooks";

/** 마지막으로 실행한 탭을 보고 있으면 오류가 난 줄을 칠한다. */
export function useErrorLine(editorInstance: editor.IStandaloneCodeEditor | null): void {
  const activeTabId = useAppSelector((state) => state.tabs.activeTabId);
  const errorLine = useAppSelector((state) =>
    state.execution.ranTabId === state.tabs.activeTabId ? state.execution.errorLine : null,
  );

  useEffect(() => {
    if (!editorInstance || !errorLine) return;
    const highlight = editorInstance.createDecorationsCollection([
      {
        range: { startLineNumber: errorLine, startColumn: 1, endLineNumber: errorLine, endColumn: 1 },
        options: { isWholeLine: true, className: "error-line-highlight", glyphMarginClassName: "error-line-glyph" },
      },
    ]);
    return () => highlight.clear();
  }, [activeTabId, editorInstance, errorLine]);
}
