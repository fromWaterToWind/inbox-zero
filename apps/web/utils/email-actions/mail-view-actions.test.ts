import { describe, expect, it, vi } from "vitest";
import type { PreparedOperation } from "@inboxzero/mail-core/operations";
import type { ExecutionResult } from "@inboxzero/mail-core/ports/operation-executor";
import { getCountedAction } from "@/utils/email-actions/mail-view-actions";

vi.mock("@/utils/prisma");
vi.mock("@inboxzero/tinybird", () => ({
  publishArchive: vi.fn(),
  publishDelete: vi.fn(),
}));

const operation = (kind: string) =>
  ({
    intent: {
      kind: "metadata",
      targets: [],
      change: { kind },
    },
  }) as unknown as PreparedOperation;

const confirmed = (outcomes: Record<string, string>): ExecutionResult => ({
  status: "confirmed",
  receiptId: null,
  observations: [],
  targets: Object.entries(outcomes).map(([messageId, outcome]) => ({
    key: { accountId: "a", messageId },
    outcome: outcome as "applied",
    code: null,
  })),
});

describe("getCountedAction", () => {
  it("counts the messages a trash actually moved", () => {
    expect(
      getCountedAction(
        operation("trash"),
        confirmed({ m1: "applied", m2: "rejected" }),
      ),
    ).toEqual({ action: "delete", messageIds: ["m1"] });
  });

  it("counts archives", () => {
    expect(
      getCountedAction(operation("archive"), confirmed({ m1: "applied" }))
        ?.action,
    ).toBe("archive");
  });

  it("ignores other changes and unconfirmed results", () => {
    expect(
      getCountedAction(operation("set_read"), confirmed({ m1: "applied" })),
    ).toBeNull();
    expect(
      getCountedAction(operation("trash"), {
        status: "uncertain",
        receiptId: null,
      }),
    ).toBeNull();
  });
});
