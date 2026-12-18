import { z } from "zod";

// Fork: which rule's mails get a Claude draft (null = off) and how to write it.
export const saveClaudeDraftSettingsBody = z.object({
  ruleId: z.string().min(1).nullable(),
  instructions: z.string().max(4000),
});
export type SaveClaudeDraftSettingsBody = z.infer<
  typeof saveClaudeDraftSettingsBody
>;
