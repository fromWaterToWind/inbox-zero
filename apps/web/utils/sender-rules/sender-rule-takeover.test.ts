import { describe, expect, it } from "vitest";
import {
  findRuleTakeovers,
  type RuleScope,
} from "@/utils/sender-rules/sender-rule-takeover";

const rule = (overrides: Partial<RuleScope>): RuleScope => ({
  id: "r1",
  name: "German Tax & Finance Newsletters",
  from: "newsletter@smartsteuer.de|newsletter@finanztip.de|newsletter@thedlf.de",
  instructions: null,
  to: null,
  subject: null,
  body: null,
  groupId: null,
  ...overrides,
});

describe("findRuleTakeovers", () => {
  it("takes the switched sender out of another sender-only rule", () => {
    expect(findRuleTakeovers([rule({})], ["Newsletter@finanztip.de"])).toEqual([
      {
        id: "r1",
        name: "German Tax & Finance Newsletters",
        from: "newsletter@smartsteuer.de | newsletter@thedlf.de",
      },
    ]);
  });

  it("leaves rules alone that do not list the sender", () => {
    expect(findRuleTakeovers([rule({})], ["info@katapult-magazin.de"])).toEqual(
      [],
    );
  });

  it("leaves rules alone that also use AI instructions", () => {
    expect(
      findRuleTakeovers(
        [rule({ instructions: "Tax newsletters" })],
        ["newsletter@finanztip.de"],
      ),
    ).toEqual([]);
  });

  it("empties the From when the sender was the only one", () => {
    expect(
      findRuleTakeovers(
        [rule({ from: "newsletter@finanztip.de" })],
        ["newsletter@finanztip.de"],
      )[0]?.from,
    ).toBe("");
  });
});
