import { useMemo, useState } from "react";
import { useAppSelector } from "../store/hooks";
import { selectLines } from "./console-lines";
import { ConsoleHeader } from "./ConsoleHeader";
import { ConsoleOutput } from "./ConsoleOutput";
import { ConsoleToolbar, INITIAL_VIEW } from "./ConsoleToolbar";
import { ProgramInput } from "./ProgramInput";

export function ConsolePanel() {
  const outputLines = useAppSelector((state) => state.execution.outputLines);
  const [view, setView] = useState(INITIAL_VIEW);
  const lines = useMemo(() => selectLines(outputLines, view.filter, view.query), [outputLines, view.filter, view.query]);

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-lg border bg-card">
      <ConsoleHeader />
      {outputLines.length > 0 && (
        <ConsoleToolbar view={view} onChange={setView} shownCount={lines.length} totalCount={outputLines.length} />
      )}
      <ConsoleOutput lines={lines} query={view.query} showTimestamp={view.showTimestamp} />
      <ProgramInput />
    </div>
  );
}
