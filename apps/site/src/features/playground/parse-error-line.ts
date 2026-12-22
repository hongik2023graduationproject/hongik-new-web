/** 오류 문장의 `[줄 N]`. 다른 탭에서 난 오류는 `[수학.hik 줄 N]`이라 여기에 걸리지 않는다. */
const LINE_MARKER = /\[줄 (\d+)\]/;

export function parseErrorLine(stderr: string): number | null {
  const line = LINE_MARKER.exec(stderr)?.[1];
  return line ? Number(line) : null;
}
