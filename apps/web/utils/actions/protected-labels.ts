"use server";

// Fork: which labels protect a mail from automatic deleting.
import { actionClient } from "@/utils/actions/safe-action";
import { saveProtectedLabelsBody } from "@/utils/actions/protected-labels.validation";
import prisma from "@/utils/prisma";

export const saveProtectedLabelsAction = actionClient
  .metadata({ name: "saveProtectedLabels" })
  .inputSchema(saveProtectedLabelsBody)
  .action(async ({ ctx: { emailAccountId }, parsedInput: { labelNames } }) => {
    await prisma.emailAccount.update({
      where: { id: emailAccountId },
      data: { protectedLabelNames: [...new Set(labelNames)] },
    });
  });
