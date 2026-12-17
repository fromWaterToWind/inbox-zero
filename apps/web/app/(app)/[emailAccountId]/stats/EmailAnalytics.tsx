"use client";

import useSWR from "swr";
import { useLingui } from "@lingui/react/macro";
import type { DateRange } from "react-day-picker";
import type { RecipientsResponse } from "@/app/api/user/stats/recipients/route";
import type { SendersResponse } from "@/app/api/user/stats/senders/route";
import { LoadingContent } from "@/components/LoadingContent";
import { Skeleton } from "@/components/ui/skeleton";
import { getDateRangeParams } from "@/app/(app)/[emailAccountId]/stats/params";
import { createSearchParams, getInAppEmailSearchUrl } from "@/utils/url";
import { useAccount } from "@/providers/EmailAccountProvider";
import { BarListCard } from "@/app/(app)/[emailAccountId]/stats/BarListCard";
import { Mail, Send } from "lucide-react";

export function EmailAnalytics(props: {
  dateRange?: DateRange | undefined;
  refreshInterval: number;
}) {
  const { t } = useLingui();
  const { emailAccountId } = useAccount();

  const params = getDateRangeParams(props.dateRange);

  const { data, isLoading, error } = useSWR<SendersResponse, { error: string }>(
    `/api/user/stats/senders?${createSearchParams(params)}`,
    {
      refreshInterval: props.refreshInterval,
    },
  );

  const {
    data: dataRecipients,
    isLoading: isLoadingRecipients,
    error: errorRecipients,
  } = useSWR<RecipientsResponse, { error: string }>(
    `/api/user/stats/recipients?${createSearchParams(params)}`,
    {
      refreshInterval: props.refreshInterval,
    },
  );

  function formatEmailItem(item: { name: string; value: number }) {
    return {
      ...item,
      href: getInAppEmailSearchUrl(emailAccountId, item.name),
    };
  }

  function formatRecipientItem(item: { name: string; value: number }) {
    return {
      ...item,
      href: getInAppEmailSearchUrl(emailAccountId, item.name, "to"),
    };
  }

  return (
    <div className="grid gap-2 sm:gap-4 sm:grid-cols-2">
      <LoadingContent
        loading={isLoading}
        error={error}
        loadingComponent={<Skeleton className="h-[377px] rounded" />}
      >
        {data && (
          <BarListCard
            icon={
              <Mail className="size-4 text-neutral-500 translate-y-[-0.5px]" />
            }
            title={t`Received`}
            tabs={[
              {
                id: "emailAddress",
                label: t`Email address`,
                data: data.mostActiveSenderEmails.map(formatEmailItem),
              },
              {
                id: "domain",
                label: t`Domain`,
                data: data.mostActiveSenderDomains.map(formatEmailItem),
              },
            ]}
          />
        )}
      </LoadingContent>
      <LoadingContent
        loading={isLoadingRecipients}
        error={errorRecipients}
        loadingComponent={<Skeleton className="h-[377px] w-full rounded" />}
      >
        {dataRecipients && (
          <BarListCard
            icon={<Send className="size-4 text-neutral-500" />}
            title={t`Sent`}
            tabs={[
              {
                id: "emailAddress",
                label: t`Email address`,
                data:
                  dataRecipients.mostActiveRecipientEmails.map(
                    formatRecipientItem,
                  ) || [],
              },
            ]}
          />
        )}
      </LoadingContent>
    </div>
  );
}
