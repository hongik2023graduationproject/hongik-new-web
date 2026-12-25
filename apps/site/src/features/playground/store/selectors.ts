import type { RootState } from "./store";
import type { Tab } from "./tabs";

export function selectActiveTab(state: RootState): Tab {
  const { tabs, activeTabId } = state.tabs;
  return tabs.find((tab) => tab.id === activeTabId) ?? tabs[0]!;
}

export function selectActiveCode(state: RootState): string {
  return selectActiveTab(state).code;
}

const CALLS_INPUT = /(^|[^가-힣\w])입력\s*\(/m;
/** 조사로 부른 `입력`: "이름? "을 입력 */
const PARTICLE_CALLS_INPUT = /[을를의]\s+입력(?![가-힣\w])/;
const STRING_OR_COMMENT = /"(?:[^"\\]|\\.)*"|\/\/.*|\/\*[^]*?\*\//g;
const IMPORTS_FILE = /(^|[^가-힣\w])가져오기\s*"/m;

function readsInput(code: string): boolean {
  const withoutComments = code.replace(STRING_OR_COMMENT, (text) => (text.startsWith('"') ? text : " "));
  const withoutStrings = code.replace(STRING_OR_COMMENT, (text) => (text.startsWith('"') ? '""' : " "));
  return CALLS_INPUT.test(withoutComments) || PARTICLE_CALLS_INPUT.test(withoutStrings);
}

/** 실행할 코드가 `입력`을 부르는지. 다른 탭을 가져오면 그 탭들도 본다. */
export function selectReadsInput(state: RootState): boolean {
  const code = selectActiveCode(state);
  if (readsInput(code)) return true;
  return IMPORTS_FILE.test(code) && state.tabs.tabs.some((tab) => readsInput(tab.code));
}
