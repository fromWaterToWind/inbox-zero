// Fork: moves senders between the sender-list rules (see sender-rule-table).
// Static From rules, no AI involved.
import type { Logger } from "@/utils/logger";
import prisma from "@/utils/prisma";
import { createRule } from "@/utils/rule/rule";
import {
  addSendersToFromPattern,
  removeSendersFromFromPattern,
} from "@/utils/sender-rules/sender-rule-pattern";
import {
  findSenderRuleForState,
  groupSendersByNewState,
  readSenderRuleStates,
  SENDER_RULES,
  type SenderRuleDefinition,
  type SenderRuleState,
  type SenderRuleStates,
} from "@/utils/sender-rules/sender-rule-table";

type RuleContext = { emailAccountId: string; provider: string; logger: Logger };

export async function getSenderRuleStates(
  emailAccountId: string,
): Promise<SenderRuleStates> {
  const rules = await prisma.rule.findMany({
    where: {
      emailAccountId,
      enabled: true,
      name: { in: SENDER_RULES.map((rule) => rule.name) },
    },
    select: { name: true, from: true },
  });
  return readSenderRuleStates(rules);
}

/**
 * Applies a switch change to the senders. Returns the senders whose
 * "delete after 14 days" switch was just turned on.
 */
export async function changeSenderRules({
  senders,
  change,
  ...context
}: RuleContext & {
  senders: string[];
  change: Partial<SenderRuleState>;
}): Promise<string[]> {
  const current = await getSenderRuleStates(context.emailAccountId);
  for (const group of groupSendersByNewState(senders, current, change)) {
    await moveSendersToState({ ...context, ...group });
  }
  return senders.filter(
    (sender) =>
      change.deleteAfter14Days &&
      !current[sender.toLowerCase()]?.deleteAfter14Days,
  );
}

async function moveSendersToState({
  senders,
  state,
  ...context
}: RuleContext & { senders: string[]; state: SenderRuleState }) {
  const target = findSenderRuleForState(state);
  for (const definition of SENDER_RULES) {
    if (definition !== target)
      await removeSendersFromRule(definition, senders, context.emailAccountId);
  }
  if (target) await addSendersToRule(target, senders, context);
}

function findRule(definition: SenderRuleDefinition, emailAccountId: string) {
  return prisma.rule.findUnique({
    where: {
      name_emailAccountId: { name: definition.name, emailAccountId },
    },
    select: { id: true, from: true },
  });
}

async function removeSendersFromRule(
  definition: SenderRuleDefinition,
  senders: string[],
  emailAccountId: string,
) {
  const rule = await findRule(definition, emailAccountId);
  if (!rule) return;
  const from = removeSendersFromFromPattern(rule.from, senders);
  if (from === rule.from) return;
  // An empty From would match nobody, so the rule rests until a sender returns.
  await prisma.rule.update({
    where: { id: rule.id },
    data: { from: from || null, enabled: from !== "" },
  });
}

async function addSendersToRule(
  definition: SenderRuleDefinition,
  senders: string[],
  context: RuleContext,
) {
  const rule = await findRule(definition, context.emailAccountId);
  if (rule) {
    await prisma.rule.update({
      where: { id: rule.id },
      data: {
        from: addSendersToFromPattern(rule.from, senders),
        enabled: true,
      },
    });
    return;
  }

  await createRule({
    result: {
      name: definition.name,
      condition: {
        conditionalOperator: null,
        aiInstructions: null,
        static: {
          from: addSendersToFromPattern(null, senders),
          to: null,
          subject: null,
        },
      },
      actions: definition.actions,
    },
    emailAccountId: context.emailAccountId,
    provider: context.provider,
    runOnThreads: false,
    logger: context.logger,
  });
}
