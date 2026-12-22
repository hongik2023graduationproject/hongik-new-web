import { CodeXml, Moon, Play, Share2, Square, Sun } from "lucide-react";
import { useCallback, useState } from "react";
import { categories, examples } from "./data/examples";
import { formatCode } from "./format-code";
import { useCodeRunner } from "./hooks/use-code-runner";
import { useKeyboardShortcuts } from "./hooks/use-keyboard-shortcuts";
import { useShareLink } from "./hooks/use-share-link";
import { OnboardingTutorial } from "./OnboardingTutorial";
import { ShortcutHelpDialog } from "./ShortcutHelpDialog";
import { clearOutput } from "./store/execution";
import { useAppDispatch, useAppSelector } from "./store/hooks";
import { toggleTheme } from "./store/preferences";
import { selectActiveCode } from "./store/selectors";
import { setActiveCode } from "./store/tabs";
import { Button } from "./ui/button";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "./ui/select";

export function Header() {
  const dispatch = useAppDispatch();
  const theme = useAppSelector((state) => state.preferences.theme);
  const code = useAppSelector(selectActiveCode);
  const executionTimeMs = useAppSelector((state) => state.execution.executionTimeMs);
  const { run, stop, isRunning } = useCodeRunner();
  const { share, toast: shareToast } = useShareLink(code);
  const [helpOpen, setHelpOpen] = useState(false);
  const [onboardingRequested, setOnboardingRequested] = useState(false);

  const selectExample = (exampleId: string) => {
    const example = examples.find((candidate) => candidate.id === exampleId);
    if (!example) return;
    dispatch(setActiveCode(example.code));
    dispatch(clearOutput());
  };

  const format = useCallback(() => dispatch(setActiveCode(formatCode(code))), [code, dispatch]);
  const toggleHelp = useCallback(() => setHelpOpen((open) => !open), []);
  useKeyboardShortcuts({ run, format, toggleHelp });

  return (
    <header className="flex items-center justify-between gap-2 border-b px-2 sm:px-4 py-2">
      <div className="flex items-center gap-2 sm:gap-4 min-w-0">
        <a href="/" className="flex shrink-0 items-center gap-2" title="홍익 소개로 가기">
          <img src="/logo.svg" alt="" width={28} height={28} />
          <span className="hidden font-display text-lg font-bold sm:inline">홍익</span>
        </a>
        <h1 className="sr-only">홍익 플레이그라운드</h1>

        {/* 고친 예제를 다시 고를 수 있도록, 코드가 예제 그대로일 때만 고른 것으로 보인다. */}
        <Select value={examples.find((example) => example.code === code)?.id ?? ""} onValueChange={selectExample}>
          <SelectTrigger className="w-[140px] sm:w-[180px] h-9" data-onboarding="example-selector" aria-label="예제 선택">
            <SelectValue placeholder="예제 선택..." />
          </SelectTrigger>
          <SelectContent>
            {categories.map((category) => {
              const categoryExamples = examples.filter(
                (example) => example.category === category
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
          onClick={format}
          title="코드 정리 (Ctrl+Shift+F)"
          aria-label="코드 정리"
        >
          <CodeXml className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5 hidden sm:inline-flex"
          onClick={format}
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
            onClick={share}
            title="공유 링크 복사"
            aria-label="공유 링크 복사"
          >
            <Share2 className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 hidden sm:inline-flex"
            onClick={share}
            title="공유 링크 복사"
          >
            <Share2 className="h-3.5 w-3.5" />
            공유
          </Button>
          {shareToast && (
            <span
              role="status"
              className="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-sm bg-foreground px-2 py-1 text-xs text-background shadow-sm z-50"
            >
              {shareToast}
            </span>
          )}
        </div>

        <a
          href="/docs/"
          className="hidden px-2 text-sm font-medium text-muted-foreground hover:text-foreground md:inline"
        >
          문서
        </a>

        <ShortcutHelpDialog
          open={helpOpen}
          onOpenChange={setHelpOpen}
          onReplayTutorial={() => setOnboardingRequested(true)}
        />

        {onboardingRequested && (
          <OnboardingTutorial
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
