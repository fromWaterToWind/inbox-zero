import { describe, expect, it } from "vitest";
import { canonicalToTimeString, timeStringToCanonical } from "./digest-times";

describe("digest times", () => {
  it("turns a form time into a canonical date and back", () => {
    expect(canonicalToTimeString(timeStringToCanonical("18:05"))).toBe("18:05");
  });

  it("reads canonical dates sent as JSON strings", () => {
    const json = timeStringToCanonical("07:30").toISOString();
    expect(canonicalToTimeString(json)).toBe("07:30");
  });
});
