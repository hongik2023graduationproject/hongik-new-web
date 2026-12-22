import type { Tab } from "./store/tabs";

export interface SourceFile {
  path: string;
  content: string;
}

/** 탭 이름을 파일 이름으로 쓴다: '수학' 탭은 `가져오기 "수학.hik"`으로 부른다. */
export function tabFileName(tab: Pick<Tab, "name">): string {
  const name = tab.name.trim();
  return name.endsWith(".hik") ? name : `${name}.hik`;
}

export function filesOfOtherTabs(tabs: Tab[], activeTabId: string): SourceFile[] {
  return tabs.filter((tab) => tab.id !== activeTabId).map((tab) => ({ path: tabFileName(tab), content: tab.code }));
}
