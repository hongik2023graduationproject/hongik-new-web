import type { TooltipSide } from "./tooltip-position";

export interface TutorialStep {
  /** 가리킬 요소의 data-onboarding 값 */
  target: string;
  title: string;
  description: string;
  side: TooltipSide;
}

export const steps: TutorialStep[] = [
  {
    target: "editor",
    title: "코드 에디터",
    description: "여기에 한글 코드를 작성하세요",
    side: "right",
  },
  {
    target: "run-button",
    title: "실행 버튼",
    description: "▶ 실행 버튼을 눌러 코드를 실행하세요",
    side: "bottom",
  },
  {
    target: "example-selector",
    title: "예제 선택",
    description: "예제를 선택해 다양한 코드를 체험하세요",
    side: "bottom",
  },
  {
    target: "share-button",
    title: "공유",
    description: "공유 버튼으로 코드를 공유할 수 있어요",
    side: "bottom",
  },
  {
    target: "help-button",
    title: "단축키",
    description: "단축키: Ctrl+Enter(실행), Ctrl+S(저장)",
    side: "bottom",
  },
];
