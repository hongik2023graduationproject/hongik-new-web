import type { Theme } from "./preferences";
import { createDefaultTab, type Tab } from "./tabs";

export const LEGACY_CODE_STORAGE_KEY = "hongik-playground-code";
export const THEME_STORAGE_KEY = "hongik-playground-theme";
export const TABS_STORAGE_KEY = "hongik-playground-tabs";
export const ACTIVE_TAB_STORAGE_KEY = "hongik-playground-active-tab";

export interface PersistedState {
  tabs: Tab[];
  activeTabId: string;
  theme: Theme;
}

export function loadPersistedState(): PersistedState {
  const tabs = readSavedTabs() ?? [tabFromLegacyCode()];
  const savedActive = localStorage.getItem(ACTIVE_TAB_STORAGE_KEY);
  const activeTabId = savedActive && tabs.some((tab) => tab.id === savedActive) ? savedActive : tabs[0]!.id;
  const theme: Theme = localStorage.getItem(THEME_STORAGE_KEY) === "light" ? "light" : "dark";
  return { tabs, activeTabId, theme };
}

function readSavedTabs(): Tab[] | null {
  try {
    const stored = localStorage.getItem(TABS_STORAGE_KEY);
    if (!stored) return null;
    const parsed = JSON.parse(stored) as Tab[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : null;
  } catch {
    return null;
  }
}

function tabFromLegacyCode(): Tab {
  const tab = createDefaultTab();
  const legacyCode = localStorage.getItem(LEGACY_CODE_STORAGE_KEY);
  if (legacyCode) tab.code = legacyCode;
  return tab;
}
