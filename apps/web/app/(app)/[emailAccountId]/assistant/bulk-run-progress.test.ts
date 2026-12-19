import { describe, expect, it } from "vitest";
import { getBulkRunProgress } from "./bulk-run-progress";

const startedAt = new Date("2026-12-19T12:00:00Z");

describe("getBulkRunProgress", () => {
  it("uses the counted total and estimates the time left", () => {
    const progress = getBulkRunProgress({
      completed: 10,
      queued: 25,
      estimatedTotal: 200,
      startedAt,
      now: new Date("2026-12-19T12:05:00Z"),
    });
    expect(progress).toEqual({
      completed: 10,
      total: 200,
      percent: 5,
      minutesLeft: 95,
    });
  });

  it("never shows a total below the emails already fetched", () => {
    const progress = getBulkRunProgress({
      completed: 0,
      queued: 50,
      estimatedTotal: 30,
      startedAt,
      now: startedAt,
    });
    expect(progress.total).toBe(50);
  });

  it("falls back to the fetched emails when the count failed", () => {
    const progress = getBulkRunProgress({
      completed: 5,
      queued: 25,
      estimatedTotal: null,
      startedAt,
      now: new Date("2026-12-19T12:01:00Z"),
    });
    expect(progress.total).toBe(25);
    expect(progress.percent).toBe(20);
  });

  it("shows no time left before a few emails are done", () => {
    const progress = getBulkRunProgress({
      completed: 2,
      queued: 25,
      estimatedTotal: 200,
      startedAt,
      now: new Date("2026-12-19T12:01:00Z"),
    });
    expect(progress.minutesLeft).toBeNull();
  });
});
