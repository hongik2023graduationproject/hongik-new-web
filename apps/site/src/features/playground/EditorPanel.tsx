import { useAppDispatch, useAppSelector } from "./store/hooks";
import { selectActiveCode } from "./store/selectors";
import { setActiveCode } from "./store/tabs";
import { TabBar } from "./TabBar";
import {
  HONGIK_LANGUAGE_ID,
  hongikLanguageConfig,
  hongikTokensProvider,
  hongikDarkTheme,
  hongikLightTheme,
} from "./editor/hongik-language";
import { registerHongikCompletions } from "./editor/hongik-completions";
import type { OnMount } from "@monaco-editor/react";
import { lazy, Suspense, useEffect, useRef, useState, useCallback } from "react";
import type { editor } from "monaco-editor";

// 에디터 번들(monaco 코어 + 워커)은 크므로 별도 청크로 늦게 불러온다.
// editor/monaco.ts가 loader.config({ monaco })로 CDN 대신 번들된 monaco를 쓰게 한다.
const MonacoEditor = lazy(() =>
  Promise.all([import("@monaco-editor/react"), import("./editor/monaco")]).then(([reactMod]) => ({
    default: reactMod.default,
  })),
);

function EditorLoading() {
  return (
    <div className="flex h-full items-center justify-center bg-muted/50">
      <p className="text-muted-foreground">에디터 로딩 중...</p>
    </div>
  );
}

let completionsRegistered = false;

interface CursorInfo {
  line: number;
  column: number;
}

export function EditorPanel() {
  const dispatch = useAppDispatch();
  const code = useAppSelector(selectActiveCode);
  const theme = useAppSelector((state) => state.preferences.theme);
  const errorLine = useAppSelector((state) => state.execution.errorLine);
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);
  const decorationsRef = useRef<editor.IEditorDecorationsCollection | null>(null);

  const [cursor, setCursor] = useState<CursorInfo>({ line: 1, column: 1 });

  const totalLines = code.split("\n").length;
  const charCount = code.length;

  const handleCursorChange = useCallback((e: editor.ICursorPositionChangedEvent) => {
    setCursor({ line: e.position.lineNumber, column: e.position.column });
  }, []);

  const handleEditorMount: OnMount = (editorInstance, monaco) => {
    editorRef.current = editorInstance;

    if (!monaco.languages.getLanguages().some((l: { id: string }) => l.id === HONGIK_LANGUAGE_ID)) {
      monaco.languages.register({ id: HONGIK_LANGUAGE_ID });
      monaco.languages.setLanguageConfiguration(
        HONGIK_LANGUAGE_ID,
        hongikLanguageConfig
      );
      monaco.languages.setMonarchTokensProvider(
        HONGIK_LANGUAGE_ID,
        hongikTokensProvider
      );
    }

    // Register completions only once
    if (!completionsRegistered) {
      registerHongikCompletions(monaco, HONGIK_LANGUAGE_ID);
      completionsRegistered = true;
    }

    monaco.editor.defineTheme("hongik-dark", hongikDarkTheme);
    monaco.editor.defineTheme("hongik-light", hongikLightTheme);
    monaco.editor.setTheme(theme === "dark" ? "hongik-dark" : "hongik-light");

    // 글꼴이 늦게 도착하면 Monaco가 처음 잰 글자 폭으로 커서를 그린다.
    void document.fonts.load("15px 'Nanum Gothic Coding'", "가a").then(() => monaco.editor.remeasureFonts());

    // Listen for cursor position changes
    editorInstance.onDidChangeCursorPosition(handleCursorChange);

    // Set initial cursor info
    const pos = editorInstance.getPosition();
    if (pos) {
      setCursor({ line: pos.lineNumber, column: pos.column });
    }
  };

  // Error line highlighting
  useEffect(() => {
    const editorInstance = editorRef.current;
    if (!editorInstance) return;

    if (decorationsRef.current) {
      decorationsRef.current.clear();
      decorationsRef.current = null;
    }

    if (errorLine !== null && errorLine > 0) {
      decorationsRef.current = editorInstance.createDecorationsCollection([
        {
          range: {
            startLineNumber: errorLine,
            startColumn: 1,
            endLineNumber: errorLine,
            endColumn: 1,
          },
          options: {
            isWholeLine: true,
            className: "error-line-highlight",
            glyphMarginClassName: "error-line-glyph",
          },
        },
      ]);
    }
  }, [errorLine]);

  return (
    <div className="flex h-full flex-col" data-onboarding="editor">
      <TabBar />
      <div className="flex-1 min-h-0">
        <Suspense fallback={<EditorLoading />}>
          <MonacoEditor
            height="100%"
            language={HONGIK_LANGUAGE_ID}
            theme={theme === "dark" ? "hongik-dark" : "hongik-light"}
            value={code}
            onChange={(value) => dispatch(setActiveCode(value ?? ""))}
            onMount={handleEditorMount}
            options={{
              fontSize: 15,
              lineHeight: 1.7,
              fontFamily: "'Nanum Gothic Coding', D2Coding, Consolas, monospace",
              minimap: { enabled: false },
              scrollBeyondLastLine: false,
              padding: { top: 16 },
              lineNumbers: "on",
              renderLineHighlight: "line",
              bracketPairColorization: { enabled: true },
              automaticLayout: true,
              tabSize: 4,
              wordWrap: "on",
              glyphMargin: true,
              suggest: {
                showKeywords: true,
                showSnippets: true,
              },
            }}
          />
        </Suspense>
      </div>
      <div className="flex items-center justify-between border-t bg-muted/30 px-4 py-1 text-xs text-muted-foreground">
        <div className="flex items-center gap-3">
          <span>줄 {cursor.line}, 열 {cursor.column}</span>
        </div>
        <div className="flex items-center gap-3">
          <span>{totalLines}줄</span>
          <span>{charCount}자</span>
        </div>
      </div>
    </div>
  );
}
