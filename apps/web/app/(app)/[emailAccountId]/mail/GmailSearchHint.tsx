// Fork: a search shows local matches only; this asks Gmail on request.
"use client";

import { Trans } from "@lingui/react/macro";
import { Button } from "@/components/ui/button";

export function GmailSearchHint({
  onSearchGmail,
}: {
  onSearchGmail: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 px-6 py-2 text-muted-foreground text-sm">
      <span>
        <Trans>Showing locally stored matches only.</Trans>
      </span>
      <Button type="button" variant="outline" size="xs" onClick={onSearchGmail}>
        <Trans>Search Gmail too</Trans>
      </Button>
    </div>
  );
}
