import { describe, expect, it, vi } from "vitest";
import prisma from "@/utils/__mocks__/prisma";
import { cancelScheduledDeletes } from "@/utils/sender-rules/cancel-scheduled-deletes";

vi.mock("@/utils/prisma");

describe("cancelScheduledDeletes", () => {
  it("cancels the pending deletes of the senders' mails", async () => {
    prisma.emailMessage.findMany.mockResolvedValueOnce([
      { messageId: "m1" },
    ] as never);
    await cancelScheduledDeletes("acc", ["no_reply@email.apple.com"]);
    expect(prisma.scheduledAction.updateMany).toHaveBeenCalledWith({
      where: {
        emailAccountId: "acc",
        actionType: "DELETE",
        status: "PENDING",
        messageId: { in: ["m1"] },
      },
      data: { status: "CANCELLED" },
    });
  });

  it("does nothing without senders", async () => {
    prisma.emailMessage.findMany.mockClear();
    await cancelScheduledDeletes("acc", []);
    expect(prisma.emailMessage.findMany).not.toHaveBeenCalled();
  });
});
