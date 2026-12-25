import { CircleQuestionMark, GraduationCap } from "lucide-react";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";

const SHORTCUTS = [
  { keys: "Ctrl + Enter", description: "코드 실행" },
  { keys: "Ctrl + S", description: "코드 로컬 저장" },
  { keys: "Ctrl + /", description: "주석 토글" },
  { keys: "Ctrl + Shift + F", description: "코드 정리 (포맷)" },
  { keys: "Esc 다음 Tab", description: "에디터에서 나가기" },
  { keys: "?", description: "단축키 도움말 열기/닫기" },
];

interface ShortcutHelpDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onReplayTutorial: () => void;
}

export function ShortcutHelpDialog({ open, onOpenChange, onReplayTutorial }: ShortcutHelpDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9"
          title="단축키 도움말"
          aria-label="단축키 도움말"
          data-onboarding="help-button"
        >
          <CircleQuestionMark className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>키보드 단축키</DialogTitle>
          <DialogDescription>홍익 플레이그라운드에서 사용할 수 있는 단축키 목록입니다.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 py-4">
          {SHORTCUTS.map(({ keys, description }) => (
            <div key={keys} className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{description}</span>
              <kbd className="rounded-sm border bg-muted px-2 py-1 text-xs font-mono">{keys}</kbd>
            </div>
          ))}
        </div>
        <button
          onClick={() => {
            onOpenChange(false);
            onReplayTutorial();
          }}
          className="flex w-full items-center gap-2 rounded-md border px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
        >
          <GraduationCap className="h-4 w-4" />
          튜토리얼 다시 보기
        </button>
      </DialogContent>
    </Dialog>
  );
}
