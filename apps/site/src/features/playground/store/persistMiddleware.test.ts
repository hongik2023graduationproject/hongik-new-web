// @vitest-environment happy-dom
import { configureStore } from "@reduxjs/toolkit";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import execution from "./execution";
import { persistMiddleware } from "./persistMiddleware";
import { ACTIVE_TAB_STORAGE_KEY, LEGACY_CODE_STORAGE_KEY, TABS_STORAGE_KEY } from "./persisted-state";
import preferences, { setTheme, toggleTheme } from "./preferences";
import tabs, { addTab, setActiveCode } from "./tabs";

function createStore() {
  return configureStore({
    reducer: { tabs, execution, preferences },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(persistMiddleware),
  });
}

describe("persistMiddleware", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
  });
  afterEach(() => vi.useRealTimers());

  it("saves tabs and the active tab 300ms after the last change", () => {
    const store = createStore();
    store.dispatch(setActiveCode("출력(1)"));
    vi.advanceTimersByTime(299);
    expect(localStorage.getItem(TABS_STORAGE_KEY)).toBeNull();
    vi.advanceTimersByTime(1);
    const saved = JSON.parse(localStorage.getItem(TABS_STORAGE_KEY)!);
    expect(saved[0].code).toBe("출력(1)");
    expect(localStorage.getItem(ACTIVE_TAB_STORAGE_KEY)).toBe(store.getState().tabs.activeTabId);
  });

  it("no longer writes the legacy single-code key", () => {
    const store = createStore();
    store.dispatch(setActiveCode("출력(1)"));
    vi.advanceTimersByTime(300);
    expect(localStorage.getItem(LEGACY_CODE_STORAGE_KEY)).toBeNull();
  });

  it("saves the theme at once, but only when the user switches it", () => {
    const store = createStore();
    store.dispatch(setTheme("light"));
    vi.advanceTimersByTime(300);
    expect(localStorage.getItem("starlight-theme")).toBeNull();
    store.dispatch(toggleTheme());
    expect(localStorage.getItem("starlight-theme")).toBe("dark");
  });

  it("keeps a tab change when the theme changes within the same 300ms", () => {
    const store = createStore();
    store.dispatch(addTab());
    store.dispatch(toggleTheme());
    vi.advanceTimersByTime(300);
    expect(JSON.parse(localStorage.getItem(TABS_STORAGE_KEY)!)).toHaveLength(2);
    expect(localStorage.getItem("starlight-theme")).toBe("light");
  });
});
