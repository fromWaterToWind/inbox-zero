import { describe, expect, it } from "vitest";
import { hasNewHistory, isPollDue } from "./poll-due";

const now = new Date("2026-12-16T12:00:00Z");

describe("isPollDue", () => {
  it("never polls when polling is off", () => {
    expect(
      isPollDue({ mailPollIntervalMinutes: null, mailLastPolledAt: null }, now),
    ).toBe(false);
  });

  it("polls right away when it never ran", () => {
    expect(
      isPollDue({ mailPollIntervalMinutes: 2, mailLastPolledAt: null }, now),
    ).toBe(true);
  });

  it("waits for the interval since the last poll", () => {
    const oneMinuteAgo = new Date(now.getTime() - 60_000);
    const twoMinutesAgo = new Date(now.getTime() - 120_000);
    expect(
      isPollDue(
        { mailPollIntervalMinutes: 2, mailLastPolledAt: oneMinuteAgo },
        now,
      ),
    ).toBe(false);
    expect(
      isPollDue(
        { mailPollIntervalMinutes: 2, mailLastPolledAt: twoMinutesAgo },
        now,
      ),
    ).toBe(true);
  });
});

describe("hasNewHistory", () => {
  it("processes when nothing was synced yet", () => {
    expect(hasNewHistory(null, "100")).toBe(true);
  });

  it("compares history ids as numbers, not strings", () => {
    expect(hasNewHistory("99", "100")).toBe(true);
    expect(hasNewHistory("100", "100")).toBe(false);
    expect(hasNewHistory("101", "100")).toBe(false);
  });
});
