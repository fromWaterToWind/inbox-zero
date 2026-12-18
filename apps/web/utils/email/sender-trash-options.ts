import { excludeProtectedLabelsQuery } from "@/utils/email/protected-labels";
import { sleep } from "@/utils/sleep";

// Fork: options for trashing all mails of senders.
export type TrashFromSendersOptions = {
  /** "Info" senders keep their newest mails. */
  olderThanDays?: number;
  /**
   * Gmail trashes thread by thread. Without a pause it uses up the per-minute
   * quota and every other request of the app waits. Outlook moves in batches.
   */
  pauseBetweenThreadsMs?: number;
  /** Progress, so the app can show how far the trashing got (Gmail only). */
  onThreadsListed?: (count: number) => Promise<void>;
  onThreadTrashed?: () => Promise<void>;
  /** Mails with these labels stay (see protected-labels.ts). Gmail only. */
  protectedLabelNames?: string[];
  /**
   * Asked before each thread: turning the switch off again stops a run that
   * is still going (report 19.12.: Apple kept being deleted). Gmail only.
   */
  shouldContinueSender?: (sender: string) => Promise<boolean>;
};

const DAY_MS = 24 * 60 * 60 * 1000;

export function getGmailSenderTrashQuery(
  sender: string,
  options?: TrashFromSendersOptions,
): string {
  const days = options?.olderThanDays;
  return [
    `from:${sender}`,
    days ? `older_than:${days}d` : "",
    excludeProtectedLabelsQuery(options?.protectedLabelNames),
  ]
    .filter(Boolean)
    .join(" ");
}

export function getTrashCutoffDate(
  options: TrashFromSendersOptions | undefined,
  now: Date,
): Date | undefined {
  const days = options?.olderThanDays;
  return days ? new Date(now.getTime() - days * DAY_MS) : undefined;
}

export async function afterThreadTrashed(options?: TrashFromSendersOptions) {
  await options?.onThreadTrashed?.();
  if (options?.pauseBetweenThreadsMs)
    await sleep(options.pauseBetweenThreadsMs);
}

export async function shouldStopSender(
  options: TrashFromSendersOptions | undefined,
  sender: string,
) {
  if (!options?.shouldContinueSender) return false;
  return !(await options.shouldContinueSender(sender));
}
