import type { RootState } from "./store";
import type { Tab } from "./tabs";

export function selectActiveTab(state: RootState): Tab {
  const { tabs, activeTabId } = state.tabs;
  return tabs.find((tab) => tab.id === activeTabId) ?? tabs[0]!;
}

export function selectActiveCode(state: RootState): string {
  return selectActiveTab(state).code;
}

const READS_INPUT = /(^|[^가-힣\w])입력\s*\(/m;
const IMPORTS_FILE = /(^|[^가-힣\w])가져오기\s*"/m;

/** 실행할 코드가 `입력`을 부르는지. 다른 탭을 가져오면 그 탭들도 본다. */
export function selectReadsInput(state: RootState): boolean {
  const code = selectActiveCode(state);
  if (READS_INPUT.test(code)) return true;
  return IMPORTS_FILE.test(code) && state.tabs.tabs.some((tab) => READS_INPUT.test(tab.code));
}
