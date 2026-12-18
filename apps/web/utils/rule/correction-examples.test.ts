import { describe, expect, it } from "vitest";
import {
  formatCorrectionExamples,
  pickCorrectionExamples,
} from "@/utils/rule/correction-examples";

const row = (messageId: string, sender: string, ruleName = "Notification") => ({
  messageId,
  sender,
  ruleName,
});

describe("pickCorrectionExamples", () => {
  it("leaves out the current sender, repeats and crowding senders", () => {
    const picked = pickCorrectionExamples(
      [
        row("1", "Shop@a.de"),
        row("2", "shop@a.de"),
        row("3", "shop@a.de"),
        row("1", "other@b.de"),
        row("4", "me@current.de"),
        row("5", "other@b.de"),
      ],
      "ME@current.de",
    );
    expect(picked.map((p) => p.messageId)).toEqual(["1", "2", "5"]);
  });
});

describe("formatCorrectionExamples", () => {
  it("shows subject and rule, skips mails that are gone", () => {
    const text = formatCorrectionExamples([
      {
        subject: "Ihre Bestellung ist unterwegs",
        ruleName: "Notification",
        eventType: "LABEL_ADDED",
      },
      { subject: null, ruleName: "Receipt", eventType: "LABEL_ADDED" },
    ]);
    expect(text).toContain('- "Ihre Bestellung ist unterwegs" → Notification');
    expect(text).not.toContain("Receipt");
  });

  it("is empty without examples", () => {
    expect(formatCorrectionExamples([])).toBe("");
  });
});
