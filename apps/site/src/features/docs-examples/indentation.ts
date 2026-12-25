import { OPENS_BLOCK } from "~/lib/opens-block";

export const INDENT = "    ";

/** 이 줄 다음 줄의 들여쓰기. 같은 깊이를 잇고 콜론 뒤에서는 한 단계 더 들어간다. */
export function indentationAfter(line: string): string {
  const indentation = /^\s*/.exec(line)![0];
  return indentation + (OPENS_BLOCK.test(line) ? INDENT : "");
}

export function indentLines(lines: string): string {
  return lines.replace(/^(?=.)/gm, INDENT);
}

export function outdentLines(lines: string): string {
  return lines.replace(/^((?: {4})*) {1,4}(?! )/gm, "$1");
}
