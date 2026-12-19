import { describe, expect, it } from "vitest";
import { getPendingMessageIds } from "./activity-log-polling";

describe("getPendingMessageIds", () => {
  it("asks about every unfinished entry of a full page of 25", () => {
    const entries = Array.from({ length: 25 }, (_, i) => ({
      messageId: `m${i}`,
      status: "processing" as const,
    }));
    const ids = getPendingMessageIds(entries);
    expect(ids).toHaveLength(25);
    expect(ids).toContain("m0");
  });

  it("stops asking about entries that already have a rule", () => {
    const ids = getPendingMessageIds([
      { messageId: "done", status: "completed" },
      { messageId: "open", status: "processing" },
    ]);
    expect(ids).toEqual(["open"]);
  });
});
