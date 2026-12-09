import { describe, expect, it } from "vitest";
import tabs, { addTab, initTabs, removeTab, renameTab, setActiveCode, switchTab, type TabsState } from "./tabs";

const three: TabsState = {
  tabs: [
    { id: "a", name: "A", code: "1" },
    { id: "b", name: "B", code: "2" },
    { id: "c", name: "C", code: "3" },
  ],
  activeTabId: "b",
};

describe("tabs slice", () => {
  it("starts with one default tab that is active", () => {
    const state = tabs(undefined, { type: "init" });
    expect(state.tabs).toHaveLength(1);
    expect(state.activeTabId).toBe(state.tabs[0]!.id);
  });

  it("restores saved tabs and the active tab", () => {
    expect(tabs(undefined, initTabs(three))).toEqual(three);
  });

  it("writes code into the active tab only", () => {
    const state = tabs(three, setActiveCode("changed"));
    expect(state.tabs.map((tab) => tab.code)).toEqual(["1", "changed", "3"]);
  });

  it("adds an empty numbered tab and makes it active", () => {
    const state = tabs(three, addTab());
    const added = state.tabs[3]!;
    expect(added).toMatchObject({ name: "탭 4", code: "" });
    expect(state.activeTabId).toBe(added.id);
  });

  it("keeps the last tab", () => {
    const one: TabsState = { tabs: [{ id: "a", name: "A", code: "" }], activeTabId: "a" };
    expect(tabs(one, removeTab("a"))).toEqual(one);
  });

  it("activates the tab that takes the removed active tab's place", () => {
    const state = tabs(three, removeTab("b"));
    expect(state.tabs.map((tab) => tab.id)).toEqual(["a", "c"]);
    expect(state.activeTabId).toBe("c");
  });

  it("activates the new last tab when the active last tab is removed", () => {
    const state = tabs({ ...three, activeTabId: "c" }, removeTab("c"));
    expect(state.activeTabId).toBe("b");
  });

  it("ignores switching to a tab that does not exist", () => {
    expect(tabs(three, switchTab("zzz")).activeTabId).toBe("b");
  });

  it("keeps the old name when renamed to an empty name", () => {
    expect(tabs(three, renameTab({ id: "a", name: "" })).tabs[0]!.name).toBe("A");
    expect(tabs(three, renameTab({ id: "a", name: "새 이름" })).tabs[0]!.name).toBe("새 이름");
  });
});
