import type { Theme } from "./preferences";
import { createDefaultTab, uniqueTabName, type Tab } from "./tabs";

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
  return { tabs, activeTabId, theme: readSavedTheme() ?? systemTheme() };
}

function readSavedTheme(): Theme | null {
  const saved = localStorage.getItem(THEME_STORAGE_KEY);
  return saved === "light" || saved === "dark" ? saved : null;
}

function systemTheme(): Theme {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function readSavedTabs(): Tab[] | null {
  try {
    const stored = localStorage.getItem(TABS_STORAGE_KEY);
    if (!stored) return null;
    const parsed: unknown = JSON.parse(stored);
    if (!Array.isArray(parsed)) return null;
    const tabs: Tab[] = [];
    for (const saved of parsed as (Partial<Record<keyof Tab, unknown>> | null)[]) {
      if (typeof saved?.code !== "string" || typeof saved.id !== "string") continue;
      if (tabs.some((tab) => tab.id === saved.id)) continue;
      const name = typeof saved.name === "string" && saved.name.trim() ? saved.name : `탭 ${tabs.length + 1}`;
      tabs.push({ id: saved.id, name: uniqueTabName(name, tabs), code: saved.code });
    }
    return tabs.length > 0 ? tabs : null;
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
