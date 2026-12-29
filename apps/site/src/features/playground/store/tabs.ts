import { createSlice, nanoid, type PayloadAction } from "@reduxjs/toolkit";
import { tabFileName } from "../tab-files";

export interface Tab {
  id: string;
  name: string;
  code: string;
}

export interface TabsState {
  tabs: Tab[];
  activeTabId: string;
}

const DEFAULT_CODE = `// 고쳐서 실행해 보세요
배열 명단 = ["세종", "장영실"]
명단에 "홍길동"을 추가한다

각각 문자 이름 명단에서:
    "{이름}님, 반갑습니다"를 출력한다

"모두 {명단의 길이}명입니다"를 출력한다
`;

/** 전에 기본 코드였던 글. 브라우저에 저장된 채로 다시 오는 방문자가 있다. */
const PREVIOUS_DEFAULT_CODES = [
  `// 고쳐서 실행해 보세요
배열 명단 = ["세종", "장영실"]
명단에 "홍길동"을 추가

각각 문자 이름 명단에서:
    "{이름}님, 반갑습니다"를 출력

"모두 {명단의 길이}명입니다"를 출력
`,
  `// 홍익 플레이그라운드에 오신 것을 환영합니다!
// 예제를 선택하거나 직접 코드를 작성해보세요.

함수 인사(문자 이름) -> 문자:
    리턴 "안녕하세요, " + 이름 + "님!"

출력(인사("세계"))
`,
];

function isUntouched(code: string): boolean {
  return code === DEFAULT_CODE || PREVIOUS_DEFAULT_CODES.includes(code) || code.trim() === "";
}

function withLineFeeds(code: string): string {
  return code.replace(/\r\n?/g, "\n");
}

export function createDefaultTab(): Tab {
  return { id: nanoid(), name: "메인", code: DEFAULT_CODE };
}

function initialState(): TabsState {
  const defaultTab = createDefaultTab();
  return { tabs: [defaultTab], activeTabId: defaultTab.id };
}

/** 탭 이름은 `가져오기`가 부르는 파일 이름이라 겹치면 안 된다. 겹치면 뒤에 번호를 붙인다. */
export function uniqueTabName(name: string, others: Pick<Tab, "name">[]): string {
  const taken = new Set(others.map(tabFileName));
  let candidate = name;
  for (let number = 2; taken.has(tabFileName({ name: candidate })); number += 1) candidate = `${name} ${number}`;
  return candidate;
}

function nextTabName(tabs: Tab[]): string {
  const taken = new Set(tabs.map(tabFileName));
  let number = tabs.length + 1;
  while (taken.has(tabFileName({ name: `탭 ${number}` }))) number += 1;
  return `탭 ${number}`;
}

const tabsSlice = createSlice({
  name: "tabs",
  initialState,
  reducers: {
    initTabs(_state, action: PayloadAction<TabsState>) {
      const { tabs, activeTabId } = action.payload;
      return { tabs: tabs.map((tab) => ({ ...tab, code: withLineFeeds(tab.code) })), activeTabId };
    },
    setActiveCode(state, action: PayloadAction<string>) {
      const active = state.tabs.find((tab) => tab.id === state.activeTabId);
      if (active) active.code = action.payload;
    },
    /** 공유 링크의 코드를 연다. 쓰던 코드를 덮어쓰지 않도록, 손대지 않은 탭이 아니면 새 탭에 넣는다. */
    openSharedCode(state, action: PayloadAction<string>) {
      const code = withLineFeeds(action.payload);
      const same = state.tabs.find((tab) => tab.code === code);
      const active = state.tabs.find((tab) => tab.id === state.activeTabId);
      if (same) {
        state.activeTabId = same.id;
      } else if (active && isUntouched(active.code)) {
        active.code = code;
      } else {
        const added: Tab = { id: nanoid(), name: uniqueTabName("공유 코드", state.tabs), code };
        state.tabs.push(added);
        state.activeTabId = added.id;
      }
    },
    addTab(state) {
      const added: Tab = { id: nanoid(), name: nextTabName(state.tabs), code: "" };
      state.tabs.push(added);
      state.activeTabId = added.id;
    },
    removeTab(state, action: PayloadAction<string>) {
      if (state.tabs.length <= 1) return;
      const index = state.tabs.findIndex((tab) => tab.id === action.payload);
      if (index === -1) return;
      state.tabs.splice(index, 1);
      if (state.activeTabId === action.payload) {
        state.activeTabId = state.tabs[Math.min(index, state.tabs.length - 1)]!.id;
      }
    },
    switchTab(state, action: PayloadAction<string>) {
      if (state.tabs.some((tab) => tab.id === action.payload)) state.activeTabId = action.payload;
    },
    renameTab(state, action: PayloadAction<{ id: string; name: string }>) {
      const tab = state.tabs.find((candidate) => candidate.id === action.payload.id);
      if (!tab || !action.payload.name) return;
      const others = state.tabs.filter((candidate) => candidate !== tab);
      tab.name = uniqueTabName(action.payload.name, others);
    },
  },
});

export const { initTabs, setActiveCode, openSharedCode, addTab, removeTab, switchTab, renameTab } = tabsSlice.actions;

export default tabsSlice.reducer;
