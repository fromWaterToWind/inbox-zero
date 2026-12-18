// Fork: what the Claude drafts setting shows: the last drafts and when the
// Mac app last asked for work.
import { NextResponse } from "next/server";
import { withEmailAccount } from "@/utils/middleware";
import prisma from "@/utils/prisma";
import { getLastAskedAt } from "@/utils/claude-drafts/queue";

const RECENT_DRAFTS = 10;

async function getClaudeDraftStatus(emailAccountId: string, userId: string) {
  const [lastAskedAt, recent] = await Promise.all([
    getLastAskedAt(userId),
    prisma.claudeDraft.findMany({
      where: { emailAccountId },
      orderBy: { updatedAt: "desc" },
      take: RECENT_DRAFTS,
      select: {
        id: true,
        updatedAt: true,
        status: true,
        error: true,
        executedRule: { select: { threadId: true } },
      },
    }),
  ]);
  return { lastAskedAt, recent };
}

export type ClaudeDraftStatusResponse = Awaited<
  ReturnType<typeof getClaudeDraftStatus>
>;

export const GET = withEmailAccount(
  "user/claude-drafts/status",
  async (request) =>
    NextResponse.json(
      await getClaudeDraftStatus(
        request.auth.emailAccountId,
        request.auth.userId,
      ),
    ),
);
