import { z } from "zod";
import { isTinybirdEnabled, tb } from "./client";

const tinybirdEmailAction = z.object({
  ownerEmail: z.string(),
  threadId: z.string(),
  action: z.enum(["archive", "delete"]),
  actionSource: z.enum(["user", "automation"]),
  timestamp: z.number(),
});

export type TinybirdEmailAction = z.infer<typeof tinybirdEmailAction>;

const tinybirdPublishEmailAction = tb.buildIngestEndpoint({
  datasource: "email_action",
  event: tinybirdEmailAction,
});

// Fork: installs without Tinybird keep the actions in their own database. The
// web app sets the recorder at start (see apps/web/utils/email-actions). It
// lives on globalThis because Next.js may load this module more than once.
type EmailActionRecorder = (event: TinybirdEmailAction) => Promise<void>;
const RECORDER_KEY = Symbol.for("inboxzero.emailActionRecorder");
type RecorderHolder = { [RECORDER_KEY]?: EmailActionRecorder };

export function setEmailActionRecorder(recorder: EmailActionRecorder) {
  (globalThis as RecorderHolder)[RECORDER_KEY] = recorder;
}

export async function publishEmailAction(
  event: TinybirdEmailAction,
): Promise<void> {
  await (globalThis as RecorderHolder)[RECORDER_KEY]?.(event);
  if (!isTinybirdEnabled()) return;
  await tinybirdPublishEmailAction(event);
}

// Helper functions for specific actions
export const publishArchive = (params: Omit<TinybirdEmailAction, "action">) =>
  publishEmailAction({ ...params, action: "archive" });

export const publishDelete = (params: Omit<TinybirdEmailAction, "action">) =>
  publishEmailAction({ ...params, action: "delete" });
