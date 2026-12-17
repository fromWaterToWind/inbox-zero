"use client";

// Fork: progress of deleting senders' emails in the background.
import { useLingui } from "@lingui/react/macro";
import useSWR from "swr";
import type { TrashProgressResponse } from "@/app/api/user/trash-progress/route";
import { ProgressPanel } from "@/components/ProgressPanel";

const POLL_MS = 2000;

export function TrashProgress() {
  const { t } = useLingui();
  const { data } = useSWR<TrashProgressResponse>("/api/user/trash-progress", {
    refreshInterval: POLL_MS,
  });

  if (!data?.totalItems) return null;

  return (
    <ProgressPanel
      totalItems={data.totalItems}
      remainingItems={data.totalItems - data.completedItems}
      inProgressText={t`Deleting emails in the background...`}
      completedText={t`Deleting complete!`}
      itemLabel={t`conversations`}
    />
  );
}
