import { describe, expect, it } from "vitest";
import { tooltipPosition } from "./tooltip-position";

function rect(left: number, top: number, width: number, height: number): DOMRect {
  return { left, top, width, height, right: left + width, bottom: top + height, x: left, y: top } as DOMRect;
}

const tooltip = { width: 200, height: 100 };
const viewport = { width: 1000, height: 600 };

describe("tooltipPosition", () => {
  it("centers the tooltip below or to the right of the target", () => {
    expect(tooltipPosition(rect(400, 50, 100, 40), tooltip, viewport, "bottom")).toEqual({ top: 102, left: 350 });
    expect(tooltipPosition(rect(100, 200, 300, 200), tooltip, viewport, "right")).toEqual({ top: 250, left: 412 });
  });

  it("stays inside the viewport", () => {
    expect(tooltipPosition(rect(950, 580, 40, 20), tooltip, viewport, "bottom")).toEqual({ top: 492, left: 792 });
    expect(tooltipPosition(rect(0, 0, 40, 20), tooltip, viewport, "right")).toEqual({ top: 8, left: 52 });
  });
});
