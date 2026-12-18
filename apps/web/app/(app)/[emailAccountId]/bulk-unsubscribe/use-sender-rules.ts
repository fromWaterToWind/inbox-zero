// Fork: the "Digest" and "Delete after 14 days" switches of the sender list.
import { useLingui } from "@lingui/react/macro";
import { useAction } from "next-safe-action/hooks";
import { toast } from "sonner";
import useSWR from "swr";
import {
  formatSenderNames,
  getBulkActionErrorMessage,
} from "@/app/(app)/[emailAccountId]/bulk-unsubscribe/hooks";
import type { SenderRuleStatesResponse } from "@/app/api/user/sender-rules/route";
import { changeSenderRulesAction } from "@/utils/actions/sender-rules";
import { getActionErrorMessage } from "@/utils/error";
import {
  NO_SENDER_RULE,
  type SenderRuleState,
} from "@/utils/sender-rules/sender-rule-table";

const SENDER_RULES_KEY = "/api/user/sender-rules";

export function useSenderRuleStates() {
  return useSWR<SenderRuleStatesResponse>(SENDER_RULES_KEY);
}

export function useChangeSenderRules({
  emailAccountId,
}: {
  emailAccountId: string;
}) {
  const { t } = useLingui();
  const { data: states, mutate } = useSenderRuleStates();
  const { executeAsync, isExecuting } = useAction(
    changeSenderRulesAction.bind(null, emailAccountId),
  );

  const save = async (froms: string[], change: Partial<SenderRuleState>) => {
    const result = await executeAsync({ froms, ...change });
    if (result?.serverError || result?.validationErrors)
      throw new Error(getActionErrorMessage(result));
    const takenFrom = result?.data?.takenFromRules ?? [];
    if (takenFrom.length) {
      const ruleNames = takenFrom.join(", ");
      toast.info(t`Also taken out of the rule “${ruleNames}”`);
    }
    return states ?? {};
  };

  const changeSenderRules = (
    items: { name: string }[],
    change: Partial<SenderRuleState>,
  ) => {
    const names = formatSenderNames(items);
    if (
      change.deleteAfter14Days &&
      !confirm(
        t`Delete emails from ${names} 14 days after they arrive? Older ones are deleted now (trash).`,
      )
    )
      return;

    const froms = items.map((item) => item.name);
    const saving = mutate(save(froms, change), {
      optimisticData: (current) => withChange(current ?? {}, froms, change),
      populateCache: false,
      revalidate: true,
      rollbackOnError: true,
    });
    toast.promise(saving, {
      loading: t`Saving...`,
      success: t`Saved for ${names}`,
      error: (error: unknown) =>
        getBulkActionErrorMessage(error, t`Could not save that`),
    });
  };

  return { states, changeSenderRules, isChanging: isExecuting };
}

function withChange(
  states: SenderRuleStatesResponse,
  froms: string[],
  change: Partial<SenderRuleState>,
): SenderRuleStatesResponse {
  const next = { ...states };
  for (const from of froms) {
    const key = from.toLowerCase();
    next[key] = { ...(states[key] ?? NO_SENDER_RULE), ...change };
  }
  return next;
}
