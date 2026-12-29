import { wordsIn } from "./editor/hongik-keywords";

const NO_VALUE = "없음";
const STATEMENT_WORDS = [...wordsIn("typeKeywords"), ...wordsIn("controlKeywords"), ...wordsIn("declarationKeywords")];
const STATEMENT = new RegExp(`^(${STATEMENT_WORDS.join("|")})([\\s:?<]|$)`);

/** CLI가 보여 주는 마지막 식의 값. 맨 바깥의 `리턴`도 값을 남기지만 식이 아니라서 뺀다. */
export function lastValue(code: string, value: string | null): string | null {
  if (value === null || value === NO_VALUE) return null;
  const lastStatement = code.split("\n").findLast((line) => /^\S/.test(line) && !line.startsWith("//"));
  return lastStatement && STATEMENT.test(lastStatement) ? null : value;
}
