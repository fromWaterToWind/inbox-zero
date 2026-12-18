"use client";

// Fork: reply drafts written by Claude for the mails of one rule. Claude runs
// in the Inbox Zero Mac app on this computer, through the user's own Claude
// subscription; only the mails of that rule are sent to it.
import { Trans, useLingui } from "@lingui/react/macro";
import { useAction } from "next-safe-action/hooks";
import { useEffect, useState } from "react";
import useSWR from "swr";
import type { ClaudeDraftStatusResponse } from "@/app/api/user/claude-drafts/status/route";
import { SettingCard } from "@/components/SettingCard";
import { toastError, toastSuccess } from "@/components/Toast";
import { MutedText } from "@/components/Typography";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useEmailAccountFull } from "@/hooks/useEmailAccountFull";
import { useRules } from "@/hooks/useRules";
import { saveClaudeDraftSettingsAction } from "@/utils/actions/claude-drafts";
import { getAccountScopedKey } from "@/utils/swr";

const OFF = "off";

export function ClaudeDraftsSetting() {
  const { t } = useLingui();
  const [open, setOpen] = useState(false);
  const { data } = useEmailAccountFull();
  const { data: rules } = useRules();
  const ruleName = rules?.find((r) => r.id === data?.claudeDraftRuleId)?.name;

  return (
    <SettingCard
      title={t`Claude drafts`}
      description={
        ruleName
          ? t`Claude writes reply drafts for “${ruleName}” mails, in the Mac app through your Claude subscription. Nothing is sent.`
          : t`Off. Claude can write reply drafts for the mails of one rule, in the Mac app through your Claude subscription.`
      }
      right={
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">
              <Trans>Edit</Trans>
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                <Trans>Claude drafts</Trans>
              </DialogTitle>
              <DialogDescription>
                <Trans>
                  Only the mails of the chosen rule go to Claude, and only mails
                  sorted after you turn this on. Claude runs in the Inbox Zero
                  Mac app while it is open. Drafts stay drafts until you send
                  them.
                </Trans>
              </DialogDescription>
            </DialogHeader>
            {open && <ClaudeDraftsForm onSaved={() => setOpen(false)} />}
            <ClaudeDraftsStatus />
          </DialogContent>
        </Dialog>
      }
    />
  );
}

function ClaudeDraftsForm({ onSaved }: { onSaved: () => void }) {
  const { t } = useLingui();
  const { data, mutate } = useEmailAccountFull();
  const { data: rules } = useRules();
  const [ruleId, setRuleId] = useState(OFF);
  const [instructions, setInstructions] = useState("");

  useEffect(() => {
    setRuleId(data?.claudeDraftRuleId ?? OFF);
    setInstructions(data?.claudeDraftInstructions ?? "");
  }, [data?.claudeDraftRuleId, data?.claudeDraftInstructions]);

  const { execute, isExecuting } = useAction(
    saveClaudeDraftSettingsAction.bind(null, data?.id ?? ""),
    {
      onSuccess: () => {
        mutate();
        toastSuccess({ description: t`Saved` });
        onSaved();
      },
      onError: () => toastError({ description: t`Could not save` }),
    },
  );

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="claude-draft-rule">
          <Trans>Draft replies for mails of this rule</Trans>
        </Label>
        <Select value={ruleId} onValueChange={setRuleId}>
          <SelectTrigger id="claude-draft-rule" className="w-72">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={OFF}>
              <Trans>Off</Trans>
            </SelectItem>
            {rules?.map((rule) => (
              <SelectItem key={rule.id} value={rule.id}>
                {rule.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="claude-draft-instructions">
          <Trans>How Claude should write</Trans>
        </Label>
        <Textarea
          id="claude-draft-instructions"
          rows={5}
          value={instructions}
          onChange={(event) => setInstructions(event.target.value)}
          placeholder={t`Greeting, tone, length, what to ask for, how to sign off`}
        />
      </div>
      <Button
        loading={isExecuting}
        onClick={() =>
          execute({ ruleId: ruleId === OFF ? null : ruleId, instructions })
        }
      >
        <Trans>Save</Trans>
      </Button>
    </div>
  );
}

function ClaudeDraftsStatus() {
  const { t, i18n } = useLingui();
  const { data: account } = useEmailAccountFull();
  const { data } = useSWR<ClaudeDraftStatusResponse>(
    getAccountScopedKey("/api/user/claude-drafts/status", account?.id ?? null),
  );
  if (!data) return null;

  const formatTime = (value: string | Date) =>
    new Date(value).toLocaleString(i18n.locale);
  const statusLabel = {
    DRAFTED: t`Draft created`,
    FAILED: t`Failed`,
    SKIPPED: t`Skipped`,
  };

  return (
    <div className="space-y-2 border-t pt-4">
      <MutedText>
        {data.lastAskedAt
          ? t`The Mac app last asked for work: ${formatTime(data.lastAskedAt)}`
          : t`The Mac app has not asked for work yet.`}
      </MutedText>
      {data.recent.length > 0 && (
        <ul className="space-y-1 text-sm">
          {data.recent.map((draft) => (
            <li key={draft.id}>
              {formatTime(draft.updatedAt)} · {statusLabel[draft.status]}
              {draft.error && (
                <span className="text-muted-foreground"> · {draft.error}</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
