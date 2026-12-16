// Fork: copies message headers from the app's local mail store to the server
// for Analytics, page by page, instead of fetching them from the provider.
import type {
  StatsMessagePage,
  StatsMessageRow,
  StatsMessagesQuery,
} from "@inboxzero/mail-core/stats-export";

const PAGE_SIZE = 1000;

export async function importLocalStats({
  accountId,
  readPage,
  savePage,
}: {
  accountId: string;
  readPage: (query: StatsMessagesQuery) => Promise<StatsMessagePage>;
  savePage: (rows: StatsMessageRow[]) => Promise<void>;
}): Promise<number> {
  let after: string | null = null;
  let imported = 0;
  do {
    const page = await readPage({ accountId, after, limit: PAGE_SIZE });
    if (page.rows.length > 0) await savePage(page.rows);
    imported += page.rows.length;
    after = page.nextCursor;
  } while (after);
  return imported;
}
