import { describe, expect, it, vi } from "vitest";
import { buildBulkRunCountQuery } from "./count-bulk-run-threads";

vi.mock("@/utils/prisma");

const after = new Date("2026-12-01T00:00:00Z");

describe("buildBulkRunCountQuery", () => {
  it("counts only unread, unprocessed inbox threads by default", () => {
    const query = buildBulkRunCountQuery("acc", {
      after,
      includeRead: false,
      rerun: false,
    });
    expect(query.sql).toContain("m.inbox = true");
    expect(query.sql).toContain("m.read = false");
    expect(query.sql).toContain('NOT EXISTS (SELECT 1 FROM "ExecutedRule"');
    expect(query.sql).not.toContain("m.date <");
    expect(query.values).toEqual(["acc", after]);
  });

  it("drops the read and processed filters and adds the end date", () => {
    const before = new Date("2026-12-10T00:00:00Z");
    const query = buildBulkRunCountQuery("acc", {
      after,
      before,
      includeRead: true,
      rerun: true,
    });
    expect(query.sql).not.toContain("m.read = false");
    expect(query.sql).not.toContain("ExecutedRule");
    expect(query.values).toEqual(["acc", after, before]);
  });
});
