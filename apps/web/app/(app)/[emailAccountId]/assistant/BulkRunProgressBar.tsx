// Fork: progress bar with total and time left for "Process past emails".
"use client";

import { Trans } from "@lingui/react/macro";
import { Progress } from "@/components/ui/progress";
import type { BulkRunProgress } from "@/app/(app)/[emailAccountId]/assistant/bulk-run-progress";

export function BulkRunProgressBar({
  progress,
}: {
  progress: BulkRunProgress;
}) {
  const { completed, total, percent, minutesLeft } = progress;
  return (
    <div
      role="status"
      className="space-y-2 rounded-md border border-blue-200 bg-blue-50 px-3 py-2 text-sm dark:border-blue-800 dark:bg-blue-950"
    >
      <Progress value={percent} className="h-2" />
      <div className="flex justify-between gap-2">
        <span>
          <Trans>
            {completed} of {total} emails ({percent}%)
          </Trans>
        </span>
        {minutesLeft !== null && (
          <span>
            <Trans>about {minutesLeft} min left</Trans>
          </span>
        )}
      </div>
      <p className="text-muted-foreground">
        <Trans>
          Keep this tab open and the Mac awake. Closing it stops the run; emails
          already processed stay processed.
        </Trans>
      </p>
    </div>
  );
}
