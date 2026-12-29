import { useEffect, useRef } from "react";
import { formatDuration } from "../format-duration";
import { useAppSelector } from "../store/hooks";
import { lineClassName, splitByQuery, type ConsoleLine } from "./console-lines";

const TIME_FORMATTER = new Intl.DateTimeFormat("ko-KR", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

interface ConsoleOutputProps {
  lines: ConsoleLine[];
  query: string;
  showTimestamp: boolean;
}

export function ConsoleOutput({ lines, query, showTimestamp }: ConsoleOutputProps) {
  const outputLines = useAppSelector((state) => state.execution.outputLines);
  const executionTimeMs = useAppSelector((state) => state.execution.executionTimeMs);
  const isRunning = useAppSelector((state) => state.execution.isRunning);
  const scrollRef = useRef<HTMLDivElement>(null);
  const hasOutput = outputLines.length > 0;

  useEffect(() => {
    const element = scrollRef.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, [outputLines]);

  const emptyMessage = () => {
    if (hasOutput) return "필터 조건에 맞는 출력이 없습니다.";
    if (isRunning) return null;
    if (executionTimeMs !== null) return "실행 완료 - 출력 없음";
    return "실행 버튼을 눌러 결과를 확인하세요. (Ctrl+Enter)";
  };

  return (
    <div ref={scrollRef} role="log" aria-label="콘솔 출력" className="flex-1 overflow-auto px-5 py-3">
      <pre className="font-mono text-[15px] leading-relaxed break-words whitespace-pre-wrap">
        {lines.map((line) => (
          <OutputRow key={line.number} line={line} query={query} showTimestamp={showTimestamp} />
        ))}
        {lines.length === 0 && <span className="text-muted-foreground">{emptyMessage()}</span>}
      </pre>
      {executionTimeMs !== null && hasOutput && (
        <div className="mt-2 border-t pt-2 text-xs text-muted-foreground">실행 시간: {formatDuration(executionTimeMs)}</div>
      )}
    </div>
  );
}

function OutputRow({ line, query, showTimestamp }: { line: ConsoleLine; query: string; showTimestamp: boolean }) {
  return (
    <span className={lineClassName(line)} data-last-value={line.isValue}>
      <span aria-hidden="true" className="inline-block w-8 text-right mr-3 text-muted-foreground select-none text-xs leading-5">
        {line.number}
      </span>
      {showTimestamp && (
        <span className="mr-2 text-muted-foreground select-none text-xs">{TIME_FORMATTER.format(line.ts)}</span>
      )}
      {line.isValue && (
        <span className="mr-2 rounded-full bg-secondary px-2 py-0.5 text-xs text-muted-foreground select-none">마지막 값</span>
      )}
      {splitByQuery(line.text, query).map((part) =>
        part.matched ? (
          <mark key={part.start} className="rounded-xs bg-yellow-300/40 text-inherit">
            {part.text}
          </mark>
        ) : (
          part.text
        ),
      )}
      {"\n"}
    </span>
  );
}
