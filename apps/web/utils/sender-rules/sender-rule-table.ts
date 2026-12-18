// Fork: what the two switches in the sender list mean. Inbox Zero refuses two
// sender-only rules for the same sender, so every combination of switches is
// its own rule and a sender sits in at most one of them.
import { ActionType } from "@/generated/prisma/enums";
import { splitEmailPatterns } from "@/utils/rule/email-from-pattern";

export type SenderRuleState = { digest: boolean; deleteAfter14Days: boolean };

export const SENDER_DELETE_AFTER_DAYS = 14;
const DELETE_AFTER_MINUTES = SENDER_DELETE_AFTER_DAYS * 24 * 60;

const INFO_LABEL = "Info";
const DIGEST_LABEL = "Zusammenfassung";

type SenderRuleAction =
  | { type: typeof ActionType.LABEL; fields: { label: string } }
  | { type: typeof ActionType.ARCHIVE }
  | { type: typeof ActionType.DIGEST }
  | { type: typeof ActionType.DELETE; delayInMinutes: number };

export type SenderRuleDefinition = {
  name: string;
  state: SenderRuleState;
  actions: SenderRuleAction[];
};

const deleteLater: SenderRuleAction = {
  type: ActionType.DELETE,
  delayInMinutes: DELETE_AFTER_MINUTES,
};
const toDigest: SenderRuleAction[] = [
  { type: ActionType.LABEL, fields: { label: DIGEST_LABEL } },
  { type: ActionType.ARCHIVE },
  { type: ActionType.DIGEST },
];

export const SENDER_RULES: SenderRuleDefinition[] = [
  {
    // The name predates the digest switch; renaming it would orphan the rule.
    name: "Info – 14 Tage",
    state: { digest: false, deleteAfter14Days: true },
    actions: [
      { type: ActionType.LABEL, fields: { label: INFO_LABEL } },
      deleteLater,
    ],
  },
  {
    name: "Zusammenfassung",
    state: { digest: true, deleteAfter14Days: false },
    actions: toDigest,
  },
  {
    name: "Zusammenfassung – 14 Tage",
    state: { digest: true, deleteAfter14Days: true },
    actions: [...toDigest, deleteLater],
  },
];

export const NO_SENDER_RULE: SenderRuleState = {
  digest: false,
  deleteAfter14Days: false,
};

export function findSenderRuleForState(
  state: SenderRuleState,
): SenderRuleDefinition | undefined {
  return SENDER_RULES.find(
    (rule) =>
      rule.state.digest === state.digest &&
      rule.state.deleteAfter14Days === state.deleteAfter14Days,
  );
}

/** Switch states by lower-case sender address. */
export type SenderRuleStates = Record<string, SenderRuleState>;

export function readSenderRuleStates(
  rules: { name: string; from: string | null }[],
): SenderRuleStates {
  const states: SenderRuleStates = {};
  for (const rule of rules) {
    const definition = SENDER_RULES.find((d) => d.name === rule.name);
    if (!definition || !rule.from) continue;
    for (const sender of splitEmailPatterns(rule.from)) {
      states[sender.toLowerCase()] = definition.state;
    }
  }
  return states;
}

/** Groups senders by the state they end up in after the change. */
export function groupSendersByNewState(
  senders: string[],
  current: SenderRuleStates,
  change: Partial<SenderRuleState>,
): { state: SenderRuleState; senders: string[] }[] {
  const groups = new Map<
    string,
    { state: SenderRuleState; senders: string[] }
  >();
  for (const sender of senders) {
    const state = {
      ...(current[sender.toLowerCase()] ?? NO_SENDER_RULE),
      ...change,
    };
    const key = `${state.digest}-${state.deleteAfter14Days}`;
    const group = groups.get(key) ?? { state, senders: [] };
    group.senders.push(sender);
    groups.set(key, group);
  }
  return [...groups.values()];
}
