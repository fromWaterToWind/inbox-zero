"use server";

// Fork: settings of the Claude drafts. Turning them on starts from now, so the
// old pile of mails does not get drafts.
import { actionClient } from "@/utils/actions/safe-action";
import { saveClaudeDraftSettingsBody } from "@/utils/actions/claude-drafts.validation";
import prisma from "@/utils/prisma";
import { SafeError } from "@/utils/error";

export const saveClaudeDraftSettingsAction = actionClient
  .metadata({ name: "saveClaudeDraftSettings" })
  .inputSchema(saveClaudeDraftSettingsBody)
  .action(
    async ({
      ctx: { emailAccountId },
      parsedInput: { ruleId, instructions },
    }) => {
      if (ruleId) {
        const rule = await prisma.rule.findFirst({
          where: { id: ruleId, emailAccountId },
          select: { id: true },
        });
        if (!rule) throw new SafeError("Rule not found");
      }

      const current = await prisma.emailAccount.findUnique({
        where: { id: emailAccountId },
        select: { claudeDraftRuleId: true },
      });
      const turningOn = !!ruleId && !current?.claudeDraftRuleId;

      await prisma.emailAccount.update({
        where: { id: emailAccountId },
        data: {
          claudeDraftRuleId: ruleId,
          claudeDraftInstructions: instructions.trim() || null,
          ...(turningOn ? { claudeDraftsSince: new Date() } : {}),
        },
      });
    },
  );
