import { z } from "zod";
import { MAIL_POLL_INTERVAL_OPTIONS } from "@/utils/mail-polling/options";

export const updateMailPollIntervalBody = z.object({
  minutes: z
    .number()
    .int()
    .refine((m) =>
      (MAIL_POLL_INTERVAL_OPTIONS as readonly number[]).includes(m),
    )
    .nullable(),
});
export type UpdateMailPollIntervalBody = z.infer<
  typeof updateMailPollIntervalBody
>;
