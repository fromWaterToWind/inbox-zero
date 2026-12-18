// Fork: archive and delete in the mail view go through the mail operations,
// not through publishEmailAction, so they are counted here (see local-log.ts).
import type { PreparedOperation } from "@inboxzero/mail-core/operations";
import type { ExecutionResult } from "@inboxzero/mail-core/ports/operation-executor";
import { publishArchive, publishDelete } from "@inboxzero/tinybird";
import prisma from "@/utils/prisma";

type CountedAction = { action: "archive" | "delete"; messageIds: string[] };

/** The messages a confirmed archive or trash operation actually changed. */
export function getCountedAction(
  operation: PreparedOperation,
  result: ExecutionResult,
): CountedAction | null {
  if (operation.intent.kind !== "metadata" || result.status !== "confirmed")
    return null;
  const kind = operation.intent.change.kind;
  if (kind !== "archive" && kind !== "trash") return null;
  const messageIds = result.targets
    .filter((target) => target.outcome === "applied")
    .map((target) => target.key.messageId);
  if (!messageIds.length) return null;
  return { action: kind === "archive" ? "archive" : "delete", messageIds };
}

/** Counts one action per conversation, like the rule and sender-list actions. */
export async function recordMailViewAction({
  operation,
  result,
  emailAccountId,
  ownerEmail,
}: {
  operation: PreparedOperation;
  result: ExecutionResult;
  emailAccountId: string;
  ownerEmail: string;
}) {
  const counted = getCountedAction(operation, result);
  if (!counted) return;

  const known = await prisma.emailMessage.findMany({
    where: { emailAccountId, messageId: { in: counted.messageIds } },
    select: { messageId: true, threadId: true },
  });
  const threadByMessage = new Map(known.map((m) => [m.messageId, m.threadId]));
  const threadIds = new Set(
    counted.messageIds.map((id) => threadByMessage.get(id) ?? id),
  );

  const publish = counted.action === "archive" ? publishArchive : publishDelete;
  for (const threadId of threadIds) {
    await publish({
      ownerEmail,
      threadId,
      actionSource: "user",
      timestamp: Date.now(),
    });
  }
}
