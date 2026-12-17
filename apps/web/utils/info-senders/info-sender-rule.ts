// Fork: senders marked "Info" in the sender list. One static-from rule labels
// their mails and trashes each one 14 days after it arrived. No AI involved.
import { ActionType } from "@/generated/prisma/enums";
import type { Logger } from "@/utils/logger";
import prisma from "@/utils/prisma";
import { addSendersToFromPattern } from "@/utils/info-senders/info-sender-pattern";
import { createRule } from "@/utils/rule/rule";

export const INFO_SENDER_RULE_NAME = "Info – 14 Tage";
export const INFO_SENDER_LABEL = "Info";
export const INFO_SENDER_DELETE_AFTER_DAYS = 14;

const MINUTES_PER_DAY = 24 * 60;

export async function addInfoSenders({
  emailAccountId,
  provider,
  senders,
  logger,
}: {
  emailAccountId: string;
  provider: string;
  senders: string[];
  logger: Logger;
}) {
  const rule = await prisma.rule.findUnique({
    where: {
      name_emailAccountId: { name: INFO_SENDER_RULE_NAME, emailAccountId },
    },
    select: { id: true, from: true },
  });

  if (rule) {
    await prisma.rule.update({
      where: { id: rule.id },
      data: { from: addSendersToFromPattern(rule.from, senders) },
    });
    return;
  }

  await createRule({
    result: {
      name: INFO_SENDER_RULE_NAME,
      condition: {
        conditionalOperator: null,
        aiInstructions: null,
        static: {
          from: addSendersToFromPattern(null, senders),
          to: null,
          subject: null,
        },
      },
      actions: [
        { type: ActionType.LABEL, fields: { label: INFO_SENDER_LABEL } },
        {
          type: ActionType.DELETE,
          delayInMinutes: INFO_SENDER_DELETE_AFTER_DAYS * MINUTES_PER_DAY,
        },
      ],
    },
    emailAccountId,
    provider,
    runOnThreads: false,
    logger,
  });
}
