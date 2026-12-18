import { z } from "zod";

// Fork: labels whose mails are never trashed automatically.
export const saveProtectedLabelsBody = z.object({
  labelNames: z.array(z.string().trim().min(1).max(200)).max(50),
});
