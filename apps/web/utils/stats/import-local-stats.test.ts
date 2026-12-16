import { describe, expect, it } from "vitest";
import type { StatsMessageRow } from "@inboxzero/mail-core/stats-export";
import { importLocalStats } from "./import-local-stats";

function row(messageId: string): StatsMessageRow {
  return {
    messageId,
    conversationId: messageId,
    from: "a@example.com",
    to: [],
    receivedAtMs: 0,
    read: true,
    sent: false,
    draft: false,
    inbox: true,
  };
}

describe("importLocalStats", () => {
  it("follows the cursor until the store has no more pages", async () => {
    const pages = [
      { rows: [row("m1"), row("m2")], nextCursor: "m2" },
      { rows: [row("m3")], nextCursor: null },
    ];
    const cursors: (string | null)[] = [];
    const saved: string[][] = [];

    const imported = await importLocalStats({
      accountId: "acc",
      readPage: async (query) => {
        cursors.push(query.after);
        return pages[cursors.length - 1] ?? { rows: [], nextCursor: null };
      },
      savePage: async (rows) => {
        saved.push(rows.map((r) => r.messageId));
      },
    });

    expect(imported).toBe(3);
    expect(cursors).toEqual([null, "m2"]);
    expect(saved).toEqual([["m1", "m2"], ["m3"]]);
  });

  it("sends nothing for an empty store", async () => {
    let saves = 0;
    const imported = await importLocalStats({
      accountId: "acc",
      readPage: async () => ({ rows: [], nextCursor: null }),
      savePage: async () => {
        saves++;
      },
    });
    expect(imported).toBe(0);
    expect(saves).toBe(0);
  });
});
