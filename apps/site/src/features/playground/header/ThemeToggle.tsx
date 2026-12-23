import { Moon, Sun } from "lucide-react";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { toggleTheme } from "../store/preferences";
import { Button } from "../ui/button";

export function ThemeToggle() {
  const dispatch = useAppDispatch();
  const isDark = useAppSelector((state) => state.preferences.theme) === "dark";
  const label = isDark ? "라이트 모드" : "다크 모드";
  const Icon = isDark ? Sun : Moon;

  return (
    <Button
      variant="ghost"
      size="icon"
      className="h-9 w-9"
      onClick={() => dispatch(toggleTheme())}
      title={label}
      aria-label={label}
    >
      <Icon className="h-4 w-4" />
    </Button>
  );
}
