// Fork: the From list of the "Info – 14 Tage" rule.
import { splitEmailPatterns } from "@/utils/rule/email-from-pattern";

export function addSendersToFromPattern(
  existing: string | null | undefined,
  senders: string[],
): string {
  const patterns = existing ? splitEmailPatterns(existing) : [];
  const known = new Set(patterns.map((pattern) => pattern.toLowerCase()));

  for (const sender of senders.map((s) => s.trim())) {
    if (!sender || known.has(sender.toLowerCase())) continue;
    patterns.push(sender);
    known.add(sender.toLowerCase());
  }

  return patterns.join(" | ");
}
