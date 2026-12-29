import { ExpressiveCode } from "@astrojs/starlight/expressive-code";
import { selectAll } from "@astrojs/starlight/expressive-code/hast";
import { describe, expect, it } from "vitest";
import { decodeSharedCode, PLAYGROUND_PATH } from "~/lib/share-link";
import { openInPlayground } from "./open-in-playground";

const renderer = new ExpressiveCode({ plugins: [openInPlayground] });

async function linksOf(code: string, language = "hik", meta = "") {
  const { renderedGroupAst } = await renderer.render({ code, language, meta });
  return selectAll(".open-in-playground", renderedGroupAst);
}

describe("openInPlayground", () => {
  it("links a hik block to the playground with its code", async () => {
    const code = '문자 이름 = "홍길동"\n\n만약 이름 == "홍길동" 라면:\n    이름을 출력    // 홍길동';
    const links = await linksOf(code);
    expect(links).toHaveLength(1);
    const [path, encoded] = String(links[0]!.properties.href).split("#code=");
    expect(path).toBe(PLAYGROUND_PATH);
    expect(decodeSharedCode(encoded!)).toBe(code);
  });

  it("leaves out a block marked playground=false", async () => {
    expect(await linksOf('가져오기 "수학.hik"', "hik", "playground=false")).toEqual([]);
  });

  it("leaves out other languages", async () => {
    expect(await linksOf("HongIk hello.hik", "bash")).toEqual([]);
  });
});
