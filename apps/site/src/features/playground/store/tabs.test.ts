import { describe, expect, it } from "vitest";
import tabs, { addTab, initTabs, openSharedCode, removeTab, renameTab, setActiveCode, switchTab, type TabsState } from "./tabs";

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

  it("turns every line ending in saved and shared code into a line feed", () => {
    const saved: TabsState = { tabs: [{ id: "a", name: "A", code: "1\r\n2\r3\n" }], activeTabId: "a" };
    const restored = tabs(undefined, initTabs(saved));
    expect(restored.tabs[0]!.code).toBe("1\n2\n3\n");
    expect(tabs(restored, openSharedCode("1\r\n2\r\n3\r\n"))).toEqual(restored);
    expect(tabs(restored, openSharedCode("4\r\n5")).tabs[1]!.code).toBe("4\n5");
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

  it("never gives two tabs the same name", () => {
    let state = tabs(undefined, { type: "init" });
    state = tabs(tabs(state, addTab()), addTab());
    state = tabs(tabs(state, removeTab(state.tabs[1]!.id)), addTab());
    expect(state.tabs.map((tab) => tab.name)).toEqual(["메인", "탭 3", "탭 4"]);
    state = tabs(state, renameTab({ id: state.tabs[2]!.id, name: "메인" }));
    expect(state.tabs[2]!.name).toBe("메인 2");
    state = tabs(state, renameTab({ id: state.tabs[2]!.id, name: "메인 2" }));
    expect(state.tabs[2]!.name).toBe("메인 2");
  });

  it("opens shared code without overwriting work", () => {
    const shared = tabs(three, openSharedCode("공유"));
    expect(shared.tabs.map((tab) => tab.code)).toEqual(["1", "2", "3", "공유"]);
    expect(shared.activeTabId).toBe(shared.tabs[3]!.id);
    expect(tabs(tabs(shared, switchTab("a")), openSharedCode("공유"))).toEqual(shared);
  });

  it("opens shared code in the untouched default tab", () => {
    const state = tabs(undefined, openSharedCode("공유"));
    expect(state.tabs.map((tab) => tab.code)).toEqual(["공유"]);
  });

  it.each([
    `// 홍익 플레이그라운드에 오신 것을 환영합니다!
// 예제를 선택하거나 직접 코드를 작성해보세요.

함수 인사(문자 이름) -> 문자:
    리턴 "안녕하세요, " + 이름 + "님!"

출력(인사("세계"))
`,
    `// 고쳐서 실행해 보세요
배열 명단 = ["세종", "장영실"]
명단에 "홍길동"을 추가

각각 문자 이름 명단에서:
    "{이름}님, 반갑습니다"를 출력

"모두 {명단의 길이}명입니다"를 출력
`,
  ])("opens shared code in an untouched tab that still holds a previous default code", (previousDefault) => {
    const saved: TabsState = { tabs: [{ id: "a", name: "메인", code: previousDefault }], activeTabId: "a" };
    expect(tabs(saved, openSharedCode("공유"))).toEqual({
      tabs: [{ id: "a", name: "메인", code: "공유" }],
      activeTabId: "a",
    });
  });
});
