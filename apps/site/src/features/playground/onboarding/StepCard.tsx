import type { TutorialStep } from "./steps";

interface StepCardProps {
  steps: TutorialStep[];
  index: number;
  onPrevious: () => void;
  onNext: () => void;
  onClose: () => void;
}

export function StepCard({ steps, index, onPrevious, onNext, onClose }: StepCardProps) {
  return (
    <>
      <div className="mb-3">
        <p className="text-xs font-medium text-primary mb-1">
          {index + 1} / {steps.length}
        </p>
        <h3 className="text-sm font-semibold text-foreground">
          {steps[index]?.title}
        </h3>
        <p className="mt-1 text-sm break-keep text-muted-foreground">
          {steps[index]?.description}
        </p>
      </div>

      <ProgressDots steps={steps} current={index} />

      <div className="flex items-center justify-between">
        <button
          onClick={onClose}
          className="text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          건너뛰기
        </button>
        <div className="flex gap-2">
          {index > 0 && (
            <button
              onClick={onPrevious}
              className="rounded-md border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted transition-colors"
            >
              이전
            </button>
          )}
          <button
            onClick={onNext}
            className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            {index === steps.length - 1 ? "완료" : "다음"}
          </button>
        </div>
      </div>
    </>
  );
}

function ProgressDots({ steps, current }: { steps: TutorialStep[]; current: number }) {
  return (
    <div className="flex items-center justify-center gap-1.5 mb-3">
      {steps.map((step, index) => (
        <span
          key={step.target}
          className={`inline-block h-2 w-2 rounded-full transition-colors duration-200 ${dotColor(index, current)}`}
        />
      ))}
    </div>
  );
}

function dotColor(index: number, current: number): string {
  if (index === current) return "bg-primary";
  return index < current ? "bg-primary/40" : "bg-muted-foreground/30";
}
