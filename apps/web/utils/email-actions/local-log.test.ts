import { setEmailActionRecorder } from "@inboxzero/tinybird";
import { describe, expect, it, vi } from "vitest";
import prisma from "@/utils/__mocks__/prisma";
import {
  startLocalEmailActionLog,
  toChartRow,
} from "@/utils/email-actions/local-log";

vi.mock("@/utils/prisma");
vi.mock("@inboxzero/tinybird", () => ({ setEmailActionRecorder: vi.fn() }));

describe("local email action log", () => {
  it("skips a thread already counted for the same action (report 19.12.)", async () => {
    startLocalEmailActionLog();
    const recorder = vi.mocked(setEmailActionRecorder).mock.calls[0][0];
    prisma.emailActionLog.findFirst.mockResolvedValueOnce({ id: "x" } as never);
    prisma.emailActionLog.create.mockClear();
    await recorder({
      ownerEmail: "me@example.com",
      threadId: "t1",
      action: "delete",
      actionSource: "user",
      timestamp: Date.UTC(2026, 11, 19),
    });
    expect(prisma.emailActionLog.create).not.toHaveBeenCalled();
  });

  it("records the actions publishEmailAction hands over", async () => {
    startLocalEmailActionLog();
    const recorder = vi.mocked(setEmailActionRecorder).mock.calls[0][0];
    await recorder({
      ownerEmail: "Me@Example.com",
      threadId: "t1",
      action: "archive",
      actionSource: "user",
      timestamp: Date.UTC(2026, 11, 18),
    });
    expect(prisma.emailActionLog.create).toHaveBeenCalledWith({
      data: {
        ownerEmail: "me@example.com",
        threadId: "t1",
        action: "archive",
        actionSource: "user",
        createdAt: new Date(Date.UTC(2026, 11, 18)),
      },
    });
  });

  it("turns database counts into chart rows", () => {
    expect(
      toChartRow({ date: "2026-12-18", archived: BigInt(3), deleted: 0 }),
    ).toEqual({ date: "2026-12-18", Archived: 3, Deleted: 0 });
  });
});
