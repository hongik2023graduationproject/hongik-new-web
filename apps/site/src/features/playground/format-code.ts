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
  /** `:`로 끝나 다음 문장이 블록이 되는지. 사이에 낀 주석 줄은 이 값을 그대로 넘긴다 */
  opensBlock: boolean;
  hasCode: boolean;
}

/** 여러 줄 주석이 끝난 줄에 코드가 이어지는 꼴. 이때는 주석을 시작한 줄의 들여쓰기가 그 코드의 들여쓰기다 */
const CODE_AFTER_COMMENT = /^\s*(\/\*[\s\S]*?\*\/[ \t]*)+(?!\/[/*])\S/;

const START: LineEnd = { inString: false, inComment: false, brackets: 0, opensBlock: false, hasCode: false };

/**
 * 들여쓰기를 한 단계 네 칸으로 맞춘다. 들여쓰기가 곧 문법이므로 원본의 블록 구조를 그대로 따르고,
 * `:` 다음 줄이 들어가 있지 않을 때만 블록을 추정한다. 문자열 안은 바꾸지 않는다.
 */
export function formatCode(code: string): string {
  const formatted: string[] = [];
  const blocks: Block[] = [{ width: 0 }];
  let state = START;
  let opener = "";
  let shift = 0;

  const lines = code.split("\n");
  for (const [index, line] of lines.entries()) {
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

    const next = scanLine(content, state);
    if (!next.hasCode && !(next.inComment && CODE_AFTER_COMMENT.test(lines.slice(index).join("\n")))) {
      // 렉서는 주석 줄의 들여쓰기를 보지 않는다. 블록 구조는 건드리지 않고 보이는 자리만 맞춘다.
      const startsBody = state.opensBlock && width > blocks.at(-1)!.width;
      const depth = startsBody ? blocks.length : blocks.findLastIndex((block) => block.width <= width);
      const indent = INDENT.repeat(Math.max(0, depth));
      shift = indent.length - width;
      formatted.push(indent + content);
      state = next;
      continue;
    }

    if (state.opensBlock) {
      const guessed = width <= blocks.at(-1)!.width;
      blocks.push(guessed ? { width: blocks.at(-1)!.width, guessedFrom: opener } : { width });
    } else if (SIBLING_KEYWORDS.test(content)) {
      closeGuessedSibling(blocks, content);
    }
    while (blocks.length > 1 && leavesBlock(width, blocks.at(-1)!, blocks.at(-2)!)) blocks.pop();
    // 바깥 블록까지 나가지 않은 줄은 같은 블록이다: 여섯 칸으로 시작해 네 칸으로 이어 쓴 본문
    blocks.at(-1)!.width = Math.min(blocks.at(-1)!.width, width);

    const indent = INDENT.repeat(blocks.length - 1);
    shift = indent.length - width;
    formatted.push(indent + trimEnd(line, content));
    state = next;
    if (state.opensBlock) opener = content;
  }

  return formatted.join("\n");
}

/** 언어는 들여쓰기를 네 칸 단위로 내려서 센다. 네 칸보다 좁게 쓴 코드는 폭 그대로 견준다. */
function leavesBlock(width: number, block: Block, parent: Block): boolean {
  if (width >= block.width) return false;
  const level = (spaces: number) => Math.floor(spaces / INDENT.length);
  return width <= parent.width || (level(width) <= level(parent.width) && level(parent.width) < level(block.width));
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
  const inString = scanLine(content, START).inString;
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
  const hasCode = start.inString || last !== "";
  const opensBlock = hasCode ? !inString && brackets === 0 && last === ":" : start.opensBlock;
  return { inString, inComment, brackets, opensBlock, hasCode };
}
