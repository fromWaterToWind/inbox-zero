"use server";

// Fork: "Info – 14 Tage" in the sender list. Adds the senders to the Info rule
// and trashes their mails that are already older than 14 days.
import { actionClient } from "@/utils/actions/safe-action";
import { bulkSenderActionSchema } from "@/utils/actions/mail-bulk-action.validation";
import { createEmailProvider } from "@/utils/email/provider";
import {
  addInfoSenders,
  INFO_SENDER_DELETE_AFTER_DAYS,
} from "@/utils/info-senders/info-sender-rule";

export const markInfoSendersAction = actionClient
  .metadata({ name: "markInfoSenders" })
  .inputSchema(bulkSenderActionSchema)
  .action(
    async ({
      ctx: { emailAccountId, provider, emailAccount, logger },
      parsedInput: { froms },
    }) => {
      await addInfoSenders({
        emailAccountId,
        provider,
        senders: froms,
        logger,
      });

      const emailProvider = await createEmailProvider({
        emailAccountId,
        provider,
        logger,
      });
      await emailProvider.bulkTrashFromSenders(
        froms,
        emailAccount.email,
        emailAccountId,
        { olderThanDays: INFO_SENDER_DELETE_AFTER_DAYS },
      );
    },
  );
