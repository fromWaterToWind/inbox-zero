// Fork: trashing hundreds of threads kept the server action busy and used up
// Gmail's per-minute quota, so the whole app stopped responding. This runs
// after the response, paced, and reports progress for the progress panel.
import { after } from "next/server";
import type { EmailProvider } from "@/utils/email/types";
import type { Logger } from "@/utils/logger";
import { getProtectedLabelNames } from "@/utils/email/protected-labels";
import {
  addTrashCompleted,
  addTrashTotal,
  finishTrashProgress,
} from "@/utils/redis/trash-progress";

// About 120 threads a minute: a small share of Gmail's per-minute quota.
const PAUSE_BETWEEN_THREADS_MS = 500;

export function trashSendersInBackground({
  emailProvider,
  froms,
  ownerEmail,
  emailAccountId,
  olderThanDays,
  shouldContinueSender,
  logger,
}: {
  emailProvider: EmailProvider;
  froms: string[];
  ownerEmail: string;
  emailAccountId: string;
  olderThanDays?: number;
  shouldContinueSender?: (sender: string) => Promise<boolean>;
  logger: Logger;
}) {
  // Progress is only for display: a Redis hiccup must not stop the trashing.
  const report = async (update: () => Promise<void>) => {
    await update().catch((error) =>
      logger.warn("Trash progress update failed", { error }),
    );
  };

  after(async () => {
    try {
      await emailProvider.bulkTrashFromSenders(
        froms,
        ownerEmail,
        emailAccountId,
        {
          olderThanDays,
          protectedLabelNames: await getProtectedLabelNames(emailAccountId),
          shouldContinueSender,
          pauseBetweenThreadsMs: PAUSE_BETWEEN_THREADS_MS,
          onThreadsListed: (count) =>
            report(() => addTrashTotal(emailAccountId, count)),
          onThreadTrashed: () =>
            report(() => addTrashCompleted(emailAccountId)),
        },
      );
    } catch (error) {
      logger.error("Background trash failed", { error });
    } finally {
      await report(() => finishTrashProgress(emailAccountId));
    }
  });
}
