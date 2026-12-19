import { describe, expect, it, vi } from "vitest";
import prisma from "@/utils/__mocks__/prisma";
import { isStatusRuleWithoutLabel } from "@/utils/reply-tracker/status-rule-label";

vi.mock("@/utils/prisma");

describe("isStatusRuleWithoutLabel", () => {
  it("is true for a status rule without a label action", async () => {
    prisma.rule.findFirst.mockResolvedValueOnce({ actions: [] } as never);
    expect(await isStatusRuleWithoutLabel("acc", "ACTIONED")).toBe(true);
  });

  it("is false when the rule labels", async () => {
    prisma.rule.findFirst.mockResolvedValueOnce({
      actions: [{ id: "a" }],
    } as never);
    expect(await isStatusRuleWithoutLabel("acc", "ACTIONED")).toBe(false);
  });

  it("is false without a rule, so the default label is still created", async () => {
    prisma.rule.findFirst.mockResolvedValueOnce(null);
    expect(await isStatusRuleWithoutLabel("acc", "TO_REPLY")).toBe(false);
  });
});
