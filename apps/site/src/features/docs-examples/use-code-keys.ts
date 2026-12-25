import { clauseIndentation, indentationOf } from "~/lib/clause-indentation";
import { INDENT, indentationAfter, indentLines, outdentLines } from "./indentation";

const KEEPS_LEAVING = ["Escape", "Tab", "Shift", "Control", "Alt", "Meta"];

interface CodeKeys {
  onKeydown: (event: KeyboardEvent) => void;
  /** Esc를 누른 뒤에도 Tab이 다시 들여쓰게 한다 */
  stay: () => void;
}

/** 편집 칸의 키: Tab은 들여쓰고, Shift+Tab은 내어 쓰고, Ctrl+Enter는 실행하고, Esc 다음 Tab은 칸에서 나간다. */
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
    } else if (event.key === "Tab" && !leaving && !hasModifier) {
      event.preventDefault();
      const textarea = event.currentTarget as HTMLTextAreaElement;
      if (event.shiftKey) outdent(textarea);
      else indent(textarea);
    }
  };

  return { onKeydown, stay };
}

/** 브라우저가 글을 바꾼 뒤에 부른다. 키를 가로채지 않아 한글 조합을 끝낸 Enter와 화면 키보드에서도 듣는다. */
export function adjustIndentation(textarea: HTMLTextAreaElement, event: InputEvent, valueBefore: string): void {
  if (deleting) return;
  if (event.inputType === "insertLineBreak") indentNewLine(textarea);
  else if (event.inputType === "deleteContentBackward") finishLevel(textarea, valueBefore);
  // Safari는 글자를 넣는 도중에 다른 자리를 고치면 되돌리기 기록이 깨진다. 넣기를 마친 뒤에 고친다.
  else if (event.inputType === "insertText" && event.data === ":") setTimeout(() => alignClause(textarea));
}

function indentNewLine(textarea: HTMLTextAreaElement): void {
  const lineBefore = textarea.value.slice(0, textarea.selectionStart).split("\n").at(-2) ?? "";
  const indentation = indentationAfter(lineBefore);
  if (indentation) insert(indentation);
}

/** `아니면:`이나 `실패 오류:`의 콜론을 치면 짝이 되는 줄에 맞춘다. */
function alignClause(textarea: HTMLTextAreaElement): void {
  const lines = textarea.value.slice(0, textarea.selectionStart).split("\n");
  const line = lines.pop()!;
  const indentation = clauseIndentation(lines, line);
  if (indentation !== null) removeIndentation(textarea, indentationOf(line).length - indentation.length);
}

/** Backspace가 줄 앞의 빈칸 하나를 지웠으면 그 단계의 나머지 빈칸도 지운다. */
function finishLevel({ value, selectionStart }: HTMLTextAreaElement, valueBefore: string): void {
  const deleted = valueBefore.slice(selectionStart, selectionStart + valueBefore.length - value.length);
  const lineBefore = value.slice(lineStart(value, selectionStart), selectionStart);
  if (deleted === " " && /^ *$/.test(lineBefore)) deleteBackward(lineBefore.length % INDENT.length);
}

function indent(textarea: HTMLTextAreaElement): void {
  if (textarea.selectionStart === textarea.selectionEnd) insert(INDENT);
  else replaceLines(textarea, indentLines);
}

function outdent(textarea: HTMLTextAreaElement): void {
  const { value, selectionStart, selectionEnd } = textarea;
  if (selectionStart !== selectionEnd) {
    replaceLines(textarea, outdentLines);
    return;
  }
  const start = lineStart(value, selectionStart);
  const end = indentationEnd(value, start);
  removeIndentation(textarea, end - start - outdentLines(value.slice(start, end)).length);
}

/** 커서가 있는 줄의 들여쓰기를 줄이고, 커서는 보던 글자 옆에 둔다. */
function removeIndentation(textarea: HTMLTextAreaElement, count: number): void {
  const { value, selectionStart } = textarea;
  const start = lineStart(value, selectionStart);
  const end = indentationEnd(value, start);
  textarea.setSelectionRange(end, end);
  deleteBackward(count);
  const caret = Math.max(start, selectionStart - count);
  textarea.setSelectionRange(caret, caret);
}

function replaceLines(textarea: HTMLTextAreaElement, change: (lines: string) => string): void {
  const { value, selectionStart, selectionEnd } = textarea;
  const start = lineStart(value, selectionStart);
  const lines = value.slice(start, selectionEnd);
  const changed = change(lines);
  if (changed === lines) return;
  textarea.setSelectionRange(start, selectionEnd);
  insert(changed);
  textarea.setSelectionRange(start, start + changed.length);
}

function lineStart(value: string, position: number): number {
  return value.slice(0, position).lastIndexOf("\n") + 1;
}

function indentationEnd(value: string, start: number): number {
  return start + /^[ \t]*/.exec(value.slice(start))![0].length;
}

/** value를 바꾸면 브라우저의 되돌리기 기록이 사라진다. execCommand로 넣은 글은 기록에 남는다. */
function insert(text: string): void {
  document.execCommand("insertText", false, text);
}

let deleting = false;

/** 골라서 한 번에 지우면 되돌린 뒤 빈칸이 골라져 있어, 이어 친 글자가 빈칸을 덮어쓴다. */
function deleteBackward(count: number): void {
  deleting = true;
  for (let i = 0; i < count; i++) document.execCommand("delete");
  deleting = false;
}
