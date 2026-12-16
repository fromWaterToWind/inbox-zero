"use client";

// Fork: fetch new mail on a timer instead of Google Pub/Sub, plus a manual fetch.
import { Trans, useLingui } from "@lingui/react/macro";
import { useAction } from "next-safe-action/hooks";
import { SettingCard } from "@/components/SettingCard";
import { LoadingContent } from "@/components/LoadingContent";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toastError, toastSuccess } from "@/components/Toast";
import { useEmailAccountFull } from "@/hooks/useEmailAccountFull";
import {
  pollMailNowAction,
  updateMailPollIntervalAction,
} from "@/utils/actions/mail-polling";
import { MAIL_POLL_INTERVAL_OPTIONS } from "@/utils/mail-polling/options";

const OFF = "off";

export function MailPollingSetting() {
  const { t } = useLingui();
  const { data, isLoading, error, mutate } = useEmailAccountFull();
  const accountId = data?.id ?? "";

  const { execute: saveInterval } = useAction(
    updateMailPollIntervalAction.bind(null, accountId),
    {
      onSuccess: () => mutate(),
      onError: () => toastError({ description: t`Could not save` }),
    },
  );
  const { execute: pollNow, isExecuting: polling } = useAction(
    pollMailNowAction.bind(null, accountId),
    {
      onSuccess: ({ data: result }) => {
        mutate();
        toastSuccess({
          description: result?.newMail ? t`New mail fetched` : t`No new mail`,
        });
      },
      onError: () => toastError({ description: t`Fetching mail failed` }),
    },
  );

  const lastPolled = data?.mailLastPolledAt
    ? new Date(data.mailLastPolledAt).toLocaleString()
    : t`never`;

  return (
    <SettingCard
      title={t`Fetch new mail`}
      description={t`Checks Gmail for new and sent mail on a timer, for installs without Google push notifications. Last fetched: ${lastPolled}`}
      right={
        <LoadingContent
          loading={isLoading}
          error={error}
          loadingComponent={<Skeleton className="h-8 w-48" />}
        >
          <div className="flex items-center gap-2">
            <Select
              value={String(data?.mailPollIntervalMinutes ?? OFF)}
              onValueChange={(value) =>
                saveInterval({ minutes: value === OFF ? null : Number(value) })
              }
            >
              <SelectTrigger className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={OFF}>
                  <Trans>Off</Trans>
                </SelectItem>
                {MAIL_POLL_INTERVAL_OPTIONS.map((minutes) => (
                  <SelectItem key={minutes} value={String(minutes)}>
                    <Trans>Every {minutes} min</Trans>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              size="sm"
              loading={polling}
              onClick={() => pollNow({})}
            >
              <Trans>Fetch now</Trans>
            </Button>
          </div>
        </LoadingContent>
      }
    />
  );
}
