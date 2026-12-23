import { useCallback, useEffect, useState } from "react";

/** data-onboarding 값으로 찾은 요소의 자리. 창 크기나 스크롤이 바뀌면 다시 잰다. */
export function useTargetRect(target: string): DOMRect | null {
  const [rect, setRect] = useState<DOMRect | null>(null);

  const measure = useCallback(() => {
    const element = document.querySelector(`[data-onboarding="${target}"]`);
    setRect(element?.getBoundingClientRect() ?? null);
  }, [target]);

  useEffect(() => {
    const firstMeasure = requestAnimationFrame(measure);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => {
      cancelAnimationFrame(firstMeasure);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [measure]);

  return rect;
}
