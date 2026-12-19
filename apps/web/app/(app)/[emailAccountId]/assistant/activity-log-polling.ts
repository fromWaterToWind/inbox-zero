// Fork: which messages the bulk-run activity log still has to ask about.
// Upstream asked only for the last 20 queued threads, so with pages of 25 the
// first 5 of each page (the ones being processed, shown at the top) never got
// their rule name.

export function getPendingMessageIds(
  entries: { messageId: string; status: "processing" | "completed" }[],
): string[] {
  return entries
    .filter((entry) => entry.status !== "completed")
    .map((entry) => entry.messageId);
}
