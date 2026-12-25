import type { TooltipSide } from "./tooltip-position";

export interface TutorialStep {
  /** 가리킬 요소의 data-onboarding 값 */
  target: string;
  title: string;
  description: string;
  side: TooltipSide;
}

const WIDE_STEPS: TutorialStep[] = [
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

/** 좁은 화면에서는 에디터가 콘솔에 가려 있을 수 있고 도움말 버튼이 메뉴 안에 있다. */
const NARROW_STEPS: TutorialStep[] = [
  {
    target: "panel-tabs",
    title: "에디터와 콘솔",
    description: "에디터에 한글 코드를 작성하고, 콘솔에서 결과를 확인하세요",
    side: "bottom",
  },
  ...WIDE_STEPS.slice(1, -1),
  {
    target: "menu-button",
    title: "메뉴",
    description: "코드 정리, 도움말, 화면 테마, 문서가 여기에 있어요",
    side: "bottom",
  },
];

export function stepsFor(isWide: boolean): TutorialStep[] {
  return isWide ? WIDE_STEPS : NARROW_STEPS;
}
