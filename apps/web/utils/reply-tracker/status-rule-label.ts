// Fork: a status rule without a label action (Actioned since 19.12.: fewer
// categories) still resolves reply trackers but adds no label. Upstream would
// create the default label ("Actioned") for it.
import { ActionType } from "@/generated/prisma/enums";
import prisma from "@/utils/prisma";
import type { ConversationStatus } from "./conversation-status-config";

export async function isStatusRuleWithoutLabel(
  emailAccountId: string,
  systemType: ConversationStatus,
): Promise<boolean> {
  const rule = await prisma.rule.findFirst({
    where: { emailAccountId, systemType },
    select: {
      actions: { where: { type: ActionType.LABEL }, select: { id: true } },
    },
  });
  return Boolean(rule) && rule?.actions.length === 0;
}
