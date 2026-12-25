import type { OnMount } from "@monaco-editor/react";
import type { editor } from "monaco-editor";
import { lazy, Suspense, useState } from "react";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { selectActiveCode } from "../store/selectors";
import { setActiveCode } from "../store/tabs";
import { alignClauseOnColon } from "./align-clause";
import { CodePreview } from "./CodePreview";
import { HONGIK_LANGUAGE_ID } from "./hongik-language";
import { leaveWithTabAfterEscape } from "./leave-with-tab";
import { overtypeClosingQuote } from "./overtype-quote";
import { registerHongik } from "./register-language";
import { TabBar } from "./TabBar";
import { useErrorLine } from "./use-error-line";

// 에디터 번들(monaco 코어 + 워커)은 크므로 별도 청크로 늦게 불러온다.
// monaco.ts가 loader.config({ monaco })로 CDN 대신 번들된 monaco를 쓰게 한다.
const MonacoEditor = lazy(() =>
  Promise.all([import("@monaco-editor/react"), import("./monaco")]).then(([reactMod]) => ({
    default: reactMod.default,
  })),
);

const EDITOR_OPTIONS: editor.IStandaloneEditorConstructionOptions = {
  ariaLabel: "코드 에디터. 나가려면 Esc를 누른 다음 Tab을 누르세요.",
  lineHeight: 1.7,
  fontFamily: "'JetBrains Mono Variable', 'Pretendard Variable', Consolas, monospace",
  fontLigatures: false,
  minimap: { enabled: false },
  scrollBeyondLastLine: false,
  padding: { top: 16 },
  lineNumbers: "on",
  renderLineHighlight: "line",
  bracketPairColorization: { enabled: true },
  automaticLayout: true,
  tabSize: 4,
  autoIndent: "full",
  autoSurround: "never",
  wordWrap: "on",
  acceptSuggestionOnEnter: "off",
  glyphMargin: false,
  lineNumbersMinChars: 3,
  hideCursorInOverviewRuler: true,
  suggest: {
    showKeywords: true,
    showSnippets: true,
  },
};

/** iPhone은 글자가 16px보다 작은 입력 칸을 누르면 화면을 확대하고 되돌리지 않는다. */
function editorOptions(): editor.IStandaloneEditorConstructionOptions {
  return { ...EDITOR_OPTIONS, fontSize: window.matchMedia("(pointer: coarse)").matches ? 16 : 15 };
}

export function EditorPanel() {
  const dispatch = useAppDispatch();
  const code = useAppSelector(selectActiveCode);
  const activeTabId = useAppSelector((state) => state.tabs.activeTabId);
  const theme = useAppSelector((state) => state.preferences.theme) === "dark" ? "hongik-dark" : "hongik-light";
  // 화면 폭이 바뀌면 에디터를 새로 만든다. 준비되면 오류 줄을 다시 칠하도록 상태로 둔다.
  const [editorInstance, setEditorInstance] = useState<editor.IStandaloneCodeEditor | null>(null);
  const [options] = useState(editorOptions);
  const [cursor, setCursor] = useState({ line: 1, column: 1 });
  useErrorLine(editorInstance);

  const handleMount: OnMount = (mountedEditor, monaco) => {
    registerHongik(monaco);
    monaco.editor.setTheme(theme);
    // 글꼴이 늦게 도착하면 Monaco가 처음 잰 글자 폭으로 커서를 그린다.
    void Promise.all([
      document.fonts.load("15px 'JetBrains Mono Variable'", "a"),
      document.fonts.load("15px 'Pretendard Variable'", "가"),
    ]).then(() => monaco.editor.remeasureFonts());

    mountedEditor.onDidChangeCursorPosition(({ position }) =>
      setCursor({ line: position.lineNumber, column: position.column }),
    );
    // Monaco는 Windows와 iPhone에서 한 줄짜리 글의 줄바꿈을 CRLF로 정한다. 그러면 여러 줄 문자열의 길이가 달라진다.
    const keepLineFeeds = () => mountedEditor.getModel()?.setEOL(monaco.editor.EndOfLineSequence.LF);
    keepLineFeeds();
    mountedEditor.onDidChangeModel(keepLineFeeds);
    leaveWithTabAfterEscape(mountedEditor, monaco);
    alignClauseOnColon(mountedEditor);
    overtypeClosingQuote(mountedEditor, monaco);
    setEditorInstance(mountedEditor);
  };

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-lg border bg-card" data-onboarding="editor">
      <TabBar />
      <div className="flex-1 min-h-0">
        <Suspense fallback={<CodePreview code={code} />}>
          <MonacoEditor
            height="100%"
            // 탭마다 모델을 따로 두어야 되돌리기가 다른 탭의 코드를 불러오지 않는다.
            path={activeTabId}
            language={HONGIK_LANGUAGE_ID}
            theme={theme}
            loading={<CodePreview code={code} />}
            value={code}
            onChange={(value) => dispatch(setActiveCode(value ?? ""))}
            onMount={handleMount}
            options={options}
          />
        </Suspense>
      </div>
      <div className="flex items-center justify-between px-5 py-2 text-xs text-muted-foreground">
        <div className="flex items-center gap-3">
          <span>{editorInstance ? `줄 ${cursor.line}, 열 ${cursor.column}` : "에디터를 불러오는 중..."}</span>
        </div>
        <div className="flex items-center gap-3">
          <span>{code.split("\n").length}줄</span>
          <span>{code.length}자</span>
        </div>
      </div>
    </div>
  );
}
