// Fork: checks every minute which accounts are due for a mail poll.
// Started once per server from instrumentation.ts.
import { createScopedLogger } from "@/utils/logger";
import { pollDueGmailAccounts } from "@/utils/mail-polling/poll-gmail";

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
    await pollDueGmailAccounts(logger)
      .catch((error) => logger.error("Mail poll tick failed", { error }))
      .finally(() => {
        running = false;
      });
  }, TICK_MS);
}
