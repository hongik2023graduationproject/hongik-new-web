const INDENT = "    ";
/** 들여쓰기 없이 붙여 넣은 코드에서 앞 블록을 닫고 같은 깊이로 돌아가는 낱말 */
const SIBLING_KEYWORDS = /^(아니면|실패|경우|기본)(?=[\s:]|$)/;

interface Block {
  /** 원본에서 이 블록의 들여쓰기 폭 */
  width: number;
  /** 원본에 들여쓰기가 없어 추정한 블록. 어느 낱말이 열었는지 기억한다 */
  guessedFrom?: string;
}

interface LineEnd {
  inString: boolean;
  inComment: boolean;
  brackets: number;
  opensBlock: boolean;
}

/**
 * 들여쓰기를 한 단계 네 칸으로 맞춘다. 들여쓰기가 곧 문법이므로 원본의 블록 구조를 그대로 따르고,
 * `:` 다음 줄이 들어가 있지 않을 때만 블록을 추정한다. 문자열 안은 바꾸지 않는다.
 */
export function formatCode(code: string): string {
  const formatted: string[] = [];
  const blocks: Block[] = [{ width: 0 }];
  let state: LineEnd = { inString: false, inComment: false, brackets: 0, opensBlock: false };
  let opener = "";
  let shift = 0;

  for (const line of code.split("\n")) {
    const continues = state.inString || state.inComment || state.brackets > 0;
    if (state.inString) {
      state = scanLine(line, state);
      formatted.push(line);
      continue;
    }

    const content = line.trim();
    if (!content) {
      while (blocks.at(-1)!.guessedFrom && !continues) blocks.pop();
      if (formatted.length === 0 || formatted.at(-1) !== "") formatted.push("");
      continue;
    }

    const width = indentWidth(line);
    if (continues) {
      formatted.push(" ".repeat(Math.max(0, width + shift)) + trimEnd(line, content));
      state = scanLine(content, state);
      if (state.opensBlock) opener = content;
      continue;
    }

    if (state.opensBlock) {
      const guessed = width <= blocks.at(-1)!.width;
      blocks.push(guessed ? { width: blocks.at(-1)!.width, guessedFrom: opener } : { width });
    } else if (SIBLING_KEYWORDS.test(content)) {
      closeGuessedSibling(blocks, content);
    }
    while (blocks.length > 1 && width < blocks.at(-1)!.width) blocks.pop();

    const indent = INDENT.repeat(blocks.length - 1);
    shift = indent.length - width;
    formatted.push(indent + trimEnd(line, content));
    state = scanLine(content, state);
    if (state.opensBlock) opener = content;
  }

  return formatted.join("\n");
}

function closeGuessedSibling(blocks: Block[], content: string): void {
  const isCase = /^(경우|기본)/.test(content);
  const index = blocks.findLastIndex(
    (block) => block.guessedFrom !== undefined && (!isCase || /^(경우|기본)/.test(block.guessedFrom)),
  );
  if (index > 0) blocks.length = index;
}

function indentWidth(line: string): number {
  let width = 0;
  for (const char of line) {
    if (char === " ") width += 1;
    else if (char === "\t") width += INDENT.length;
    else break;
  }
  return width;
}

/** 줄 끝 공백을 지운다. 다음 줄로 이어지는 문자열이면 그 공백도 내용이므로 남긴다. */
function trimEnd(line: string, content: string): string {
  const inString = scanLine(content, { inString: false, inComment: false, brackets: 0, opensBlock: false }).inString;
  return inString ? line.trimStart() : content;
}

function scanLine(line: string, start: LineEnd): LineEnd {
  let { inString, inComment, brackets } = start;
  let last = "";
  for (let i = 0; i < line.length; i += 1) {
    const char = line[i]!;
    const pair = char + (line[i + 1] ?? "");
    if (inString) {
      if (char === "\\") i += 1;
      else if (char === '"') inString = false;
    } else if (inComment) {
      if (pair === "*/") {
        inComment = false;
        i += 1;
      }
    } else if (pair === "//") {
      break;
    } else if (pair === "/*") {
      inComment = true;
      i += 1;
    } else {
      if (char === '"') inString = true;
      else if ("([{".includes(char)) brackets += 1;
      else if (")]}".includes(char)) brackets = Math.max(0, brackets - 1);
      if (char.trim()) last = char;
    }
  }
  return { inString, inComment, brackets, opensBlock: !inString && brackets === 0 && last === ":" };
}
