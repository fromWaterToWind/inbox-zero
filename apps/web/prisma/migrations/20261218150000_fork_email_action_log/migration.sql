-- Fork: archive and delete actions for the analytics card without Tinybird
CREATE TABLE "EmailActionLog" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ownerEmail" TEXT NOT NULL,
    "threadId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "actionSource" TEXT NOT NULL,

    CONSTRAINT "EmailActionLog_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "EmailActionLog_ownerEmail_createdAt_idx" ON "EmailActionLog"("ownerEmail", "createdAt");

-- What the rules archived and deleted before this log existed.
INSERT INTO "EmailActionLog" ("id", "createdAt", "ownerEmail", "threadId", "action", "actionSource")
SELECT 'backfill_' || a."id", a."createdAt", lower(e."email"), r."threadId",
  CASE a."type" WHEN 'ARCHIVE' THEN 'archive' ELSE 'delete' END, 'automation'
FROM "ExecutedAction" a
JOIN "ExecutedRule" r ON r."id" = a."executedRuleId"
JOIN "EmailAccount" e ON e."id" = r."emailAccountId"
WHERE a."type" IN ('ARCHIVE', 'DELETE');
