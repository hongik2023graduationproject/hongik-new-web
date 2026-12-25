import { describe, expect, it } from "vitest";
import { OPENS_BLOCK } from "./opens-block";

describe("OPENS_BLOCK", () => {
  it("finds a colon that ends the line, with or without a comment after it", () => {
    for (const line of ["만약 참 라면:", "시도: // 처음", '    경우 "//":', "경우 6 / 2: ", "/* 예 */ 기본:"]) {
      expect(OPENS_BLOCK.test(line), line).toBe(true);
    }
  });

  it("ignores colons inside comments and strings", () => {
    for (const line of ["// 합 구하기:", "정수 x = 1 // 예:", '문자 주소 = "https://a.b"', '출력("값: ") // 끝', '문자 글 = "제목:', "/* 준비:"]) {
      expect(OPENS_BLOCK.test(line), line).toBe(false);
    }
  });
});
