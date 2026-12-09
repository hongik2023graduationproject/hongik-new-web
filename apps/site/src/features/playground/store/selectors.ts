import type { RootState } from "./store";
import type { Tab } from "./tabs";

export function selectActiveTab(state: RootState): Tab {
  const { tabs, activeTabId } = state.tabs;
  return tabs.find((tab) => tab.id === activeTabId) ?? tabs[0]!;
}

export function selectActiveCode(state: RootState): string {
  return selectActiveTab(state).code;
}
