import type { editor } from "monaco-editor";
import { useEffect } from "react";
import { useStore } from "react-redux";
import { setErrorLine } from "../store/execution";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import type { RootState } from "../store/store";

// 값을 monaco에서 가져오면 에디터 번들이 첫 화면에 딸려 온다.
const NEVER_GROWS_WHEN_TYPING_AT_EDGES: editor.TrackedRangeStickiness.NeverGrowsWhenTypingAtEdges = 1;

/** 마지막으로 실행한 탭을 보고 있으면 오류가 난 줄을 칠한다. 그 줄을 고치면 지우고, 다른 줄을 고치면 따라간다. */
export function useErrorLine(editorInstance: editor.IStandaloneCodeEditor | null): void {
  const dispatch = useAppDispatch();
  const activeTabId = useAppSelector((state) => state.tabs.activeTabId);
  const errorLine = useAppSelector(selectErrorLine);
  const isRunning = useAppSelector((state) => state.execution.isRunning);
  const store = useStore<RootState>();

  // errorLine은 다른 줄을 고칠 때도 바뀐다. 그때 화면을 옮기지 않도록 실행이 끝날 때만 본다.
  useEffect(() => {
    const failedLine = selectErrorLine(store.getState());
    if (!isRunning && failedLine) editorInstance?.revealLineInCenterIfOutsideViewport(failedLine);
  }, [editorInstance, isRunning, store]);

  useEffect(() => {
    if (!editorInstance || !errorLine) return;
    const highlight = editorInstance.createDecorationsCollection([
      {
        range: { startLineNumber: errorLine, startColumn: 1, endLineNumber: errorLine, endColumn: 1 },
        options: { isWholeLine: true, className: "error-line-highlight", stickiness: NEVER_GROWS_WHEN_TYPING_AT_EDGES },
      },
    ]);
    let markedLine = errorLine;
    const edits = editorInstance.onDidChangeModelContent(({ changes }) => {
      if (changes.some(({ range }) => range.startLineNumber <= markedLine && markedLine <= range.endLineNumber)) {
        highlight.clear();
        edits.dispose();
        dispatch(setErrorLine(null));
        return;
      }
      const movedLine = highlight.getRange(0)?.startLineNumber ?? markedLine;
      if (movedLine === markedLine) return;
      markedLine = movedLine;
      dispatch(setErrorLine(movedLine));
    });
    return () => {
      edits.dispose();
      highlight.clear();
    };
  }, [activeTabId, dispatch, editorInstance, errorLine]);
}

function selectErrorLine({ execution, tabs }: RootState): number | null {
  return execution.ranTabId === tabs.activeTabId ? execution.errorLine : null;
}
