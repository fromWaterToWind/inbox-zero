"use server";

// Fork: the "Digest" and "Delete after 14 days" switches of the sender list.
// Turning on the 14 days also trashes the sender's mails that are already
// older than that, in the background.
import { actionClient } from "@/utils/actions/safe-action";
import { changeSenderRulesSchema } from "@/utils/actions/sender-rules.validation";
import { createEmailProvider } from "@/utils/email/provider";
import { trashSendersInBackground } from "@/utils/email/trash-senders-in-background";
import { changeSenderRules } from "@/utils/sender-rules/sender-rules";
import { SENDER_DELETE_AFTER_DAYS } from "@/utils/sender-rules/sender-rule-table";

export const changeSenderRulesAction = actionClient
  .metadata({ name: "changeSenderRules" })
  .inputSchema(changeSenderRulesSchema)
  .action(
    async ({
      ctx: { emailAccountId, provider, emailAccount, logger },
      parsedInput: { froms, ...change },
    }) => {
      const newlyDeleting = await changeSenderRules({
        emailAccountId,
        provider,
        logger,
        senders: froms,
        change,
      });
      if (!newlyDeleting.length) return;

      const emailProvider = await createEmailProvider({
        emailAccountId,
        provider,
        logger,
      });
      trashSendersInBackground({
        emailProvider,
        froms: newlyDeleting,
        ownerEmail: emailAccount.email,
        emailAccountId,
        olderThanDays: SENDER_DELETE_AFTER_DAYS,
        logger,
      });
    },
  );
