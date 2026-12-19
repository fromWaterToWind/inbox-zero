// Fork: asks the server how many emails a bulk run will go through.
import type { BulkRunCountResponse } from "@/app/api/user/bulk-run-count/route";
import { getBulkRunBefore } from "@/app/(app)/[emailAccountId]/assistant/bulk-run";
import { fetchWithAccount } from "@/utils/fetch";

export async function fetchBulkRunTotal(
  emailAccountId: string,
  {
    startDate,
    endDate,
    includeRead,
    rerun,
  }: {
    startDate: Date;
    endDate?: Date;
    includeRead: boolean;
    rerun: boolean;
  },
): Promise<number | null> {
  const before = getBulkRunBefore(endDate);
  const params = new URLSearchParams({
    after: startDate.toISOString(),
    includeRead: String(includeRead),
    rerun: String(rerun),
    ...(before ? { before: before.toISOString() } : {}),
  });
  try {
    const response = await fetchWithAccount({
      url: `/api/user/bulk-run-count?${params.toString()}`,
      emailAccountId,
    });
    if (!response.ok) return null;
    const data: BulkRunCountResponse = await response.json();
    return data.count;
  } catch {
    // The bar then grows with the fetched pages, as before.
    return null;
  }
}
