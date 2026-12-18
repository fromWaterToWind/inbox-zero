// Fork: the From list ("a@x.de | b@y.de") of the sender-list rules.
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

export function removeSendersFromFromPattern(
  existing: string | null | undefined,
  senders: string[],
): string {
  const removed = new Set(senders.map((s) => s.trim().toLowerCase()));
  const patterns = existing ? splitEmailPatterns(existing) : [];
  return patterns
    .filter((pattern) => !removed.has(pattern.toLowerCase()))
    .join(" | ");
}
