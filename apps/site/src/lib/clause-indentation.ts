const CLAUSE = /^\s*(아니면|실패)(\s.*)?:$/;
const OPENERS: Record<string, RegExp> = {
  아니면: /^\s*(아니면\s+)?(?:만약(?![가-힣\w])|.+(?:다면|라면)\s*:\s*(?:\/\/.*)?$)/,
  실패: /^\s*시도\s*:/,
};
const BLANK_OR_COMMENT = /^\s*(\/\/.*)?$/;

/** `아니면`이나 `실패`가 맞출 들여쓰기. 이미 짝과 나란하면 그 자리이고, 아니면 바깥쪽으로 가장 가까운 짝의 자리다. */
export function clauseIndentation(linesAbove: string[], line: string): string | null {
  const opener = OPENERS[CLAUSE.exec(line)?.[1] ?? ""];
  if (!opener) return null;

  let depth = Infinity;
  for (const above of linesAbove.toReversed()) {
    if (BLANK_OR_COMMENT.test(above)) continue;
    const indentation = indentationOf(above);
    if (indentation.length >= depth) continue;
    depth = indentation.length;
    if (depth <= indentationOf(line).length && opener.test(above)) return indentation;
  }
  return null;
}

export function indentationOf(line: string): string {
  return /^\s*/.exec(line)![0];
}
