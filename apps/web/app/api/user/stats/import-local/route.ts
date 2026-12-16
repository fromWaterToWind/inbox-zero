import { NextResponse } from "next/server";
import { withEmailAccount } from "@/utils/middleware";
import { saveEmailMessages } from "@/utils/actions/stats-loading";
import {
  localStatsBodySchema,
  toEmailMessageRow,
} from "@/utils/stats/local-stats-rows";

/**
 * Fork: fills `EmailMessage` from the desktop app's local mail store, which
 * already holds every message header, instead of fetching them again.
 */
export const POST = withEmailAccount(
  "user/stats/import-local",
  async (request) => {
    const { rows } = localStatsBodySchema.parse(await request.json());
    const emailAccountId = request.auth.emailAccountId;
    await saveEmailMessages(
      rows.map((row) => toEmailMessageRow(row, emailAccountId)),
    );
    return NextResponse.json({ saved: rows.length });
  },
);
