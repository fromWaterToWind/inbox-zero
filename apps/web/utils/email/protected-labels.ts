// Fork: mails with a protected label (e.g. receipts) are never trashed
// automatically: not by delete rules and not by deleting a sender's mails.
// The labels are set per account (EmailAccount.protectedLabelNames).
import type { EmailLabel, EmailProvider } from "@/utils/email/types";
import prisma from "@/utils/prisma";

export async function getProtectedLabelNames(
  emailAccountId: string,
): Promise<string[]> {
  const account = await prisma.emailAccount.findUnique({
    where: { id: emailAccountId },
    select: { protectedLabelNames: true },
  });
  return account?.protectedLabelNames ?? [];
}

/** Gmail search terms that leave out mails with a protected label. */
export function excludeProtectedLabelsQuery(names: string[] | undefined) {
  return (names ?? [])
    .filter((name) => name.trim())
    .map((name) => `-label:"${name.trim().replaceAll('"', "")}"`)
    .join(" ");
}

export function findProtectedLabelIds(
  labels: Pick<EmailLabel, "id" | "name">[],
  names: string[],
): Set<string> {
  const wanted = new Set(names.map((name) => name.trim().toLowerCase()));
  return new Set(
    labels
      .filter((label) => wanted.has(label.name.toLowerCase()))
      .map((label) => label.id),
  );
}

export async function threadHasProtectedLabel({
  client,
  threadId,
  names,
}: {
  client: EmailProvider;
  threadId: string;
  names: string[];
}): Promise<boolean> {
  if (!names.length) return false;
  const protectedIds = findProtectedLabelIds(await client.getLabels(), names);
  if (!protectedIds.size) return false;
  const messages = await client.getThreadMessages(threadId);
  return messages.some((message) =>
    message.labelIds?.some((id) => protectedIds.has(id)),
  );
}
