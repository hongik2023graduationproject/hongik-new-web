import { CodeXml, Share2 } from "lucide-react";
import { useCallback, useState } from "react";
import { formatCode } from "../format-code";
import { formatDuration } from "../format-duration";
import { useCodeRunner } from "../hooks/use-code-runner";
import { useKeyboardShortcuts } from "../hooks/use-keyboard-shortcuts";
import { useShareLink } from "../hooks/use-share-link";
import { OnboardingTutorial } from "../onboarding/OnboardingTutorial";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { selectActiveCode } from "../store/selectors";
import { setActiveCode } from "../store/tabs";
import { ExampleSelect } from "./ExampleSelect";
import { RunButton } from "./RunButton";
import { ShortcutHelpDialog } from "./ShortcutHelpDialog";
import { ThemeToggle } from "./ThemeToggle";
import { ToolButton } from "./ToolButton";

export function Header() {
  const dispatch = useAppDispatch();
  const code = useAppSelector(selectActiveCode);
  const executionTimeMs = useAppSelector((state) => state.execution.executionTimeMs);
  const { run, stop, isRunning } = useCodeRunner();
  const { share, toast: shareToast } = useShareLink(code);
  const [helpOpen, setHelpOpen] = useState(false);
  const [onboardingRequested, setOnboardingRequested] = useState(false);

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

        <ExampleSelect />
      </div>

      <div className="flex items-center gap-2">
        {executionTimeMs !== null && (
          <span className="text-xs text-muted-foreground hidden sm:inline-flex items-center gap-1.5">
            {formatDuration(executionTimeMs)}
          </span>
        )}

        <RunButton isRunning={isRunning} onRun={run} onStop={stop} />

        <ToolButton icon={CodeXml} label="정리" fullLabel="코드 정리" title="코드 정리 (Ctrl+Shift+F)" onClick={format} />

        <div className="relative" data-onboarding="share-button">
          <ToolButton icon={Share2} label="공유" fullLabel="공유 링크 복사" title="공유 링크 복사" onClick={share} />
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
          <OnboardingTutorial onClose={() => setOnboardingRequested(false)} />
        )}

        <ThemeToggle />
      </div>
    </header>
  );
}
