// Fork: reads the thread of a sorted mail for a Claude draft.
import { internalDateToDate, sortByInternalDate } from "@/utils/date";
import { isSameEmailAddress } from "@/utils/email";
import type { EmailProvider } from "@/utils/email/types";
import { getEmailForLLM } from "@/utils/get-email-from-message";
import type { ConversationMessage } from "@/utils/claude-drafts/prompt";
import type { ParsedMessage } from "@/utils/types";

const MAX_THREAD_MESSAGES = 6;

export type DraftableThread =
  | {
      kind: "draftable";
      lastMessage: ParsedMessage;
      messages: ConversationMessage[];
    }
  | { kind: "answered" }
  | { kind: "empty" };

/** The thread, unless the user wrote the last message: then it needs no draft. */
export async function readDraftableThread({
  provider,
  threadId,
  userEmail,
}: {
  provider: EmailProvider;
  threadId: string;
  userEmail: string;
}): Promise<DraftableThread> {
  const thread = (await provider.getThreadMessages(threadId)).sort(
    sortByInternalDate("asc"),
  );
  const lastMessage = thread.at(-1);
  if (!lastMessage) return { kind: "empty" };
  if (isSameEmailAddress(lastMessage.headers.from, userEmail))
    return { kind: "answered" };

  return {
    kind: "draftable",
    lastMessage,
    messages: thread.slice(-MAX_THREAD_MESSAGES).map(toConversationMessage),
  };
}

function toConversationMessage(message: ParsedMessage): ConversationMessage {
  const email = getEmailForLLM(message, {
    extractReply: true,
    removeForwarded: false,
  });
  return {
    from: email.from,
    date: internalDateToDate(message.internalDate),
    subject: email.subject,
    content: email.content,
  };
}
