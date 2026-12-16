import { afterEach, describe, expect, it } from "vitest";
import type { MailStore } from "@inboxzero/mail-core/ports/mail-store";
import type { ProviderChange } from "@inboxzero/mail-core/sync";
import { createNodeSqliteDriver } from "./node-sqlite";
import { createSqliteMailStore } from "./store";

const stores: MailStore[] = [];

afterEach(async () => {
  await Promise.all(stores.splice(0).map((store) => store.close()));
});

describe("readStatsMessages", () => {
  it("returns stored headers page by page in messageId order", async () => {
    const store = await setup();
    await write(store, [
      message("m3", ["inbox"]),
      message("m1", ["sent"]),
      message("m2", []),
    ]);

    const first = await store.readStatsMessages({
      accountId: "a",
      after: null,
      limit: 2,
    });
    expect(first.rows.map((row) => row.messageId)).toEqual(["m1", "m2"]);
    expect(first.nextCursor).toBe("m2");
    expect(first.rows[0]).toMatchObject({
      conversationId: "c-m1",
      from: "Shop <shop@example.com>",
      to: ["me@example.com"],
      receivedAtMs: 1_800_000_000_000,
      sent: true,
      inbox: false,
    });

    const second = await store.readStatsMessages({
      accountId: "a",
      after: first.nextCursor,
      limit: 2,
    });
    expect(second.rows.map((row) => row.messageId)).toEqual(["m3"]);
    expect(second.rows[0]?.inbox).toBe(true);
    expect(second.nextCursor).toBeNull();
  });

  it("leaves out trash and spam", async () => {
    const store = await setup();
    await write(store, [message("t", ["trash"]), message("s", ["spam"])]);
    const page = await store.readStatsMessages({
      accountId: "a",
      after: null,
      limit: 10,
    });
    expect(page.rows).toEqual([]);
  });
});

async function setup() {
  const store = await createSqliteMailStore(createNodeSqliteDriver());
  stores.push(store);
  await store.ensureAccount({
    accountId: "a",
    provider: "google",
    generation: "g",
  });
  return store;
}

async function write(store: MailStore, changes: ProviderChange[]) {
  expect(
    await store.applyHydration({
      session: { accountId: "a", generation: "g" },
      requestId: "test",
      changes,
      bodies: [],
    }),
  ).toMatchObject({ status: "committed" });
}

function message(
  id: string,
  roles: ("sent" | "inbox" | "trash" | "spam")[],
): ProviderChange {
  return {
    kind: "message_patch",
    key: { accountId: "a", messageId: id },
    reference: {
      provider: "google",
      messageId: id,
      conversationId: `c-${id}`,
      version: "1",
    },
    fields: {
      from: "Shop <shop@example.com>",
      to: ["me@example.com"],
      cc: [],
      receivedAtMs: 1_800_000_000_000,
      roles,
      subject: "",
      preview: "",
      read: true,
      starred: false,
      folderId: null,
      labelIds: [],
      categoryIds: [],
      hasAttachments: false,
    },
  };
}
