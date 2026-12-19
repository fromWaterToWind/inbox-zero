// Fork: total for the progress bar of "Process past emails".
import { NextResponse } from "next/server";
import { z } from "zod";
import { withEmailAccount } from "@/utils/middleware";
import { countBulkRunThreads } from "@/utils/bulk-run/count-bulk-run-threads";

const querySchema = z.object({
  after: z.coerce.date(),
  before: z.coerce.date().optional(),
  includeRead: z.enum(["true", "false"]).transform((value) => value === "true"),
  rerun: z.enum(["true", "false"]).transform((value) => value === "true"),
});

export type BulkRunCountResponse = { count: number };

export const GET = withEmailAccount("user/bulk-run-count", async (request) => {
  const { searchParams } = new URL(request.url);
  const params = Object.fromEntries(searchParams);
  const filter = querySchema.parse(params);
  const count = await countBulkRunThreads(request.auth.emailAccountId, filter);
  return NextResponse.json({ count } satisfies BulkRunCountResponse);
});
