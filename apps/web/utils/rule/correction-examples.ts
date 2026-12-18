// Fork: the model learns from the user's corrections across senders, not only
// from the same sender. A small local model needs examples like "this order
// shipping update is a Notification" to tell rules apart (report 19.12.:
// Cyberport shipping update landed in Marketing). Only labels the user added
// count; the model's own decisions never become examples.
import type { ClassificationFeedbackItem } from "@/utils/rule/classification-feedback";

export const MAX_CORRECTION_EXAMPLES = 8;
const MAX_EXAMPLES_PER_SENDER = 2;

export type CorrectionRow = {
  messageId: string;
  sender: string;
  ruleName: string;
};

/** Newest first; a few senders must not crowd out all other examples. */
export function pickCorrectionExamples(
  rows: CorrectionRow[],
  currentSender: string,
): CorrectionRow[] {
  const perSender = new Map<string, number>();
  const seenMessages = new Set<string>();
  const picked: CorrectionRow[] = [];
  const current = currentSender.toLowerCase();
  for (const row of rows) {
    const sender = row.sender.toLowerCase();
    if (sender === current || seenMessages.has(row.messageId)) continue;
    const count = perSender.get(sender) ?? 0;
    if (count >= MAX_EXAMPLES_PER_SENDER) continue;
    perSender.set(sender, count + 1);
    seenMessages.add(row.messageId);
    picked.push(row);
    if (picked.length >= MAX_CORRECTION_EXAMPLES) break;
  }
  return picked;
}

export function formatCorrectionExamples(
  examples: ClassificationFeedbackItem[],
): string {
  const lines = examples
    .filter((example) => example.subject)
    .map((example) => `- "${example.subject}" → ${example.ruleName}`);
  if (!lines.length) return "";
  return `<correction_examples>
The user corrected these emails from other senders to these rules. Use them to understand what each rule means:
${lines.join("\n")}
</correction_examples>`;
}
