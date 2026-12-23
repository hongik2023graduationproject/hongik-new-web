import type { LucideIcon } from "lucide-react";
import { Button } from "../ui/button";

interface ToolButtonProps {
  icon: LucideIcon;
  label: string;
  /** 좁은 화면에서 아이콘만 보일 때 읽어 줄 이름 */
  fullLabel: string;
  title: string;
  onClick: () => void;
}

/** 좁은 화면에서는 아이콘만, 넓은 화면에서는 이름까지 보이는 버튼 */
export function ToolButton({ icon: Icon, label, fullLabel, title, onClick }: ToolButtonProps) {
  return (
    <>
      <Button variant="outline" size="icon" className="h-9 w-9 sm:hidden" onClick={onClick} title={title} aria-label={fullLabel}>
        <Icon className="h-4 w-4" />
      </Button>
      <Button variant="outline" size="sm" className="gap-1.5 hidden sm:inline-flex" onClick={onClick} title={title}>
        <Icon className="h-3.5 w-3.5" />
        {label}
      </Button>
    </>
  );
}
