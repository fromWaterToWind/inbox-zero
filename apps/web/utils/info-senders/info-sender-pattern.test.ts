import { describe, expect, it } from "vitest";
import { addSendersToFromPattern } from "@/utils/info-senders/info-sender-pattern";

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
