import { Clock, Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "../ui/button";
import type { LineFilter } from "./console-lines";

export interface ConsoleView {
  filter: LineFilter;
  showTimestamp: boolean;
  searching: boolean;
  query: string;
}

export const INITIAL_VIEW: ConsoleView = { filter: "all", showTimestamp: false, searching: false, query: "" };

const FILTERS: { mode: LineFilter; label: string }[] = [
  { mode: "all", label: "전체" },
  { mode: "output", label: "출력" },
  { mode: "error", label: "에러" },
];

interface ConsoleToolbarProps {
  view: ConsoleView;
  onChange: (view: ConsoleView) => void;
  shownCount: number;
  totalCount: number;
}

export function ConsoleToolbar({ view, onChange, shownCount, totalCount }: ConsoleToolbarProps) {
  // 다시 실행하면 도구 줄이 새로 그려진다. 그때 열려 있던 검색칸이 에디터의 초점을 가져가지 않게, 직접 열었을 때만 옮긴다.
  const [openedByClick, setOpenedByClick] = useState(false);

  const toggleSearch = () => {
    setOpenedByClick(true);
    onChange({ ...view, searching: !view.searching, query: "" });
  };

  return (
    <div className="flex flex-wrap items-center gap-1.5 px-5 py-1.5">
      <div className="flex items-center rounded-full bg-secondary p-0.5 text-xs font-medium">
        {FILTERS.map(({ mode, label }) => (
          <button
            key={mode}
            onClick={() => onChange({ ...view, filter: mode })}
            className={`rounded-full px-2.5 py-0.5 transition-colors ${
              view.filter === mode
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <Button
        variant={view.showTimestamp ? "secondary" : "ghost"}
        size="sm"
        className="h-6 gap-1 px-2 text-xs"
        onClick={() => onChange({ ...view, showTimestamp: !view.showTimestamp })}
        title="타임스탬프 표시"
      >
        <Clock className="h-3 w-3" />
        <span className="hidden sm:inline">시간</span>
      </Button>

      <Button
        variant={view.searching ? "secondary" : "ghost"}
        size="sm"
        className="h-6 gap-1 px-2 text-xs"
        onClick={toggleSearch}
        title="출력 검색"
      >
        <Search className="h-3 w-3" />
        <span className="hidden sm:inline">검색</span>
      </Button>

      {view.searching && (
        <SearchInput
          value={view.query}
          onChange={(query) => onChange({ ...view, query })}
          focusOnMount={openedByClick}
        />
      )}

      {(view.filter !== "all" || view.query) && (
        <span className="text-xs text-muted-foreground">
          {shownCount}/{totalCount}줄
        </span>
      )}
    </div>
  );
}

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  focusOnMount: boolean;
}

function SearchInput({ value, onChange, focusOnMount }: SearchInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (focusOnMount) inputRef.current?.focus();
  }, [focusOnMount]);

  return (
    <div className="relative flex items-center">
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="검색..."
        className="h-6 w-32 rounded-md border bg-background px-2 pr-6 text-xs outline-hidden pointer-coarse:text-base focus:ring-1 focus:ring-ring sm:w-40"
      />
      {value && (
        <button
          onClick={() => onChange("")}
          className="absolute right-1 text-muted-foreground hover:text-foreground"
        >
          <X className="h-3 w-3" />
        </button>
      )}
    </div>
  );
}
