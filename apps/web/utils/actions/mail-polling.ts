"use server";

import { z } from "zod";
import { actionClient } from "@/utils/actions/safe-action";
import { updateMailPollIntervalBody } from "@/utils/actions/mail-polling.validation";
import { pollGmailAccount } from "@/utils/mail-polling/poll-gmail";
import prisma from "@/utils/prisma";

export const updateMailPollIntervalAction = actionClient
  .metadata({ name: "updateMailPollInterval" })
  .inputSchema(updateMailPollIntervalBody)
  .action(async ({ ctx: { emailAccountId }, parsedInput: { minutes } }) => {
    await prisma.emailAccount.update({
      where: { id: emailAccountId },
      data: { mailPollIntervalMinutes: minutes },
    });
  });

export const pollMailNowAction = actionClient
  .metadata({ name: "pollMailNow" })
  .inputSchema(z.object({}))
  .action(async ({ ctx: { emailAccountId, logger } }) =>
    pollGmailAccount(emailAccountId, logger),
  );
