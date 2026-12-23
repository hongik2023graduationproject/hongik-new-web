import { Play, Square } from "lucide-react";
import { Button } from "../ui/button";

interface RunButtonProps {
  isRunning: boolean;
  onRun: () => void;
  onStop: () => void;
}

export function RunButton({ isRunning, onRun, onStop }: RunButtonProps) {
  if (isRunning) {
    return (
      <Button
        onClick={onStop}
        variant="destructive"
        size="sm"
        className="gap-1.5"
        title="중지"
      >
        <Square className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">중지</span>
      </Button>
    );
  }

  return (
    <Button
      onClick={onRun}
      size="sm"
      className="gap-1.5"
      title="실행 (Ctrl+Enter)"
      data-onboarding="run-button"
    >
      <Play className="h-3.5 w-3.5" />
      <span className="hidden sm:inline">실행</span>
    </Button>
  );
}
