import type {
  StatsMessagePage,
  StatsMessagesQuery,
} from "@inboxzero/mail-core/stats-export";
import type { SqlTransaction } from "./driver";

// Fork: pages through stored message headers in messageId order, so a reader
// can resume with the last id it saw.
export async function readStatsMessages(
  tx: SqlTransaction,
  query: StatsMessagesQuery,
): Promise<StatsMessagePage> {
  const rows = await tx.query(
    `SELECT message_id, conversation_id, from_address, to_json, received_at_ms,
            read, in_sent, in_draft, in_inbox
       FROM messages
      WHERE account_id = ? AND deleted = 0 AND in_trash = 0 AND in_spam = 0
        AND message_id > ?
      ORDER BY message_id
      LIMIT ?`,
    [query.accountId, query.after ?? "", query.limit],
  );
  const page = rows.map((row) => ({
    messageId: String(row.message_id),
    conversationId: String(row.conversation_id),
    from: String(row.from_address),
    to: parseAddresses(row.to_json),
    receivedAtMs: Number(row.received_at_ms),
    read: Number(row.read) === 1,
    sent: Number(row.in_sent) === 1,
    draft: Number(row.in_draft) === 1,
    inbox: Number(row.in_inbox) === 1,
  }));
  const last = page.at(-1);
  return {
    rows: page,
    nextCursor: page.length === query.limit && last ? last.messageId : null,
  };
}

function parseAddresses(value: unknown): string[] {
  const parsed: unknown = JSON.parse(String(value ?? "[]"));
  return Array.isArray(parsed) ? parsed.map(String) : [];
}
