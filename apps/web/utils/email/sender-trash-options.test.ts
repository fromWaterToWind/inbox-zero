import { describe, expect, it, vi } from "vitest";
import {
  afterThreadTrashed,
  getGmailSenderTrashQuery,
  getTrashCutoffDate,
  shouldStopSender,
} from "@/utils/email/sender-trash-options";

describe("getGmailSenderTrashQuery", () => {
  it("matches every mail from the sender without an age", () => {
    expect(getGmailSenderTrashQuery("news@shop.de")).toBe("from:news@shop.de");
  });

  it("limits to mails older than the given days", () => {
    expect(
      getGmailSenderTrashQuery("news@shop.de", { olderThanDays: 14 }),
    ).toBe("from:news@shop.de older_than:14d");
  });
});

describe("getTrashCutoffDate", () => {
  const now = new Date("2026-12-17T12:00:00Z");

  it("has no cutoff without an age", () => {
    expect(getTrashCutoffDate(undefined, now)).toBeUndefined();
  });

  it("lies the given days before now", () => {
    expect(getTrashCutoffDate({ olderThanDays: 14 }, now)?.toISOString()).toBe(
      "2026-12-03T12:00:00.000Z",
    );
  });
});

describe("afterThreadTrashed", () => {
  it("reports the thread and waits the pause before the next one", async () => {
    vi.useFakeTimers();
    const onThreadTrashed = vi.fn().mockResolvedValue(undefined);
    let done = false;

    const pending = afterThreadTrashed({
      onThreadTrashed,
      pauseBetweenThreadsMs: 500,
    }).then(() => {
      done = true;
    });

    await vi.advanceTimersByTimeAsync(499);
    expect(onThreadTrashed).toHaveBeenCalledTimes(1);
    expect(done).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    await pending;
    expect(done).toBe(true);
    vi.useRealTimers();
  });

  it("does nothing without options", async () => {
    await expect(afterThreadTrashed()).resolves.toBeUndefined();
  });
});

describe("protected labels in the trash query", () => {
  it("leaves out mails with a protected label", () => {
    expect(
      getGmailSenderTrashQuery("no_reply@email.apple.com", {
        olderThanDays: 14,
        protectedLabelNames: ["Receipt"],
      }),
    ).toBe('from:no_reply@email.apple.com older_than:14d -label:"Receipt"');
  });
});

// Report 19.12.: Apple kept being deleted after the switch was turned off.
describe("shouldStopSender", () => {
  it("stops once the switch is off", async () => {
    const options = { shouldContinueSender: async () => false };
    expect(await shouldStopSender(options, "a@b.de")).toBe(true);
  });

  it("goes on without a check", async () => {
    expect(await shouldStopSender(undefined, "a@b.de")).toBe(false);
  });
});
