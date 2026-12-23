export function formatDuration(milliseconds: number): string {
  return milliseconds < 1 ? `${milliseconds.toFixed(2)}ms` : `${Math.round(milliseconds)}ms`;
}
