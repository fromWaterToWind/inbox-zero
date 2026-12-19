import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  hasActiveBulkRun,
  holdBulkRun,
  stopActiveBulkRun,
} from "./active-bulk-run";

describe("active bulk run", () => {
  beforeEach(() => stopActiveBulkRun());

  it("stops a run started by a dialog that is gone", () => {
    const stop = vi.fn();
    holdBulkRun(stop);
    // A remounted dialog has no handle of its own, only this module.
    expect(hasActiveBulkRun()).toBe(true);
    stopActiveBulkRun();
    expect(stop).toHaveBeenCalledTimes(1);
    expect(hasActiveBulkRun()).toBe(false);
  });

  it("forgets a run once it ends", () => {
    const release = holdBulkRun(vi.fn());
    release();
    expect(hasActiveBulkRun()).toBe(false);
  });

  it("keeps the newer run when an older one ends late", () => {
    const releaseOld = holdBulkRun(vi.fn());
    const stopNew = vi.fn();
    holdBulkRun(stopNew);
    releaseOld();
    stopActiveBulkRun();
    expect(stopNew).toHaveBeenCalledTimes(1);
  });
});
