import { INDENT, indentationAfter, indentLines } from "./indentation";

const KEEPS_LEAVING = ["Escape", "Tab", "Shift", "Control", "Alt", "Meta"];

interface CodeKeys {
  onKeydown: (event: KeyboardEvent) => void;
  /** Esc를 누른 뒤에도 Tab이 다시 들여쓰게 한다 */
  stay: () => void;
}

/** 편집 칸의 키: Tab은 들여쓰고, Ctrl+Enter는 실행하고, Esc 다음 Tab은 칸에서 나간다. */
export function useCodeKeys(run: () => void): CodeKeys {
  let leaving = false;
  const stay = () => {
    leaving = false;
  };

  const onKeydown = (event: KeyboardEvent) => {
    if (!KEEPS_LEAVING.includes(event.key)) stay();
    if (event.isComposing) return;

    const hasModifier = event.ctrlKey || event.metaKey || event.altKey;
    if (event.key === "Escape") {
      leaving = true;
    } else if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      run();
    } else if (event.key === "Tab" && !leaving && !event.shiftKey && !hasModifier) {
      event.preventDefault();
      indent(event.currentTarget as HTMLTextAreaElement);
    }
  };

  return { onKeydown, stay };
}

/** 브라우저가 줄을 바꾼 뒤에 부른다. 키를 가로채지 않아 한글 조합을 끝낸 Enter에서도 들여쓴다. */
export function indentNewLine(textarea: HTMLTextAreaElement): void {
  const lineBefore = textarea.value.slice(0, textarea.selectionStart).split("\n").at(-2) ?? "";
  const indentation = indentationAfter(lineBefore);
  if (indentation) insert(indentation);
}

function indent(textarea: HTMLTextAreaElement): void {
  const { value, selectionStart, selectionEnd } = textarea;
  if (!value.slice(selectionStart, selectionEnd).includes("\n")) {
    insert(INDENT);
    return;
  }
  const start = value.slice(0, selectionStart).lastIndexOf("\n") + 1;
  const indented = indentLines(value.slice(start, selectionEnd));
  textarea.setSelectionRange(start, selectionEnd);
  insert(indented);
  textarea.setSelectionRange(start, start + indented.length);
}

/** value를 바꾸면 브라우저의 되돌리기 기록이 사라진다. execCommand로 넣은 글은 기록에 남는다. */
function insert(text: string): void {
  document.execCommand("insertText", false, text);
}
