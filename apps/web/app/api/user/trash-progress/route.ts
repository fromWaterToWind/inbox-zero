// Fork: progress of the background trashing, polled by the sender list.
import { NextResponse } from "next/server";
import { withEmailAccount } from "@/utils/middleware";
import { getTrashProgress } from "@/utils/redis/trash-progress";

export type TrashProgressResponse = Awaited<
  ReturnType<typeof getTrashProgress>
>;

export const GET = withEmailAccount("user/trash-progress", async (request) => {
  const progress = await getTrashProgress(request.auth.emailAccountId);
  return NextResponse.json(progress);
});
