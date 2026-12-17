// Fork: asks every minute which accounts are due for a mail poll.
// Started once per server from instrumentation.ts. The poll itself runs in the
// request /api/cron/mail-polling, not here: rule processing needs a request scope.
import { createScopedLogger } from "@/utils/logger";
import { getCronSecretHeader } from "@/utils/cron";
import { getInternalApiUrl } from "@/utils/internal-api";

const TICK_MS = 60_000;
let started = false;
let running = false;

export function startMailPollScheduler() {
  if (started) return;
  started = true;
  const logger = createScopedLogger("mail-polling");
  setInterval(async () => {
    if (running) return; // a slow poll must not overlap the next tick
    running = true;
    await requestMailPoll()
      .catch((error) => logger.error("Mail poll tick failed", { error }))
      .finally(() => {
        running = false;
      });
  }, TICK_MS);
}

async function requestMailPoll(): Promise<void> {
  const response = await fetch(`${getInternalApiUrl()}/api/cron/mail-polling`, {
    headers: getCronSecretHeader(),
  });
  if (!response.ok) {
    throw new Error(`Mail poll request failed: ${response.status}`);
  }
}
