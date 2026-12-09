import { describe, expect, it } from "vitest";
import { selectActiveCode, selectActiveTab } from "./selectors";
import type { RootState } from "./store";
import tabs, { removeTab, type TabsState } from "./tabs";

function rootWith(tabsState: TabsState): RootState {
  return { tabs: tabsState } as RootState;
}

const two: TabsState = {
  tabs: [
    { id: "a", name: "A", code: "first" },
    { id: "b", name: "B", code: "second" },
  ],
  activeTabId: "b",
};

describe("selectors", () => {
  it("reads the active tab and its code", () => {
    expect(selectActiveTab(rootWith(two)).id).toBe("b");
    expect(selectActiveCode(rootWith(two))).toBe("second");
  });

  it("keeps the editor code when a tab other than the active one is removed", () => {
    expect(selectActiveCode(rootWith(tabs(two, removeTab("a"))))).toBe("second");
  });
});
