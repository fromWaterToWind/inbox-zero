// Fork: "Info" senders keep their newest mails, so trashing a sender can be
// limited to mails older than a number of days.
export type TrashFromSendersOptions = { olderThanDays?: number };

const DAY_MS = 24 * 60 * 60 * 1000;

export function getGmailSenderTrashQuery(
  sender: string,
  options?: TrashFromSendersOptions,
): string {
  const days = options?.olderThanDays;
  return days ? `from:${sender} older_than:${days}d` : `from:${sender}`;
}

export function getTrashCutoffDate(
  options: TrashFromSendersOptions | undefined,
  now: Date,
): Date | undefined {
  const days = options?.olderThanDays;
  return days ? new Date(now.getTime() - days * DAY_MS) : undefined;
}
