import { definePlugin } from "@astrojs/starlight/expressive-code";
import { h } from "@astrojs/starlight/expressive-code/hast";
import { buildShareUrl, PLAYGROUND_PATH } from "../../lib/share-link.ts";

/** 단독으로 돌지 않는 조각은 ```hik playground=false 로 뺀다. */
export const openInPlayground = definePlugin({
  name: "Open in playground",
  hooks: {
    postprocessRenderedBlock: ({ codeBlock, renderData }) => {
      if (codeBlock.language !== "hik" || codeBlock.metaOptions.getBoolean("playground") === false) return;
      renderData.blockAst.children.push(
        h(
          "a",
          {
            className: "open-in-playground",
            href: buildShareUrl(codeBlock.code, PLAYGROUND_PATH),
            target: "_blank",
            rel: "noopener",
            "data-pagefind-ignore": true,
          },
          "플레이그라운드에서 열기",
        ),
      );
    },
  },
});
