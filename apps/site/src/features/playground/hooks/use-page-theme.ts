import { useEffect, useLayoutEffect } from "react";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { setTheme } from "../store/preferences";
import { startingTheme } from "../store/starting-theme";

export function usePageTheme(): void {
  const dispatch = useAppDispatch();
  const theme = useAppSelector((state) => state.preferences.theme);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    const paper = getComputedStyle(document.documentElement).getPropertyValue("--paper").trim();
    for (const tag of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) tag.content = paper;
  }, [theme]);

  // 문서나 다른 탭에서 테마를 고르거나 시스템 설정이 바뀌면 따라간다. 뒤로 가기로 되살아난 화면은 pageshow만 받는다.
  useEffect(() => {
    const follow = () => dispatch(setTheme(startingTheme()));
    const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
    window.addEventListener("storage", follow);
    window.addEventListener("pageshow", follow);
    systemDark.addEventListener("change", follow);
    return () => {
      window.removeEventListener("storage", follow);
      window.removeEventListener("pageshow", follow);
      systemDark.removeEventListener("change", follow);
    };
  }, [dispatch]);
}
