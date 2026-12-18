import { describe, expect, it } from "vitest";
import {
  addSendersToFromPattern,
  removeSendersFromFromPattern,
} from "@/utils/sender-rules/sender-rule-pattern";

describe("addSendersToFromPattern", () => {
  it("starts a pattern from the first senders", () => {
    expect(addSendersToFromPattern(null, ["a@x.de", "b@y.de"])).toBe(
      "a@x.de | b@y.de",
    );
  });

  it("appends new senders to an existing pattern", () => {
    expect(addSendersToFromPattern("a@x.de", ["b@y.de"])).toBe(
      "a@x.de | b@y.de",
    );
  });

  it("skips senders already listed, ignoring case and blanks", () => {
    expect(
      addSendersToFromPattern("A@x.de | b@y.de", ["a@x.de", " ", "c@z.de"]),
    ).toBe("A@x.de | b@y.de | c@z.de");
  });
});

describe("removeSendersFromFromPattern", () => {
  it("drops the senders, ignoring case", () => {
    expect(
      removeSendersFromFromPattern("a@x.de | B@y.de | c@z.de", ["b@y.de"]),
    ).toBe("a@x.de | c@z.de");
  });

  it("leaves an empty pattern when the last sender goes", () => {
    expect(removeSendersFromFromPattern("a@x.de", ["a@x.de"])).toBe("");
  });
});
