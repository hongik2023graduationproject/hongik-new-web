import { useCallback, useEffect, useState } from "react";

/** data-onboarding 값으로 찾은 요소의 자리. 창 크기나 스크롤이 바뀌면 다시 잰다. */
export function useTargetRect(target: string): DOMRect | null {
  const [rect, setRect] = useState<DOMRect | null>(null);

  const measure = useCallback(() => {
    const element = document.querySelector(`[data-onboarding="${target}"]`);
    setRect(element?.getBoundingClientRect() ?? null);
  }, [target]);

  useEffect(() => {
    let frame = requestAnimationFrame(measure);
    // 폭에 따라 바뀌는 머리글은 resize 다음에 새로 그려진다.
    const measureAfterRender = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    window.addEventListener("resize", measureAfterRender);
    window.addEventListener("scroll", measure, true);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", measureAfterRender);
      window.removeEventListener("scroll", measure, true);
    };
  }, [measure]);

  return rect;
}
