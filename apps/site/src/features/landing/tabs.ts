/** 고른 탭과 그 패널만 보이게 하고, 고른 탭을 돌려준다. */
export function selectTab(tabs: HTMLElement[], selected: number): HTMLElement {
  tabs.forEach((tab, index) => {
    const active = index === selected;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    const panel = document.getElementById(tab.getAttribute('aria-controls') ?? '');
    if (panel) panel.hidden = !active;
  });
  return tabs[selected];
}
