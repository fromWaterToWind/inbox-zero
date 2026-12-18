import { z } from "zod";

// Fork: the two switches of the sender list; a missing one stays as it is.
export const changeSenderRulesSchema = z.object({
  froms: z.array(z.string().trim().min(1)).min(1),
  digest: z.boolean().optional(),
  deleteAfter14Days: z.boolean().optional(),
});
export type ChangeSenderRulesBody = z.infer<typeof changeSenderRulesSchema>;
