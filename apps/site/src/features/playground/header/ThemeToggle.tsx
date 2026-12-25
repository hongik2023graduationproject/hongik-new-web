import { Button } from "../ui/button";
import { useThemeSwitch } from "./use-theme-switch";

export function ThemeToggle() {
  const { label, Icon, toggle } = useThemeSwitch();

  return (
    <Button variant="ghost" size="icon" className="h-9 w-9" onClick={toggle} title={label} aria-label={label}>
      <Icon className="h-4 w-4" />
    </Button>
  );
}
