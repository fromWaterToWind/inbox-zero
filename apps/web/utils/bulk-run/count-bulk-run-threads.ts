// Fork: how many inbox threads a bulk run will go through, counted from the
// local mail copy, so the progress bar knows the total before the first page.
import prisma from "@/utils/prisma";
import { Prisma } from "@/generated/prisma/client";

export type BulkRunCountFilter = {
  after: Date;
  before?: Date;
  includeRead: boolean;
  rerun: boolean;
};

export function buildBulkRunCountQuery(
  emailAccountId: string,
  filter: BulkRunCountFilter,
) {
  const before = filter.before
    ? Prisma.sql`AND m.date < ${filter.before}`
    : Prisma.empty;
  const unread = filter.includeRead
    ? Prisma.empty
    : Prisma.sql`AND m.read = false`;
  // Without rerun the run skips threads a rule already ran on.
  const notProcessed = filter.rerun
    ? Prisma.empty
    : Prisma.sql`AND NOT EXISTS (SELECT 1 FROM "ExecutedRule" e WHERE e."emailAccountId" = m."emailAccountId" AND e."threadId" = m."threadId")`;

  return Prisma.sql`SELECT COUNT(DISTINCT m."threadId")::int AS count
    FROM "EmailMessage" m
    WHERE m."emailAccountId" = ${emailAccountId}
      AND m.inbox = true
      AND m.date > ${filter.after}
      ${before} ${unread} ${notProcessed}`;
}

export async function countBulkRunThreads(
  emailAccountId: string,
  filter: BulkRunCountFilter,
): Promise<number> {
  const [row] = await prisma.$queryRaw<{ count: number }[]>(
    buildBulkRunCountQuery(emailAccountId, filter),
  );
  return row?.count ?? 0;
}
