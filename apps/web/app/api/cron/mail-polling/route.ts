// Fork: polls due Gmail accounts. Called every minute by the server's own
// scheduler (utils/mail-polling/scheduler.ts). Runs as a request because rule
// processing uses next/server `after()`, which throws outside a request scope.
import { NextResponse } from "next/server";
import { hasCronSecret } from "@/utils/cron";
import { withError } from "@/utils/middleware";
import { pollDueGmailAccounts } from "@/utils/mail-polling/poll-gmail";

export const maxDuration = 300;

export const GET = withError("cron/mail-polling", async (request) => {
  if (!hasCronSecret(request)) {
    return new Response("Unauthorized", { status: 401 });
  }
  await pollDueGmailAccounts(request.logger);
  return NextResponse.json({ ok: true });
});
