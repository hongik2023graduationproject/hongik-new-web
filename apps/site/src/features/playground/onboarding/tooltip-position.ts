export type TooltipSide = "right" | "bottom";

export interface Point {
  top: number;
  left: number;
}

type Size = Pick<DOMRect, "width" | "height">;

const GAP = 12;
const VIEWPORT_MARGIN = 8;

/** 대상 옆에 설명 상자를 놓을 자리. 화면 밖으로 나가지 않게 당긴다. */
export function tooltipPosition(target: DOMRect, tooltip: Size, viewport: Size, side: TooltipSide): Point {
  const beside = placeBeside(target, tooltip, side);
  return {
    top: clamp(beside.top, viewport.height - tooltip.height - VIEWPORT_MARGIN),
    left: clamp(beside.left, viewport.width - tooltip.width - VIEWPORT_MARGIN),
  };
}

function placeBeside(target: DOMRect, tooltip: Size, side: TooltipSide): Point {
  if (side === "right") {
    return { top: target.top + target.height / 2 - tooltip.height / 2, left: target.right + GAP };
  }
  return { top: target.bottom + GAP, left: target.left + target.width / 2 - tooltip.width / 2 };
}

function clamp(value: number, max: number): number {
  return Math.max(VIEWPORT_MARGIN, Math.min(value, max));
}
