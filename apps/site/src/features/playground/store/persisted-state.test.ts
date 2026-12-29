// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ACTIVE_TAB_STORAGE_KEY,
  LEGACY_CODE_STORAGE_KEY,
  loadPersistedState,
  TABS_STORAGE_KEY,
} from "./persisted-state";

const savedTabs = [
  { id: "a", name: "A", code: "1" },
  { id: "b", name: "B", code: "2" },
];

describe("loadPersistedState", () => {
  beforeEach(() => localStorage.clear());

  it("restores saved tabs, the active tab and the theme", () => {
    localStorage.setItem(TABS_STORAGE_KEY, JSON.stringify(savedTabs));
    localStorage.setItem(ACTIVE_TAB_STORAGE_KEY, "b");
    localStorage.setItem("starlight-theme", "light");
    expect(loadPersistedState()).toEqual({ tabs: savedTabs, activeTabId: "b", theme: "light" });
  });

  it("falls back to the first tab when the saved active tab is gone", () => {
    localStorage.setItem(TABS_STORAGE_KEY, JSON.stringify(savedTabs));
    localStorage.setItem(ACTIVE_TAB_STORAGE_KEY, "zzz");
    expect(loadPersistedState().activeTabId).toBe("a");
  });

  it("starts with one default tab when saved tabs are corrupted", () => {
    localStorage.setItem(TABS_STORAGE_KEY, "{not json");
    const state = loadPersistedState();
    expect(state.tabs).toHaveLength(1);
    expect(state.tabs[0]!.name).toBe("메인");
  });

  it("follows the system theme until the user picks one", () => {
    const matchMedia = vi.spyOn(window, "matchMedia");
    matchMedia.mockReturnValue({ matches: true } as MediaQueryList);
    expect(loadPersistedState().theme).toBe("dark");
    matchMedia.mockReturnValue({ matches: false } as MediaQueryList);
    expect(loadPersistedState().theme).toBe("light");
    matchMedia.mockRestore();
  });

  describe("with a theme saved before it was shared with the docs", () => {
    const systemIsLight = () => vi.spyOn(window, "matchMedia").mockReturnValue({ matches: false } as MediaQueryList);
    afterEach(() => vi.restoreAllMocks());

    it.each([null, ""])("moves a dark choice to the shared setting when that is %j", (shared) => {
      systemIsLight();
      if (shared !== null) localStorage.setItem("starlight-theme", shared);
      localStorage.setItem("hongik-playground-theme", "dark");
      expect(loadPersistedState().theme).toBe("dark");
      expect(localStorage.getItem("starlight-theme")).toBe("dark");
      expect(localStorage.getItem("hongik-playground-theme")).toBeNull();
    });

    it("prefers the shared setting", () => {
      localStorage.setItem("starlight-theme", "light");
      localStorage.setItem("hongik-playground-theme", "dark");
      expect(loadPersistedState().theme).toBe("light");
      expect(localStorage.getItem("starlight-theme")).toBe("light");
    });

    it("ignores light, which was saved without a choice", () => {
      vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true } as MediaQueryList);
      localStorage.setItem("hongik-playground-theme", "light");
      expect(loadPersistedState().theme).toBe("dark");
      expect(localStorage.getItem("starlight-theme")).toBeNull();
    });
  });

  it("moves code saved under the legacy single-code key into the default tab", () => {
    localStorage.setItem(LEGACY_CODE_STORAGE_KEY, "출력(1)");
    expect(loadPersistedState().tabs[0]!.code).toBe("출력(1)");
  });

  it("keeps the readable tabs when some saved tabs are malformed", () => {
    const saved = [null, {}, { id: "a", code: "1" }, { id: "b", name: 3, code: "2" }, { id: "b", name: "겹침", code: "3" }, { id: "c", name: "C" }];
    localStorage.setItem(TABS_STORAGE_KEY, JSON.stringify(saved));
    expect(loadPersistedState().tabs).toEqual([
      { id: "a", name: "탭 1", code: "1" },
      { id: "b", name: "탭 2", code: "2" },
    ]);
    localStorage.setItem(TABS_STORAGE_KEY, "[null]");
    expect(loadPersistedState().tabs[0]!.name).toBe("메인");
  });
});
