import { createSlice, nanoid, type PayloadAction } from "@reduxjs/toolkit";

export interface Tab {
  id: string;
  name: string;
  code: string;
}

export interface TabsState {
  tabs: Tab[];
  activeTabId: string;
}

const DEFAULT_CODE = `// 홍익 플레이그라운드에 오신 것을 환영합니다!
// 예제를 선택하거나 직접 코드를 작성해보세요.

함수 인사(문자 이름) -> 문자:
    리턴 "안녕하세요, " + 이름 + "님!"

출력(인사("세계"))
`;

export function createDefaultTab(): Tab {
  return { id: nanoid(), name: "메인", code: DEFAULT_CODE };
}

function initialState(): TabsState {
  const defaultTab = createDefaultTab();
  return { tabs: [defaultTab], activeTabId: defaultTab.id };
}

const tabsSlice = createSlice({
  name: "tabs",
  initialState,
  reducers: {
    initTabs(_state, action: PayloadAction<TabsState>) {
      return action.payload;
    },
    setActiveCode(state, action: PayloadAction<string>) {
      const active = state.tabs.find((tab) => tab.id === state.activeTabId);
      if (active) active.code = action.payload;
    },
    addTab(state) {
      const added: Tab = { id: nanoid(), name: `탭 ${state.tabs.length + 1}`, code: "" };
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
      if (tab) tab.name = action.payload.name || tab.name;
    },
  },
});

export const { initTabs, setActiveCode, addTab, removeTab, switchTab, renameTab } = tabsSlice.actions;

export default tabsSlice.reducer;
