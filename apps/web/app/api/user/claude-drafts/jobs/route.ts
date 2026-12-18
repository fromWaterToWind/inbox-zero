// Fork: the Mac app asks for the next Claude drafts and hands back the text.
import { NextResponse } from "next/server";
import { z } from "zod";
import { withAuth } from "@/utils/middleware";
import {
  getClaudeDraftJobs,
  saveClaudeDraftResult,
} from "@/utils/claude-drafts/queue";

export type ClaudeDraftJobsResponse = Awaited<
  ReturnType<typeof getClaudeDraftJobs>
>;

export const GET = withAuth("user/claude-drafts/jobs", async (request) =>
  NextResponse.json(
    await getClaudeDraftJobs({
      userId: request.auth.userId,
      logger: request.logger,
    }),
  ),
);

const resultBody = z.object({
  executedRuleId: z.string().min(1),
  result: z.union([
    z.object({ text: z.string().trim().min(1).max(20_000) }),
    z.object({ error: z.string().trim().min(1).max(2000) }),
  ]),
});

export const POST = withAuth("user/claude-drafts/jobs", async (request) => {
  const body = resultBody.safeParse(await request.json());
  if (!body.success)
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });

  return NextResponse.json(
    await saveClaudeDraftResult({
      userId: request.auth.userId,
      logger: request.logger,
      ...body.data,
    }),
  );
});
