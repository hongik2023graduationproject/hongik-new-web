import type { OutputLine } from "../store/execution";

export type LineFilter = "all" | "output" | "error";

export interface ConsoleLine extends OutputLine {
  number: number;
}

export function selectLines(lines: OutputLine[], filter: LineFilter, query: string): ConsoleLine[] {
  const lowerQuery = query.toLowerCase();
  return lines
    .map((line, index) => ({ ...line, number: index + 1 }))
    .filter((line) => filter === "all" || (filter === "error") === isErrorLine(line))
    .filter((line) => line.text.toLowerCase().includes(lowerQuery));
}

export function lineClassName(line: OutputLine): string {
  if (line.isValue) return "";
  if (isErrorLine(line)) return "text-destructive";
  if (line.text.startsWith("[경고]")) return "text-warning";
  if (line.text.startsWith("[도움말]")) return "text-muted-foreground";
  return "";
}

function isErrorLine({ text, isValue }: OutputLine): boolean {
  return !isValue && (text.startsWith("[에러]") || text.startsWith("[시스템 에러]"));
}

export interface TextPart {
  text: string;
  start: number;
  matched: boolean;
}

/** 글을 검색어에 맞은 조각과 아닌 조각으로 나눈다. */
export function splitByQuery(text: string, query: string): TextPart[] {
  if (!query) return [{ text, start: 0, matched: false }];

  const parts: TextPart[] = [];
  const lowerText = text.toLowerCase();
  const lowerQuery = query.toLowerCase();
  const add = (start: number, end: number, matched: boolean) => {
    if (end > start) parts.push({ text: text.slice(start, end), start, matched });
  };

  let cursor = 0;
  for (let match = lowerText.indexOf(lowerQuery); match !== -1; match = lowerText.indexOf(lowerQuery, cursor)) {
    add(cursor, match, false);
    cursor = match + query.length;
    add(match, cursor, true);
  }
  add(cursor, text.length, false);
  return parts;
}
