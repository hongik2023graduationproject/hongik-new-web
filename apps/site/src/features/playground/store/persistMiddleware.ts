import type { Middleware } from "@reduxjs/toolkit";
import { ACTIVE_TAB_STORAGE_KEY, LEGACY_CODE_STORAGE_KEY, TABS_STORAGE_KEY, THEME_STORAGE_KEY } from "./persisted-state";
import type { Theme } from "./preferences";
import type { TabsState } from "./tabs";

const DEBOUNCE_MS = 300;

interface PersistedSlices {
  tabs: TabsState;
  preferences: { theme: Theme };
}

export const persistMiddleware: Middleware = (storeApi) => {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let saved = storeApi.getState() as PersistedSlices;
  let tabsPending = false;
  let themePending = false;

  function save(): void {
    const state = storeApi.getState() as PersistedSlices;
    try {
      if (tabsPending) {
        localStorage.setItem(TABS_STORAGE_KEY, JSON.stringify(state.tabs.tabs));
        localStorage.setItem(ACTIVE_TAB_STORAGE_KEY, state.tabs.activeTabId);
        const active = state.tabs.tabs.find((tab) => tab.id === state.tabs.activeTabId);
        if (active) localStorage.setItem(LEGACY_CODE_STORAGE_KEY, active.code);
      }
      if (themePending) localStorage.setItem(THEME_STORAGE_KEY, state.preferences.theme);
    } catch {
      return;
    } finally {
      tabsPending = false;
      themePending = false;
    }
  }

  return (next) => (action) => {
    const result = next(action);
    if (typeof window === "undefined") return result;

    const state = storeApi.getState() as PersistedSlices;
    const tabsChanged = state.tabs !== saved.tabs;
    const themeChanged = state.preferences.theme !== saved.preferences.theme;
    if (!tabsChanged && !themeChanged) return result;

    saved = state;
    tabsPending ||= tabsChanged;
    themePending ||= themeChanged;
    if (timer) clearTimeout(timer);
    timer = setTimeout(save, DEBOUNCE_MS);
    return result;
  };
};
