import { useEffect, useRef, useState } from "react";
import { useIsWide } from "../hooks/use-is-wide";
import { Backdrop, TargetRing } from "./Spotlight";
import { StepCard } from "./StepCard";
import { stepsFor } from "./steps";
import { tooltipPosition, type Point } from "./tooltip-position";
import { useTargetRect } from "./use-target-rect";

const OFFSCREEN = -9999;

export function OnboardingTutorial({ onClose }: { onClose: () => void }) {
  const steps = stepsFor(useIsWide());
  const [index, setIndex] = useState(0);
  const { target, side } = steps[index]!;
  const targetRect = useTargetRect(target);
  const [position, setPosition] = useState<Point | null>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  const goPrevious = () => setIndex((current) => Math.max(0, current - 1));
  const goNext = () => (index < steps.length - 1 ? setIndex(index + 1) : onClose());

  useEffect(() => {
    if (!targetRect) return;
    // 설명 상자의 크기는 새 단계의 글이 그려진 뒤에야 잴 수 있다.
    requestAnimationFrame(() => {
      if (!tooltipRef.current) return;
      const viewport = { width: window.innerWidth, height: window.innerHeight };
      setPosition(tooltipPosition(targetRect, tooltipRef.current.getBoundingClientRect(), viewport, side));
    });
  }, [targetRect, side]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") goNext();
      if (event.key === "ArrowLeft") goPrevious();
      const withModifier = event.ctrlKey || event.metaKey;
      if (event.key === "Enter" && !withModifier && !overlayRef.current?.contains(event.target as Node)) {
        // 초점은 튜토리얼 뒤의 버튼이나 에디터에 남아 있다. 거기까지 가면 도움말이 열리거나 줄이 바뀐다.
        event.preventDefault();
        event.stopPropagation();
        goNext();
      }
    };
    // 에디터에 초점이 있으면 Monaco가 Esc를 가로채므로 먼저 받는다.
    window.addEventListener("keydown", onKeyDown, { capture: true });
    return () => window.removeEventListener("keydown", onKeyDown, { capture: true });
  });

  const shown = targetRect ? position : null;

  return (
    <div ref={overlayRef} className="fixed inset-0 z-[9999]" aria-modal="true" role="dialog">
      <Backdrop target={targetRect} />
      <button
        type="button"
        aria-label="튜토리얼 닫기"
        className="absolute inset-0 cursor-default"
        onClick={onClose}
        style={{ pointerEvents: "auto" }}
      />
      {targetRect && <TargetRing target={targetRect} />}
      <div
        ref={tooltipRef}
        role="dialog"
        aria-modal="true"
        aria-label="온보딩 튜토리얼"
        className="absolute z-[10000] w-72 sm:w-80 rounded-xl border bg-card p-4 shadow-xl transition-all duration-300 ease-in-out"
        style={{
          top: shown?.top ?? OFFSCREEN,
          left: shown?.left ?? OFFSCREEN,
          opacity: shown ? 1 : 0,
          pointerEvents: "auto",
        }}
      >
        <StepCard steps={steps} index={index} onPrevious={goPrevious} onNext={goNext} onClose={onClose} />
      </div>
    </div>
  );
}
