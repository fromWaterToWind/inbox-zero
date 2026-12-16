// Fork: when to poll Gmail and whether it has news. Pure, so it is tested without Gmail.
type PollState = {
  mailPollIntervalMinutes: number | null;
  mailLastPolledAt: Date | null;
};

export function isPollDue(account: PollState, now: Date): boolean {
  if (!account.mailPollIntervalMinutes) return false;
  if (!account.mailLastPolledAt) return true;
  const dueAt =
    account.mailLastPolledAt.getTime() +
    account.mailPollIntervalMinutes * 60_000;
  return now.getTime() >= dueAt;
}

export function hasNewHistory(
  lastSyncedHistoryId: string | null,
  currentHistoryId: string,
): boolean {
  if (!lastSyncedHistoryId) return true;
  return BigInt(currentHistoryId) > BigInt(lastSyncedHistoryId);
}
