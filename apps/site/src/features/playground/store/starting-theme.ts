import type { Theme } from "./preferences";

/**
 * 열 때 쓸 테마. 문서(Starlight)와 같은 자리에 저장하고, 고르지 않았으면 시스템 설정을 따른다.
 * playground.astro가 이 함수를 글로 옮겨 앱보다 먼저 실행하므로 바깥의 값을 쓰지 않는다.
 */
export function startingTheme(): Theme {
  // 옛 플레이그라운드 설정의 light는 고르지 않아도 저장됐다. dark만 고른 것이라 새 자리로 옮긴다.
  if (!localStorage.getItem("starlight-theme") && localStorage.getItem("hongik-playground-theme") === "dark") {
    localStorage.setItem("starlight-theme", "dark");
  }
  localStorage.removeItem("hongik-playground-theme");

  const chosen = localStorage.getItem("starlight-theme");
  if (chosen === "light" || chosen === "dark") return chosen;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
