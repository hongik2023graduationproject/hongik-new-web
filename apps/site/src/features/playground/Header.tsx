import { useAppDispatch, useAppSelector } from "./store/hooks";
import { useCodeRunner } from "./hooks/use-code-runner";
import { clearOutput } from "./store/execution";
import { toggleTheme } from "./store/preferences";
import { selectActiveCode } from "./store/selectors";
import { setActiveCode } from "./store/tabs";
import { examples, categories } from "./data/examples";
import { MAX_SHARE_URL_LENGTH, buildShareUrl, playgroundUrl } from "~/lib/share-link";
import { formatCode } from "./format-code";
import { Button } from "./ui/button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "./ui/dialog";
import {
  Play,
  Sun,
  Moon,
  Square,
  Share2,
  CodeXml,
  CircleQuestionMark,
  GraduationCap,
} from "lucide-react";
import { OnboardingTutorial } from "./OnboardingTutorial";
import { useCallback, useEffect, useRef, useState } from "react";

export function Header() {
  const dispatch = useAppDispatch();
  const theme = useAppSelector((state) => state.preferences.theme);
  const code = useAppSelector(selectActiveCode);
  const executionTimeMs = useAppSelector(
    (state) => state.execution.executionTimeMs
  );

  const { run, stop, isRunning } = useCodeRunner();
  const [shareToast, setShareToast] = useState<string | null>(null);
  const shareToastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [onboardingRequested, setOnboardingRequested] = useState(false);

  const handleExampleSelect = (exampleId: string) => {
    const example = examples.find((e) => e.id === exampleId);
    if (example) {
      dispatch(setActiveCode(example.code));
      dispatch(clearOutput());
    }
  };

  const showShareToast = useCallback((message: string, durationMs = 2000) => {
    if (shareToastTimerRef.current) clearTimeout(shareToastTimerRef.current);
    setShareToast(message);
    shareToastTimerRef.current = setTimeout(() => setShareToast(null), durationMs);
  }, []);

  useEffect(() => {
    return () => {
      if (shareToastTimerRef.current) clearTimeout(shareToastTimerRef.current);
    };
  }, []);

  // 서버 없이 코드를 URL 프래그먼트(#code=)에 압축해 담는다.
  const handleShare = useCallback(async () => {
    const url = buildShareUrl(code, playgroundUrl(window.location.origin));
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      showShareToast("복사 실패 — 클립보드 권한을 확인해주세요.", 4000);
      return;
    }
    if (url.length > MAX_SHARE_URL_LENGTH) {
      showShareToast("복사됨! 링크가 길어 일부 환경에서 잘릴 수 있습니다.", 5000);
    } else {
      showShareToast("복사됨!");
    }
  }, [code, showShareToast]);

  const handleFormat = useCallback(() => {
    const formatted = formatCode(code);
    dispatch(setActiveCode(formatted));
  }, [code, dispatch]);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // Ctrl+Enter: run
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        run();
      }
      // Ctrl+S: suppress browser save dialog (persistence is automatic via middleware)
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key === "s") {
        e.preventDefault();
      }
      // Ctrl+Shift+F: format
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === "F") {
        e.preventDefault();
        handleFormat();
      }
      // ?: show help (only when not typing in an input)
      if (
        e.key === "?" &&
        !e.ctrlKey &&
        !e.metaKey &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement)
      ) {
        // Don't capture ? inside the editor (monaco handles its own events)
        const target = e.target as HTMLElement;
        if (target.closest(".monaco-editor")) return;
        e.preventDefault();
        setHelpOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [run, handleFormat]);

  return (
    <header className="flex items-center justify-between border-b px-2 sm:px-4 py-2">
      <div className="flex items-center gap-2 sm:gap-4 min-w-0">
        <h1 className="text-lg font-bold tracking-tight">
          <span className="text-primary">홍익</span>
          <span className="text-muted-foreground ml-1 text-sm font-normal hidden sm:inline">
            Playground
          </span>
        </h1>

        <Select onValueChange={handleExampleSelect}>
          <SelectTrigger className="w-[140px] sm:w-[180px] h-9" data-onboarding="example-selector">
            <SelectValue placeholder="예제 선택..." />
          </SelectTrigger>
          <SelectContent>
            {categories.map((category) => {
              const categoryExamples = examples.filter(
                (e) => e.category === category
              );
              if (categoryExamples.length === 0) return null;
              return (
                <SelectGroup key={category}>
                  <SelectLabel>{category}</SelectLabel>
                  {categoryExamples.map((example) => (
                    <SelectItem key={example.id} value={example.id} title={example.name}>
                      {example.name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              );
            })}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-2">
        {executionTimeMs !== null && (
          <span className="text-xs text-muted-foreground hidden sm:inline-flex items-center gap-1.5">
            {executionTimeMs < 1
              ? `${executionTimeMs.toFixed(2)}ms`
              : `${Math.round(executionTimeMs)}ms`}
          </span>
        )}

        {isRunning ? (
          <Button
            onClick={stop}
            variant="destructive"
            size="sm"
            className="gap-1.5"
            title="중지"
          >
            <Square className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">중지</span>
          </Button>
        ) : (
          <Button
            onClick={run}
            size="sm"
            className="gap-1.5"
            title="실행 (Ctrl+Enter)"
            data-onboarding="run-button"
          >
            <Play className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">실행</span>
          </Button>
        )}

        <Button
          variant="outline"
          size="icon"
          className="h-9 w-9 sm:hidden"
          onClick={handleFormat}
          title="코드 정리 (Ctrl+Shift+F)"
          aria-label="코드 정리"
        >
          <CodeXml className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5 hidden sm:inline-flex"
          onClick={handleFormat}
          title="코드 정리 (Ctrl+Shift+F)"
        >
          <CodeXml className="h-3.5 w-3.5" />
          정리
        </Button>

        <div className="relative" data-onboarding="share-button">
          <Button
            variant="outline"
            size="icon"
            className="h-9 w-9 sm:hidden"
            onClick={handleShare}
            title="공유 링크 복사"
            aria-label="공유 링크 복사"
          >
            <Share2 className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 hidden sm:inline-flex"
            onClick={handleShare}
            title="공유 링크 복사"
          >
            <Share2 className="h-3.5 w-3.5" />
            공유
          </Button>
          {shareToast && (
            <span
              role="status"
              className="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-foreground px-2 py-1 text-xs text-background shadow z-50"
            >
              {shareToast}
            </span>
          )}
        </div>

        <Dialog open={helpOpen} onOpenChange={setHelpOpen}>
          <DialogTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9"
              title="단축키 도움말"
              aria-label="단축키 도움말"
              data-onboarding="help-button"
            >
              <CircleQuestionMark className="h-4 w-4" />
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>키보드 단축키</DialogTitle>
              <DialogDescription>
                홍익 플레이그라운드에서 사용할 수 있는 단축키 목록입니다.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-3 py-4">
              {[
                { keys: "Ctrl + Enter", desc: "코드 실행" },
                { keys: "Ctrl + S", desc: "코드 로컬 저장" },
                { keys: "Ctrl + /", desc: "주석 토글" },
                { keys: "Ctrl + Shift + F", desc: "코드 정리 (포맷)" },
                { keys: "?", desc: "단축키 도움말 열기/닫기" },
              ].map(({ keys, desc }) => (
                <div key={keys} className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{desc}</span>
                  <kbd className="rounded border bg-muted px-2 py-1 text-xs font-mono">
                    {keys}
                  </kbd>
                </div>
              ))}
            </div>
            <button
              onClick={() => {
                setHelpOpen(false);
                setOnboardingRequested(true);
              }}
              className="flex w-full items-center gap-2 rounded-md border px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            >
              <GraduationCap className="h-4 w-4" />
              튜토리얼 다시 보기
            </button>
          </DialogContent>
        </Dialog>

        {onboardingRequested && (
          <OnboardingTutorial
            forceShow
            onClose={() => setOnboardingRequested(false)}
          />
        )}

        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9"
          onClick={() => dispatch(toggleTheme())}
          title={theme === "dark" ? "라이트 모드" : "다크 모드"}
          aria-label={theme === "dark" ? "라이트 모드" : "다크 모드"}
        >
          {theme === "dark" ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </Button>
      </div>
    </header>
  );
}
