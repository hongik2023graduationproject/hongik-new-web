import { CircleQuestionMark, CodeXml, Share2 } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { formatCode } from "../format-code";
import { formatDuration } from "../format-duration";
import { useCodeRunner } from "../hooks/use-code-runner";
import { useIsWide } from "../hooks/use-is-wide";
import { useKeyboardShortcuts } from "../hooks/use-keyboard-shortcuts";
import { useShareLink } from "../hooks/use-share-link";
import { OnboardingTutorial } from "../onboarding/OnboardingTutorial";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { selectActiveCode } from "../store/selectors";
import { setActiveCode } from "../store/tabs";
import { Button } from "../ui/button";
import { ExampleSelect } from "./ExampleSelect";
import { DocsLink, HeaderFrame } from "./HeaderFrame";
import { HeaderMenu } from "./HeaderMenu";
import { RunButton } from "./RunButton";
import { ShortcutHelpDialog } from "./ShortcutHelpDialog";
import { ThemeToggle } from "./ThemeToggle";
import { ToolButton } from "./ToolButton";

export function Header() {
  const dispatch = useAppDispatch();
  const code = useAppSelector(selectActiveCode);
  const executionTimeMs = useAppSelector((state) => state.execution.executionTimeMs);
  const isWide = useIsWide();
  const { run, stop, isRunning } = useCodeRunner();
  const { share, toast: shareToast } = useShareLink(code);
  const [helpOpen, setHelpOpen] = useState(false);
  const helpOpenerRef = useRef<HTMLButtonElement>(null);
  const [onboardingRequested, setOnboardingRequested] = useState(false);

  const format = useCallback(() => dispatch(setActiveCode(formatCode(code))), [code, dispatch]);
  const toggleHelp = useCallback(() => setHelpOpen((open) => !open), []);
  useKeyboardShortcuts({ run, format, toggleHelp });

  return (
    <HeaderFrame start={<ExampleSelect />}>
      {executionTimeMs !== null && (
        <span className="text-xs text-muted-foreground hidden sm:inline-flex items-center gap-1.5">
          {formatDuration(executionTimeMs)}
        </span>
      )}

      <RunButton isRunning={isRunning} onRun={run} onStop={stop} />

      {isWide && (
        <ToolButton icon={CodeXml} label="정리" fullLabel="코드 정리" title="코드 정리 (Ctrl+Shift+F)" onClick={format} />
      )}

      <div className="relative" data-onboarding="share-button">
        <ToolButton icon={Share2} label="공유" fullLabel="공유 링크 복사" title="공유 링크 복사" onClick={share} />
        {shareToast && (
          <span
            role="status"
            className="absolute top-full right-0 mt-1 w-max max-w-[16rem] break-keep rounded-2xl bg-foreground md:right-1/2 md:max-w-none md:translate-x-1/2 px-3 py-1 text-xs text-background shadow-sm z-50"
          >
            {shareToast}
          </span>
        )}
      </div>

      {isWide ? (
        <>
          <DocsLink />
          <Button
            ref={helpOpenerRef}
            variant="ghost"
            size="icon"
            className="h-9 w-9"
            onClick={() => setHelpOpen(true)}
            title="단축키 도움말"
            aria-label="단축키 도움말"
            aria-haspopup="dialog"
            data-onboarding="help-button"
          >
            <CircleQuestionMark className="h-4 w-4" />
          </Button>
          <ThemeToggle />
        </>
      ) : (
        <HeaderMenu buttonRef={helpOpenerRef} onFormat={format} onOpenHelp={() => setHelpOpen(true)} />
      )}

      <ShortcutHelpDialog
        open={helpOpen}
        onOpenChange={setHelpOpen}
        onReplayTutorial={() => setOnboardingRequested(true)}
        openerRef={helpOpenerRef}
      />

      {onboardingRequested && (
        <OnboardingTutorial onClose={() => setOnboardingRequested(false)} />
      )}
    </HeaderFrame>
  );
}
