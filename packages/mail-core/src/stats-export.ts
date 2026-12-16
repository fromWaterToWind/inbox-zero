import { z } from "zod";
import { accountIdSchema } from "./identities";

// Fork: message headers for Analytics, read from the local mail store so the
// server does not fetch the same mail from the provider a second time.
export const statsMessagesQuerySchema = z.object({
  accountId: accountIdSchema,
  /** messageId of the last row of the previous page; null for the first. */
  after: z.string().max(512).nullable(),
  limit: z.number().int().min(1).max(1000),
});

export type StatsMessagesQuery = z.infer<typeof statsMessagesQuerySchema>;

export type StatsMessageRow = {
  messageId: string;
  conversationId: string;
  from: string;
  to: string[];
  receivedAtMs: number;
  read: boolean;
  sent: boolean;
  draft: boolean;
  inbox: boolean;
};

export type StatsMessagePage = {
  rows: StatsMessageRow[];
  nextCursor: string | null;
};
