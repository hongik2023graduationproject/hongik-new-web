import { useEffect } from "react";

interface ShortcutHandlers {
  run: () => void;
  format: () => void;
  toggleHelp: () => void;
}

export function useKeyboardShortcuts({ run, format, toggleHelp }: ShortcutHandlers): void {
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent): void {
      const withModifier = event.ctrlKey || event.metaKey;
      if (withModifier && event.key === "Enter") {
        event.preventDefault();
        run();
      }
      if (withModifier && !event.shiftKey && event.key === "s") {
        event.preventDefault();
      }
      if (withModifier && event.shiftKey && event.key === "F") {
        event.preventDefault();
        format();
      }
      if (event.key === "?" && !withModifier && !isTypingTarget(event.target)) {
        event.preventDefault();
        toggleHelp();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [run, format, toggleHelp]);
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) return true;
  return target instanceof HTMLElement && target.closest(".monaco-editor") !== null;
}
