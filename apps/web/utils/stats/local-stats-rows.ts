// Fork: turns headers from the desktop app's local mail store into
// EmailMessage rows, so Analytics needs no second fetch from the provider.
import { z } from "zod";
import {
  extractDomainFromEmail,
  extractEmailAddress,
  extractNameFromEmail,
} from "@/utils/email";

export const MAX_LOCAL_STATS_ROWS = 1000;

export const localStatsRowSchema = z.object({
  messageId: z.string().min(1).max(512),
  conversationId: z.string().min(1).max(512),
  from: z.string().max(2048),
  to: z.array(z.string().max(2048)).max(500),
  receivedAtMs: z.number().int().nonnegative(),
  read: z.boolean(),
  sent: z.boolean(),
  draft: z.boolean(),
  inbox: z.boolean(),
});

export const localStatsBodySchema = z.object({
  rows: z.array(localStatsRowSchema).max(MAX_LOCAL_STATS_ROWS),
});

export type LocalStatsRow = z.infer<typeof localStatsRowSchema>;

export function toEmailMessageRow(row: LocalStatsRow, emailAccountId: string) {
  const firstRecipient = row.to[0];
  return {
    threadId: row.conversationId,
    messageId: row.messageId,
    from: extractEmailAddress(row.from),
    fromName: extractNameFromEmail(row.from),
    fromDomain: extractDomainFromEmail(row.from),
    to: firstRecipient ? extractEmailAddress(firstRecipient) : "Missing",
    date: new Date(row.receivedAtMs),
    // The local store keeps no List-Unsubscribe header; saving keeps a link
    // that an earlier provider fetch found.
    unsubscribeLink: null,
    read: row.read,
    sent: row.sent,
    draft: row.draft,
    inbox: row.inbox,
    emailAccountId,
  };
}
