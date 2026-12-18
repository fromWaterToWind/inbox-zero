"use client";

// Fork: per-sender switches in the sender list: into the daily digest, and
// delete 14 days after arrival. Both can be on.
import { useLingui } from "@lingui/react/macro";
import { NewspaperIcon, TimerIcon, type LucideIcon } from "lucide-react";
import { Tooltip } from "@/components/Tooltip";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils";
import { NO_SENDER_RULE } from "@/utils/sender-rules/sender-rule-table";
import { useChangeSenderRules } from "./use-sender-rules";

export function SenderRuleSwitches({
  sender,
  emailAccountId,
}: {
  sender: string;
  emailAccountId: string;
}) {
  const { t } = useLingui();
  const { states, changeSenderRules } = useChangeSenderRules({
    emailAccountId,
  });
  const state = states?.[sender.toLowerCase()] ?? NO_SENDER_RULE;
  const items = [{ name: sender }];

  return (
    <>
      <SwitchButton
        icon={NewspaperIcon}
        on={state.digest}
        label={
          state.digest
            ? t`In the digest, not in the inbox. Click to undo.`
            : t`Send to the digest instead of the inbox`
        }
        onClick={() => changeSenderRules(items, { digest: !state.digest })}
      />
      <SwitchButton
        icon={TimerIcon}
        on={state.deleteAfter14Days}
        label={
          state.deleteAfter14Days
            ? t`Deleted 14 days after arrival. Click to undo.`
            : t`Delete 14 days after arrival`
        }
        onClick={() =>
          changeSenderRules(items, {
            deleteAfter14Days: !state.deleteAfter14Days,
          })
        }
      />
    </>
  );
}

function SwitchButton({
  icon: Icon,
  on,
  label,
  onClick,
}: {
  icon: LucideIcon;
  on: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <Tooltip content={label}>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={label}
        aria-pressed={on}
        className={cn(
          "size-8",
          on
            ? "bg-blue-500/15 text-blue-600 hover:bg-blue-500/25 dark:text-blue-400"
            : "text-muted-foreground/60",
        )}
        onClick={onClick}
      >
        <Icon className="size-4" />
      </Button>
    </Tooltip>
  );
}
