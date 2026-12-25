import type { Middleware } from "@reduxjs/toolkit";
import { ACTIVE_TAB_STORAGE_KEY, TABS_STORAGE_KEY, THEME_STORAGE_KEY } from "./persisted-state";
import { toggleTheme, type Theme } from "./preferences";
import type { TabsState } from "./tabs";

const DEBOUNCE_MS = 300;

interface PersistedSlices {
  tabs: TabsState;
  preferences: { theme: Theme };
}

export const persistMiddleware: Middleware = (storeApi) => {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let savedTabs = (storeApi.getState() as PersistedSlices).tabs;

  function saveTabs(): void {
    const { tabs, activeTabId } = (storeApi.getState() as PersistedSlices).tabs;
    save({ [TABS_STORAGE_KEY]: JSON.stringify(tabs), [ACTIVE_TAB_STORAGE_KEY]: activeTabId });
  }

  return (next) => (action) => {
    const result = next(action);
    if (typeof window === "undefined") return result;

    const { tabs, preferences } = storeApi.getState() as PersistedSlices;
    if (toggleTheme.match(action)) save({ [THEME_STORAGE_KEY]: preferences.theme });
    if (tabs === savedTabs) return result;

    savedTabs = tabs;
    if (timer) clearTimeout(timer);
    timer = setTimeout(saveTabs, DEBOUNCE_MS);
    return result;
  };
};

function save(values: Record<string, string>): void {
  try {
    for (const [key, value] of Object.entries(values)) localStorage.setItem(key, value);
  } catch {
    return;
  }
}
