// Fork: the queue of Claude drafts. The Mac app asks for the next mails,
// runs Claude through the user's subscription and hands the text back.
// Nothing here talks to Claude itself.
import {
  ClaudeDraftStatus,
  ExecutedRuleStatus,
} from "@/generated/prisma/enums";
import {
  buildClaudeDraftPrompt,
  CLAUDE_DRAFT_SYSTEM_PROMPT,
} from "@/utils/claude-drafts/prompt";
import { readDraftableThread } from "@/utils/claude-drafts/conversation";
import { buildDraftReplyBody } from "@/utils/email/reply-body";
import { createEmailProvider } from "@/utils/email/provider";
import type { Logger } from "@/utils/logger";
import prisma from "@/utils/prisma";
import { redis } from "@/utils/redis";

const MAX_ATTEMPTS = 3;
const BATCH_SIZE = 3;
const LAST_ASKED_TTL_SECONDS = 7 * 24 * 60 * 60;

export type ClaudeDraftJob = {
  executedRuleId: string;
  systemPrompt: string;
  prompt: string;
};

const lastAskedKey = (userId: string) => `claude-drafts:last-asked:${userId}`;

export async function getLastAskedAt(userId: string): Promise<string | null> {
  return redis.get<string>(lastAskedKey(userId));
}

export async function getClaudeDraftJobs({
  userId,
  logger,
}: {
  userId: string;
  logger: Logger;
}): Promise<ClaudeDraftJob[]> {
  await redis.set(lastAskedKey(userId), new Date().toISOString(), {
    ex: LAST_ASKED_TTL_SECONDS,
  });

  const accounts = await prisma.emailAccount.findMany({
    where: { userId, claudeDraftRuleId: { not: null } },
    select: {
      id: true,
      email: true,
      claudeDraftRuleId: true,
      claudeDraftInstructions: true,
      claudeDraftsSince: true,
      account: { select: { provider: true } },
    },
  });

  const jobs: ClaudeDraftJob[] = [];
  for (const account of accounts) {
    jobs.push(...(await getAccountJobs(account, logger)));
  }
  return jobs;
}

async function getAccountJobs(
  account: {
    id: string;
    email: string;
    claudeDraftRuleId: string | null;
    claudeDraftInstructions: string | null;
    claudeDraftsSince: Date | null;
    account: { provider: string };
  },
  logger: Logger,
): Promise<ClaudeDraftJob[]> {
  const executedRules = await prisma.executedRule.findMany({
    where: {
      emailAccountId: account.id,
      ruleId: account.claudeDraftRuleId,
      status: ExecutedRuleStatus.APPLIED,
      createdAt: { gte: account.claudeDraftsSince ?? new Date() },
      OR: [
        { claudeDraft: null },
        {
          claudeDraft: {
            status: ClaudeDraftStatus.FAILED,
            attempts: { lt: MAX_ATTEMPTS },
          },
        },
      ],
    },
    orderBy: { createdAt: "asc" },
    take: BATCH_SIZE,
    select: { id: true, threadId: true },
  });
  if (!executedRules.length) return [];

  const provider = await createEmailProvider({
    emailAccountId: account.id,
    provider: account.account.provider,
    logger,
  });

  const jobs: ClaudeDraftJob[] = [];
  for (const executedRule of executedRules) {
    const thread = await readDraftableThread({
      provider,
      threadId: executedRule.threadId,
      userEmail: account.email,
    });
    if (thread.kind !== "draftable") {
      await recordClaudeDraft({
        executedRuleId: executedRule.id,
        emailAccountId: account.id,
        status: ClaudeDraftStatus.SKIPPED,
        error: thread.kind === "answered" ? "Already answered" : "Empty thread",
      });
      continue;
    }
    jobs.push({
      executedRuleId: executedRule.id,
      systemPrompt: CLAUDE_DRAFT_SYSTEM_PROMPT,
      prompt: buildClaudeDraftPrompt({
        instructions: account.claudeDraftInstructions,
        messages: thread.messages,
      }),
    });
  }
  return jobs;
}

/** Saves what the Mac app got from Claude: a Gmail draft, or the error. */
export async function saveClaudeDraftResult({
  userId,
  executedRuleId,
  result,
  logger,
}: {
  userId: string;
  executedRuleId: string;
  result: { text: string } | { error: string };
  logger: Logger;
}) {
  const executedRule = await prisma.executedRule.findFirst({
    where: { id: executedRuleId, emailAccount: { userId } },
    select: {
      id: true,
      threadId: true,
      emailAccount: {
        select: {
          id: true,
          email: true,
          account: { select: { provider: true } },
        },
      },
    },
  });
  if (!executedRule) return { saved: false };
  const emailAccountId = executedRule.emailAccount.id;

  if ("error" in result) {
    await recordClaudeDraft({
      executedRuleId,
      emailAccountId,
      status: ClaudeDraftStatus.FAILED,
      error: result.error,
    });
    return { saved: true };
  }

  const provider = await createEmailProvider({
    emailAccountId,
    provider: executedRule.emailAccount.account.provider,
    logger,
  });
  const thread = await readDraftableThread({
    provider,
    threadId: executedRule.threadId,
    userEmail: executedRule.emailAccount.email,
  });
  if (thread.kind !== "draftable") {
    await recordClaudeDraft({
      executedRuleId,
      emailAccountId,
      status: ClaudeDraftStatus.SKIPPED,
      error: "Answered while Claude was writing",
    });
    return { saved: true };
  }

  const { draftId } = await provider.draftEmail(
    thread.lastMessage,
    {
      content: await buildDraftReplyBody({
        text: result.text,
        emailAccountId,
        userId,
      }),
    },
    executedRule.emailAccount.email,
  );
  await recordClaudeDraft({
    executedRuleId,
    emailAccountId,
    status: ClaudeDraftStatus.DRAFTED,
    draftId,
  });
  return { saved: true };
}

async function recordClaudeDraft({
  executedRuleId,
  emailAccountId,
  status,
  draftId,
  error,
}: {
  executedRuleId: string;
  emailAccountId: string;
  status: ClaudeDraftStatus;
  draftId?: string;
  error?: string;
}) {
  await prisma.claudeDraft.upsert({
    where: { executedRuleId },
    create: { executedRuleId, emailAccountId, status, draftId, error },
    update: {
      status,
      draftId: draftId ?? null,
      error: error ?? null,
      attempts: { increment: 1 },
    },
  });
}
