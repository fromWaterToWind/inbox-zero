// Fork: a delete rule schedules the delete 14 days ahead. Turning the switch
// off must also drop those pending deletes, or the mails still go
// (report 19.12.: Apple kept being deleted after the switch was turned off).
import { ActionType, ScheduledActionStatus } from "@/generated/prisma/enums";
import prisma from "@/utils/prisma";

export async function cancelScheduledDeletes(
  emailAccountId: string,
  senders: string[],
) {
  if (!senders.length) return;
  const messages = await prisma.emailMessage.findMany({
    where: {
      emailAccountId,
      from: { in: senders, mode: "insensitive" },
    },
    select: { messageId: true },
  });
  if (!messages.length) return;
  await prisma.scheduledAction.updateMany({
    where: {
      emailAccountId,
      actionType: ActionType.DELETE,
      status: ScheduledActionStatus.PENDING,
      messageId: { in: messages.map((message) => message.messageId) },
    },
    data: { status: ScheduledActionStatus.CANCELLED },
  });
}
