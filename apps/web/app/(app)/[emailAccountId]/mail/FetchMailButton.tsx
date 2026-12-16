"use client";

// Fork: fetch new mail from the mail list, with the last fetch time next to it.
import { useLingui } from "@lingui/react/macro";
import { RefreshCwIcon } from "lucide-react";
import { useAction } from "next-safe-action/hooks";
import { Tooltip } from "@/components/Tooltip";
import { toastError } from "@/components/Toast";
import { useEmailAccountFull } from "@/hooks/useEmailAccountFull";
import { cn } from "@/utils";
import { pollMailNowAction } from "@/utils/actions/mail-polling";

function formatTime(date: Date | string): string {
  return new Date(date).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function FetchMailButton({ className }: { className: string }) {
  const { t } = useLingui();
  const { data, mutate } = useEmailAccountFull();
  const { execute, isExecuting } = useAction(
    pollMailNowAction.bind(null, data?.id ?? ""),
    {
      onSuccess: () => mutate(),
      onError: () => toastError({ description: t`Fetching mail failed` }),
    },
  );
  const last = data?.mailLastPolledAt
    ? formatTime(data.mailLastPolledAt)
    : null;

  return (
    <Tooltip content={t`Fetch new mail now`}>
      <button
        type="button"
        disabled={!data || isExecuting}
        onClick={() => execute({})}
        aria-label={t`Fetch new mail now`}
        className={cn(className, "text-xs tabular-nums")}
      >
        <RefreshCwIcon
          className={cn("size-3.5", isExecuting && "animate-spin")}
        />
        {last ? <span>{last}</span> : null}
      </button>
    </Tooltip>
  );
}
