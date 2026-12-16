import { describe, expect, it } from "vitest";
import { toEmailMessageRow } from "./local-stats-rows";

const base = {
  messageId: "m1",
  conversationId: "t1",
  from: "Shop News <news@shop.example>",
  to: ["Pedro <me@example.com>", "other@example.com"],
  receivedAtMs: Date.UTC(2026, 0, 2),
  read: true,
  sent: false,
  draft: false,
  inbox: true,
};

describe("toEmailMessageRow", () => {
  it("maps local headers the same way as a provider fetch", () => {
    expect(toEmailMessageRow(base, "acc")).toEqual({
      threadId: "t1",
      messageId: "m1",
      from: "news@shop.example",
      fromName: "Shop News",
      fromDomain: "shop.example",
      to: "me@example.com",
      date: new Date(Date.UTC(2026, 0, 2)),
      unsubscribeLink: null,
      read: true,
      sent: false,
      draft: false,
      inbox: true,
      emailAccountId: "acc",
    });
  });

  it("marks a mail without recipients like the provider path does", () => {
    expect(toEmailMessageRow({ ...base, to: [] }, "acc").to).toBe("Missing");
  });
});
