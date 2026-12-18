// Fork: which sender-list switches are on, by sender.
import { NextResponse } from "next/server";
import { withEmailAccount } from "@/utils/middleware";
import { getSenderRuleStates } from "@/utils/sender-rules/sender-rules";

export type SenderRuleStatesResponse = Awaited<
  ReturnType<typeof getSenderRuleStates>
>;

export const GET = withEmailAccount("user/sender-rules", async (request) => {
  const states = await getSenderRuleStates(request.auth.emailAccountId);
  return NextResponse.json(states);
});
