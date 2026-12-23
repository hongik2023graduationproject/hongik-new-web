const PADDING = 6;

/** 화면을 어둡게 하고 대상만 밝게 남긴다. */
export function Backdrop({ target }: { target: DOMRect | null }) {
  const hole = target && padded(target);
  return (
    <svg
      className="absolute inset-0 h-full w-full"
      style={{ pointerEvents: "none" }}
    >
      <defs>
        <mask id="onboarding-mask">
          <rect width="100%" height="100%" fill="white" />
          {hole && (
            <rect
              x={hole.left}
              y={hole.top}
              width={hole.width}
              height={hole.height}
              rx="8"
              fill="black"
            />
          )}
        </mask>
      </defs>
      <rect
        width="100%"
        height="100%"
        fill="rgba(0,0,0,0.6)"
        mask="url(#onboarding-mask)"
      />
    </svg>
  );
}

export function TargetRing({ target }: { target: DOMRect }) {
  return (
    <div
      className="absolute rounded-lg ring-2 ring-primary ring-offset-2 ring-offset-transparent transition-all duration-300 ease-in-out"
      style={{ ...padded(target), pointerEvents: "none" }}
    />
  );
}

function padded(target: DOMRect) {
  return {
    top: target.top - PADDING,
    left: target.left - PADDING,
    width: target.width + PADDING * 2,
    height: target.height + PADDING * 2,
  };
}
