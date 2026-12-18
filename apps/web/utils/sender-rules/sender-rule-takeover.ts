// Fork: a sender switched in the sender list belongs to that switch alone.
// Inbox Zero refuses two rules that only look at the same sender, so the
// sender is taken out of any other rule of that kind (report: "Cannot create
// this rule because it overlaps the existing … rule", 18.12.).
import { removeSendersFromFromPattern } from "@/utils/sender-rules/sender-rule-pattern";

export type RuleScope = {
  id: string;
  name: string;
  from: string | null;
  instructions: string | null;
  to: string | null;
  subject: string | null;
  body: string | null;
  groupId: string | null;
};

export type RuleTakeover = { id: string; name: string; from: string };

/** The other sender-only rules that list one of the senders, with their new From. */
export function findRuleTakeovers(
  rules: RuleScope[],
  senders: string[],
): RuleTakeover[] {
  return rules.filter(isSenderOnly).flatMap((rule) => {
    const from = removeSendersFromFromPattern(rule.from, senders);
    const unchanged = from.toLowerCase() === normalize(rule.from);
    return unchanged ? [] : [{ id: rule.id, name: rule.name, from }];
  });
}

function isSenderOnly(rule: RuleScope): rule is RuleScope & { from: string } {
  return Boolean(
    rule.from &&
      !rule.instructions &&
      !rule.to &&
      !rule.subject &&
      !rule.body &&
      !rule.groupId,
  );
}

function normalize(from: string) {
  return removeSendersFromFromPattern(from, []).toLowerCase();
}
