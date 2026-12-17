// Fork: how far the background trashing of senders got, per email account.
// Counts add up, so trashing started twice shows one combined bar.
import { redis } from "@/utils/redis";

const RUNNING_TTL_SECONDS = 60 * 60;
const FINISHED_TTL_SECONDS = 60;

export type TrashProgress = { totalItems: number; completedItems: number };

function getKey(emailAccountId: string) {
  return `trash-progress:${emailAccountId}`;
}

async function increment(
  emailAccountId: string,
  field: keyof TrashProgress,
  by: number,
) {
  const key = getKey(emailAccountId);
  await redis.hincrby(key, field, by);
  await redis.expire(key, RUNNING_TTL_SECONDS);
}

export async function addTrashTotal(emailAccountId: string, count: number) {
  if (count > 0) await increment(emailAccountId, "totalItems", count);
}

export async function addTrashCompleted(emailAccountId: string) {
  await increment(emailAccountId, "completedItems", 1);
}

/** The finished bar stays visible for a minute, then disappears. */
export async function finishTrashProgress(emailAccountId: string) {
  await redis.expire(getKey(emailAccountId), FINISHED_TTL_SECONDS);
}

export async function getTrashProgress(
  emailAccountId: string,
): Promise<TrashProgress | null> {
  const data = await redis.hgetall<Record<string, number | string>>(
    getKey(emailAccountId),
  );
  if (!data) return null;
  return {
    totalItems: Number(data.totalItems ?? 0),
    completedItems: Number(data.completedItems ?? 0),
  };
}
