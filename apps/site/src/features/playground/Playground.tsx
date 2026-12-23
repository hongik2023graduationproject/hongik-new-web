import { useEffect, useState } from "react";
import { ConsolePanel } from "./console/ConsolePanel";
import { EditorPanel } from "./editor/EditorPanel";
import { Header } from "./header/Header";
import { useInitialCode } from "./hooks/use-initial-code";
import { useIsWide } from "./hooks/use-is-wide";
import { MAX_RATIO, MIN_RATIO, usePanelRatio } from "./hooks/use-panel-ratio";
import { useAppSelector } from "./store/hooks";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";

export function Playground() {
  const theme = useAppSelector((state) => state.preferences.theme);
  const isWide = useIsWide();
  useInitialCode();

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return (
    <div className="flex h-dvh flex-col bg-background text-foreground">
      <Header />
      {isWide ? <SplitPanels /> : <TabbedPanels />}
    </div>
  );
}

function SplitPanels() {
  const { leftRatio, containerRef, startDrag, resetRatio, moveBy } = usePanelRatio();
  return (
    <div ref={containerRef} className="flex flex-1 overflow-hidden">
      <div className="overflow-hidden" style={{ width: `${leftRatio}%` }}>
        <EditorPanel />
      </div>
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="에디터와 콘솔 영역 크기 조절"
        aria-valuenow={Math.round(leftRatio)}
        aria-valuemin={MIN_RATIO}
        aria-valuemax={MAX_RATIO}
        tabIndex={0}
        onMouseDown={startDrag}
        onDoubleClick={resetRatio}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            resetRatio();
          }
          if (e.key === "ArrowLeft") moveBy(-5);
          if (e.key === "ArrowRight") moveBy(5);
        }}
        className="group relative flex w-1 shrink-0 cursor-col-resize items-center justify-center bg-border transition-colors hover:bg-primary/30"
      >
        <div className="absolute z-10 h-8 w-1 rounded-full bg-muted-foreground/40 transition-colors group-hover:bg-primary" />
      </div>
      <div className="flex-1 overflow-hidden">
        <ConsolePanel />
      </div>
    </div>
  );
}

/** 좁은 화면에서는 한 번에 하나만 보인다. 실행하면 결과가 보이도록 콘솔로 넘긴다. */
function TabbedPanels() {
  const isRunning = useAppSelector((state) => state.execution.isRunning);
  const [panel, setPanel] = useState("editor");
  const [wasRunning, setWasRunning] = useState(isRunning);
  if (isRunning !== wasRunning) {
    setWasRunning(isRunning);
    if (isRunning) setPanel("console");
  }

  return (
    <Tabs value={panel} onValueChange={setPanel} className="flex flex-1 flex-col overflow-hidden">
      <TabsList className="mx-4 mt-2 grid w-auto grid-cols-2">
        <TabsTrigger value="editor">에디터</TabsTrigger>
        <TabsTrigger value="console">콘솔</TabsTrigger>
      </TabsList>
      <TabsContent value="editor" className="flex-1 overflow-hidden">
        <EditorPanel />
      </TabsContent>
      <TabsContent value="console" className="flex-1 overflow-hidden">
        <ConsolePanel />
      </TabsContent>
    </Tabs>
  );
}
