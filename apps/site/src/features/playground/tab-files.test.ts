import { describe, expect, it } from "vitest";
import { filesOfOtherTabs } from "./tab-files";

describe("filesOfOtherTabs", () => {
  it("names each file after its tab and leaves out the running tab", () => {
    const tabs = [
      { id: "1", name: "메인", code: "" },
      { id: "2", name: " 수학 ", code: "a" },
      { id: "3", name: "도형.hik", code: "b" },
    ];
    expect(filesOfOtherTabs(tabs, "1")).toEqual([
      { path: "수학.hik", content: "a" },
      { path: "도형.hik", content: "b" },
    ]);
  });
});
