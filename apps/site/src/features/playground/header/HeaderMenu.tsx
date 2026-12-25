import { BookOpen, CircleQuestionMark, CodeXml, Ellipsis } from "lucide-react";
import { useRef, type FocusEvent, type ReactNode, type RefObject } from "react";
import { Button } from "../ui/button";
import { useThemeSwitch } from "./use-theme-switch";

const MENU_ID = "header-menu";
const ITEM_CLASS = "flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm hover:bg-secondary focus-visible:bg-secondary focus-visible:outline-hidden";

interface HeaderMenuProps {
  buttonRef: RefObject<HTMLButtonElement | null>;
  onFormat: () => void;
  onOpenHelp: () => void;
}

/** 좁은 화면에서 실행과 공유가 아닌 도구를 모은 메뉴 */
export function HeaderMenu({ buttonRef, onFormat, onOpenHelp }: HeaderMenuProps) {
  const { label, Icon, toggle } = useThemeSwitch();
  const menuRef = useRef<HTMLDivElement>(null);

  const closeWhenFocusLeaves = (event: FocusEvent<HTMLDivElement>) => {
    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) menuRef.current?.hidePopover();
  };

  return (
    <div onBlur={closeWhenFocusLeaves}>
      <Button
        ref={buttonRef}
        variant="ghost"
        size="icon"
        className="h-9 w-9"
        popoverTarget={MENU_ID}
        title="메뉴"
        aria-label="메뉴"
        data-onboarding="menu-button"
      >
        <Ellipsis className="h-4 w-4" />
      </Button>
      <div
        ref={menuRef}
        id={MENU_ID}
        popover="auto"
        onClick={(event) => event.currentTarget.hidePopover()}
        className="fixed inset-auto top-[56px] right-3 w-48 rounded-lg border bg-popover p-1 text-popover-foreground shadow-xl"
      >
        <MenuButton icon={<CodeXml className="h-4 w-4" />} onClick={onFormat}>
          코드 정리
        </MenuButton>
        <MenuButton icon={<CircleQuestionMark className="h-4 w-4" />} onClick={onOpenHelp}>
          단축키 도움말
        </MenuButton>
        <MenuButton icon={<Icon className="h-4 w-4" />} onClick={toggle}>
          {label}
        </MenuButton>
        <a href="/docs/" className={ITEM_CLASS}>
          <BookOpen className="h-4 w-4" />
          문서
        </a>
      </div>
    </div>
  );
}

function MenuButton({ icon, onClick, children }: { icon: ReactNode; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className={ITEM_CLASS}>
      {icon}
      {children}
    </button>
  );
}
