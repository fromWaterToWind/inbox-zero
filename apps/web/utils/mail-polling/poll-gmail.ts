// Fork: fetch Gmail changes on a timer or on demand instead of waiting for
// Google Pub/Sub, which a self-hosted install without a public URL never gets.
import prisma from "@/utils/prisma";
import type { Logger } from "@/utils/logger";
import { getGmailClientForEmail } from "@/utils/email-account-client";
import { processHistoryForUser } from "@/utils/webhook/google/process-history";
import { notifyMailboxChanged } from "@/utils/mailbox-push";
import { isGoogleProvider } from "@/utils/email/provider-types";
import { hasNewHistory, isPollDue } from "@/utils/mail-polling/poll-due";

/** Asks Gmail for its newest change and processes everything since the last sync. */
export async function pollGmailAccount(
  emailAccountId: string,
  logger: Logger,
): Promise<{ newMail: boolean }> {
  const account = await prisma.emailAccount.findUniqueOrThrow({
    where: { id: emailAccountId },
    select: { email: true, lastSyncedHistoryId: true },
  });
  const gmail = await getGmailClientForEmail({ emailAccountId, logger });
  const { data } = await gmail.users.getProfile({ userId: "me" });
  await prisma.emailAccount.update({
    where: { id: emailAccountId },
    data: { mailLastPolledAt: new Date() },
  });
  if (!data.historyId) return { newMail: false };
  if (!hasNewHistory(account.lastSyncedHistoryId, data.historyId)) {
    return { newMail: false };
  }
  await processHistoryForUser(
    { emailAddress: account.email, historyId: data.historyId },
    {},
    logger,
  );
  // Like Google push: tells open windows to sync, so new mail shows up at once.
  await notifyMailboxChanged({ emailAccountId, logger });
  return { newMail: true };
}

export async function pollDueGmailAccounts(logger: Logger): Promise<void> {
  const accounts = await prisma.emailAccount.findMany({
    where: { mailPollIntervalMinutes: { not: null } },
    select: {
      id: true,
      mailPollIntervalMinutes: true,
      mailLastPolledAt: true,
      account: { select: { provider: true } },
    },
  });
  const now = new Date();
  for (const account of accounts) {
    if (!isGoogleProvider(account.account.provider)) continue;
    if (!isPollDue(account, now)) continue;
    await pollGmailAccount(account.id, logger).catch((error) =>
      logger.error("Mail poll failed", { emailAccountId: account.id, error }),
    );
  }
}
