// Fork: keeps archive and delete actions in the own database, so the
// analytics card "archived and deleted" works without Tinybird. Every archive
// and delete already passes publishEmailAction in @inboxzero/tinybird; this
// is the recorder it calls.
import {
  setEmailActionRecorder,
  type TinybirdEmailAction,
} from "@inboxzero/tinybird";
import { createScopedLogger } from "@/utils/logger";
import prisma from "@/utils/prisma";

const logger = createScopedLogger("email-action-log");

export type EmailActionsByDay = {
  date: string;
  Archived: number;
  Deleted: number;
};

export function startLocalEmailActionLog() {
  setEmailActionRecorder(recordEmailAction);
}

async function recordEmailAction(event: TinybirdEmailAction) {
  // Archiving must not fail because the statistics could not be written.
  try {
    if (await isAlreadyRecorded(event)) return;
    await prisma.emailActionLog.create({
      data: {
        ownerEmail: event.ownerEmail.toLowerCase(),
        threadId: event.threadId,
        action: event.action,
        actionSource: event.actionSource,
        createdAt: new Date(event.timestamp),
      },
    });
  } catch (error) {
    logger.warn("Could not record email action", { error });
  }
}

const DUPLICATE_WINDOW_MS = 60 * 60 * 1000;

// Deleting a sender's mails reports each thread twice: once per thread and
// once more as a bulk action (report 19.12.: deletes counted double).
async function isAlreadyRecorded(event: TinybirdEmailAction) {
  const existing = await prisma.emailActionLog.findFirst({
    where: {
      ownerEmail: event.ownerEmail.toLowerCase(),
      threadId: event.threadId,
      action: event.action,
      createdAt: { gte: new Date(event.timestamp - DUPLICATE_WINDOW_MS) },
    },
    select: { id: true },
  });
  return Boolean(existing);
}

/** Per day in the web server's time zone, oldest first, like the Tinybird pipe. */
export async function getLocalEmailActionsByDay(
  ownerEmail: string,
): Promise<EmailActionsByDay[]> {
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const rows = await prisma.$queryRaw<
    { date: string; archived: bigint; deleted: bigint }[]
  >`
    SELECT to_char(("createdAt" AT TIME ZONE 'UTC') AT TIME ZONE ${timeZone}, 'YYYY-MM-DD') AS date,
      count(*) FILTER (WHERE action = 'archive') AS archived,
      count(*) FILTER (WHERE action = 'delete') AS deleted
    FROM "EmailActionLog"
    WHERE "ownerEmail" = ${ownerEmail.toLowerCase()}
    GROUP BY 1
    ORDER BY 1`;
  return rows.map(toChartRow);
}

export function toChartRow(row: {
  date: string;
  archived: bigint | number;
  deleted: bigint | number;
}): EmailActionsByDay {
  return {
    date: row.date,
    Archived: Number(row.archived),
    Deleted: Number(row.deleted),
  };
}
