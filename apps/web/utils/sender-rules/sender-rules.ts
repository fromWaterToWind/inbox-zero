// Fork: moves senders between the sender-list rules (see sender-rule-table).
// Static From rules, no AI involved.
import { cancelScheduledDeletes } from "@/utils/sender-rules/cancel-scheduled-deletes";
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
import { findRuleTakeovers } from "@/utils/sender-rules/sender-rule-takeover";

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
 * "delete after 14 days" switch was just turned on, and the names of other
 * rules the senders were taken out of.
 */
export async function changeSenderRules({
  senders,
  change,
  ...context
}: RuleContext & {
  senders: string[];
  change: Partial<SenderRuleState>;
}): Promise<{ newlyDeleting: string[]; takenFromRules: string[] }> {
  const current = await getSenderRuleStates(context.emailAccountId);
  const takenFromRules = new Set<string>();
  for (const group of groupSendersByNewState(senders, current, change)) {
    const names = await moveSendersToState({ ...context, ...group });
    for (const name of names) takenFromRules.add(name);
  }
  const newlyDeleting = senders.filter(
    (sender) =>
      change.deleteAfter14Days &&
      !current[sender.toLowerCase()]?.deleteAfter14Days,
  );
  if (change.deleteAfter14Days === false) {
    await cancelScheduledDeletes(context.emailAccountId, senders);
  }
  return { newlyDeleting, takenFromRules: [...takenFromRules] };
}

/** Returns the names of other rules the senders were taken out of. */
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
  if (!target) return [];
  const takenFrom = await takeSendersFromOtherRules(
    senders,
    context.emailAccountId,
  );
  await addSendersToRule(target, senders, context);
  return takenFrom;
}

async function takeSendersFromOtherRules(
  senders: string[],
  emailAccountId: string,
): Promise<string[]> {
  const rules = await prisma.rule.findMany({
    where: {
      emailAccountId,
      enabled: true,
      from: { not: null },
      name: { notIn: SENDER_RULES.map((rule) => rule.name) },
    },
    select: {
      id: true,
      name: true,
      from: true,
      instructions: true,
      to: true,
      subject: true,
      body: true,
      groupId: true,
    },
  });
  const takeovers = findRuleTakeovers(rules, senders);
  for (const { id, from } of takeovers) await setRuleFrom(id, from);
  return takeovers.map((takeover) => takeover.name);
}

// An empty From would match nobody, so the rule rests until a sender returns.
function setRuleFrom(ruleId: string, from: string) {
  return prisma.rule.update({
    where: { id: ruleId },
    data: { from: from || null, enabled: from !== "" },
  });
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
  await setRuleFrom(rule.id, from);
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
