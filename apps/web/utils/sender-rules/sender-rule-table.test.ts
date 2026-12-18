import { describe, expect, it } from "vitest";
import {
  findSenderRuleForState,
  groupSendersByNewState,
  NO_SENDER_RULE,
  readSenderRuleStates,
  SENDER_RULES,
} from "@/utils/sender-rules/sender-rule-table";

describe("findSenderRuleForState", () => {
  it("has no rule when both switches are off", () => {
    expect(findSenderRuleForState(NO_SENDER_RULE)).toBeUndefined();
  });

  it("has exactly one rule for every other combination", () => {
    for (const digest of [true, false]) {
      for (const deleteAfter14Days of [true, false]) {
        if (!digest && !deleteAfter14Days) continue;
        const rule = findSenderRuleForState({ digest, deleteAfter14Days });
        expect(rule?.state).toEqual({ digest, deleteAfter14Days });
      }
    }
    expect(new Set(SENDER_RULES.map((rule) => rule.name)).size).toBe(3);
  });

  it("keeps the old Info rule name, so existing senders stay in it", () => {
    expect(
      findSenderRuleForState({ digest: false, deleteAfter14Days: true })?.name,
    ).toBe("Info – 14 Tage");
  });
});

describe("readSenderRuleStates", () => {
  it("reads each sender's switches from the rule it sits in", () => {
    expect(
      readSenderRuleStates([
        { name: "Info – 14 Tage", from: "a@x.de | B@y.de" },
        { name: "Zusammenfassung", from: "c@z.de" },
        { name: "Newsletter", from: "d@w.de" },
        { name: "Zusammenfassung – 14 Tage", from: null },
      ]),
    ).toEqual({
      "a@x.de": { digest: false, deleteAfter14Days: true },
      "b@y.de": { digest: false, deleteAfter14Days: true },
      "c@z.de": { digest: true, deleteAfter14Days: false },
    });
  });
});

describe("groupSendersByNewState", () => {
  it("changes one switch and keeps the other", () => {
    const groups = groupSendersByNewState(
      ["A@x.de", "b@y.de"],
      { "a@x.de": { digest: true, deleteAfter14Days: false } },
      { deleteAfter14Days: true },
    );
    expect(groups).toEqual([
      { state: { digest: true, deleteAfter14Days: true }, senders: ["A@x.de"] },
      {
        state: { digest: false, deleteAfter14Days: true },
        senders: ["b@y.de"],
      },
    ]);
  });
});
