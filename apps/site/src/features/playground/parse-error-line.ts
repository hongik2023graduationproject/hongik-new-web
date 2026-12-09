const LINE_MARKER = /(?:줄|line|Line)\s*(\d+)/i;
const LINE_COLUMN_LOCATION = /\[(\d+):\d+\]/;

export function parseErrorLine(stderr: string): number | null {
  const captured = (stderr.match(LINE_MARKER) ?? stderr.match(LINE_COLUMN_LOCATION))?.[1];
  return captured ? parseInt(captured, 10) : null;
}
