import { useCallback, useEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type RefObject } from "react";

const PANEL_RATIO_KEY = "playground-panel-ratio";
const DEFAULT_RATIO = 50;
export const MIN_RATIO = 20;
export const MAX_RATIO = 80;

interface PanelRatio {
  leftRatio: number;
  containerRef: RefObject<HTMLDivElement | null>;
  startDrag: (event: ReactMouseEvent) => void;
  resetRatio: () => void;
  moveBy: (percent: number) => void;
}

export function usePanelRatio(): PanelRatio {
  const [leftRatio, setLeftRatio] = useState(loadRatio);
  const containerRef = useRef<HTMLDivElement>(null);
  const endDragRef = useRef<(() => void) | null>(null);

  useEffect(() => () => endDragRef.current?.(), []);

  const startDrag = useCallback((event: ReactMouseEvent) => {
    event.preventDefault();
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
    let frame = 0;

    const onMouseMove = (moveEvent: MouseEvent) => {
      const container = containerRef.current;
      if (!container) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = container.getBoundingClientRect();
        setLeftRatio(clampRatio(((moveEvent.clientX - rect.left) / rect.width) * 100));
      });
    };

    const endDrag = () => {
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      cancelAnimationFrame(frame);
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", endDrag);
      window.removeEventListener("blur", endDrag);
      endDragRef.current = null;
      setLeftRatio((current) => {
        localStorage.setItem(PANEL_RATIO_KEY, String(current));
        return current;
      });
    };

    endDragRef.current = endDrag;
    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", endDrag);
    window.addEventListener("blur", endDrag);
  }, []);

  const resetRatio = useCallback(() => {
    setLeftRatio(DEFAULT_RATIO);
    localStorage.setItem(PANEL_RATIO_KEY, String(DEFAULT_RATIO));
  }, []);

  const moveBy = useCallback((percent: number) => {
    setLeftRatio((current) => {
      const moved = clampRatio(current + percent);
      localStorage.setItem(PANEL_RATIO_KEY, String(moved));
      return moved;
    });
  }, []);

  return { leftRatio, containerRef, startDrag, resetRatio, moveBy };
}

function loadRatio(): number {
  const stored = parseFloat(localStorage.getItem(PANEL_RATIO_KEY) ?? "");
  return stored >= MIN_RATIO && stored <= MAX_RATIO ? stored : DEFAULT_RATIO;
}

function clampRatio(ratio: number): number {
  return Math.min(MAX_RATIO, Math.max(MIN_RATIO, ratio));
}
