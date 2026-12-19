// Fork: numbers for the progress bar of "Process past emails".

// Below this many finished emails the time left jumps around too much to show.
const MIN_COMPLETED_FOR_ESTIMATE = 3;

export type BulkRunProgress = {
  completed: number;
  total: number;
  percent: number;
  minutesLeft: number | null;
};

export function getBulkRunProgress({
  completed,
  queued,
  estimatedTotal,
  startedAt,
  now,
}: {
  completed: number;
  queued: number;
  estimatedTotal: number | null;
  startedAt: Date | null;
  now: Date;
}): BulkRunProgress {
  // The count comes from the local copy and can lag behind the inbox, so the
  // emails already fetched are the floor.
  const total = Math.max(estimatedTotal ?? 0, queued);
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  return {
    completed,
    total,
    percent,
    minutesLeft: getMinutesLeft({ completed, total, startedAt, now }),
  };
}

function getMinutesLeft({
  completed,
  total,
  startedAt,
  now,
}: {
  completed: number;
  total: number;
  startedAt: Date | null;
  now: Date;
}): number | null {
  if (!startedAt || completed < MIN_COMPLETED_FOR_ESTIMATE) return null;
  const elapsedMs = now.getTime() - startedAt.getTime();
  if (elapsedMs <= 0) return null;
  const msPerEmail = elapsedMs / completed;
  return Math.ceil(((total - completed) * msPerEmail) / 60_000);
}
