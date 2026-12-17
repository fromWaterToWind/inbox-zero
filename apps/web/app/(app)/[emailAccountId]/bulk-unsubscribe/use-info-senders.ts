// Fork: "Info – 14 Tage" for senders in the sender list.
import { useLingui } from "@lingui/react/macro";
import { useAction } from "next-safe-action/hooks";
import { toast } from "sonner";
import {
  formatSenderNames,
  getBulkActionErrorMessage,
} from "@/app/(app)/[emailAccountId]/bulk-unsubscribe/hooks";
import { markInfoSendersAction } from "@/utils/actions/info-senders";

export function useMarkInfoSenders({
  emailAccountId,
  mutate,
}: {
  emailAccountId: string;
  mutate: () => Promise<unknown>;
}) {
  const { t } = useLingui();
  const { executeAsync, isExecuting } = useAction(
    markInfoSendersAction.bind(null, emailAccountId),
    { onSuccess: () => mutate() },
  );

  const onMarkInfo = (items: { name: string }[]) => {
    const names = formatSenderNames(items);
    const confirmed = confirm(
      t`Treat ${names} as info? New emails are deleted 14 days after they arrive, older ones are deleted now.`,
    );
    if (!confirmed) return;

    toast.promise(executeAsync({ froms: items.map((item) => item.name) }), {
      loading: t`Marking ${names} as info...`,
      success: t`${names} marked as info, older emails are being deleted in the background`,
      error: (error: unknown) =>
        getBulkActionErrorMessage(error, t`Could not mark as info`),
    });
  };

  return { onMarkInfo, isMarkingInfo: isExecuting };
}
