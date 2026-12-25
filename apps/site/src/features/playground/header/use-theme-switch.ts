import { Moon, Sun } from "lucide-react";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { toggleTheme } from "../store/preferences";

export function useThemeSwitch() {
  const dispatch = useAppDispatch();
  const isDark = useAppSelector((state) => state.preferences.theme) === "dark";
  return {
    label: isDark ? "라이트 모드" : "다크 모드",
    Icon: isDark ? Sun : Moon,
    toggle: () => dispatch(toggleTheme()),
  };
}
