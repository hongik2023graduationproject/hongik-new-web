import type { Middleware } from "@reduxjs/toolkit";
import {
  ACTIVE_TAB_STORAGE_KEY,
  LEGACY_CODE_STORAGE_KEY,
  TABS_STORAGE_KEY,
  THEME_STORAGE_KEY,
} from "./persisted-state";
import type { Theme } from "./preferences";
import type { Tab, TabsState } from "./tabs";

const DEBOUNCE_MS = 300;

interface PersistedSlices {
  tabs: TabsState;
  preferences: { theme: Theme };
}

export const persistMiddleware: Middleware = (storeApi) => {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let lastTabs: Tab[] | null = null;
  let lastActiveTabId: string | null = null;
  let lastTheme: Theme | null = null;

  return (next) => (action) => {
    const result = next(action);
    if (typeof window === "undefined") return result;

    const state = storeApi.getState() as PersistedSlices;
    const { tabs, activeTabId } = state.tabs;
    const { theme } = state.preferences;

    const tabsChanged = tabs !== lastTabs;
    const activeChanged = activeTabId !== lastActiveTabId;
    const themeChanged = theme !== lastTheme;

    if (!tabsChanged && !activeChanged && !themeChanged) return result;

    lastTabs = tabs;
    lastActiveTabId = activeTabId;
    lastTheme = theme;

    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      try {
        if (tabsChanged || activeChanged) {
          localStorage.setItem(TABS_STORAGE_KEY, JSON.stringify(tabs));
          localStorage.setItem(ACTIVE_TAB_STORAGE_KEY, activeTabId);
          const active = tabs.find((tab) => tab.id === activeTabId);
          if (active) localStorage.setItem(LEGACY_CODE_STORAGE_KEY, active.code);
        }
        if (themeChanged) {
          localStorage.setItem(THEME_STORAGE_KEY, theme);
        }
      } catch {
        return;
      }
    }, DEBOUNCE_MS);

    return result;
  };
};
