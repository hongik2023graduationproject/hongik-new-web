import { Check, Copy, Download, Trash } from "lucide-react";
import { clearOutput } from "../store/execution";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { Button } from "../ui/button";
import { useOutputExport } from "./use-output-export";

export function ConsoleHeader() {
  const dispatch = useAppDispatch();
  const isRunning = useAppSelector((state) => state.execution.isRunning);
  const hasOutput = useAppSelector((state) => state.execution.outputLines.length > 0);
  const { copy, copied, download } = useOutputExport();

  return (
    <div className="flex items-center justify-between border-b px-4 py-2">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium">콘솔</span>
        {isRunning && (
          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
            <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
            실행 중...
          </span>
        )}
      </div>
      <div className="flex items-center gap-1">
        {hasOutput && (
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={copy}
            title="출력 복사"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-primary" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
          </Button>
        )}
        {hasOutput && (
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={download}
            title="출력 다운로드"
          >
            <Download className="h-3.5 w-3.5" />
          </Button>
        )}
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={() => dispatch(clearOutput())}
          title="콘솔 지우기"
          aria-label="콘솔 지우기"
        >
          <Trash className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
