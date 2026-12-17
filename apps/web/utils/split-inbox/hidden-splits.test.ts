import { describe, expect, it } from "vitest";
import {
  partitionHiddenSplits,
  setSplitHidden,
} from "@/utils/split-inbox/hidden-splits";

const tabs = [{ id: "all" }, { id: "a" }, { id: "b" }];

describe("partitionHiddenSplits", () => {
  it("leaves hidden tabs out of the bar", () => {
    expect(partitionHiddenSplits(tabs, ["all", "b"])).toEqual({
      visible: [{ id: "a" }],
      hidden: [{ id: "all" }, { id: "b" }],
    });
  });

  it("shows every tab when all are hidden", () => {
    expect(partitionHiddenSplits(tabs, ["all", "a", "b"])).toEqual({
      visible: tabs,
      hidden: [],
    });
  });

  it("ignores hidden ids of tabs that no longer exist", () => {
    expect(partitionHiddenSplits(tabs, ["gone"]).visible).toEqual(tabs);
  });
});

describe("setSplitHidden", () => {
  it("adds a tab once", () => {
    expect(setSplitHidden(["a"], "a", true)).toEqual(["a"]);
    expect(setSplitHidden(["a"], "b", true)).toEqual(["a", "b"]);
  });

  it("removes a tab", () => {
    expect(setSplitHidden(["a", "b"], "a", false)).toEqual(["b"]);
  });
});
