const DEDENT_KEYWORDS = ['아니면', '실패', '마침내'];

export function formatCode(code: string): string {
  const lines = code.split('\n');
  const formatted: string[] = [];
  let indentLevel = 0;

  for (const line of lines) {
    const trimmed = line.trim();

    if (!trimmed) {
      formatted.push('');
      continue;
    }

    if (DEDENT_KEYWORDS.some((keyword) => trimmed === keyword || trimmed.startsWith(keyword + ' ') || trimmed.startsWith(keyword + ':'))) {
      indentLevel = Math.max(0, indentLevel - 1);
    }

    formatted.push('    '.repeat(indentLevel) + trimmed);

    if (trimmed.endsWith(':')) {
      indentLevel++;
    }
  }

  return formatted.join('\n');
}
