import { describe, expect, it } from "vitest";
import { buildClaudeDraftPrompt } from "@/utils/claude-drafts/prompt";

const message = {
  from: "tester@example.com",
  date: new Date("2026-12-18T09:00:00.000Z"),
  subject: "App crashes",
  content: "The app crashes on start.",
};

describe("buildClaudeDraftPrompt", () => {
  it("puts the user's instructions before the conversation", () => {
    const prompt = buildClaudeDraftPrompt({
      instructions: "Start with Moin,",
      messages: [message],
    });
    expect(prompt.indexOf("Start with Moin,")).toBeLessThan(
      prompt.indexOf("The app crashes on start."),
    );
    expect(prompt).toContain("From: tester@example.com");
    expect(prompt).toContain("Subject: App crashes");
  });

  it("falls back to short and friendly without instructions", () => {
    expect(
      buildClaudeDraftPrompt({ instructions: " ", messages: [message] }),
    ).toContain("Short and friendly");
  });

  it("shortens very long messages", () => {
    const prompt = buildClaudeDraftPrompt({
      instructions: null,
      messages: [{ ...message, content: "x".repeat(5000) }],
    });
    expect(prompt).toContain("x […]");
    expect(prompt.length).toBeLessThan(4500);
  });
});
