-- Fork: labels whose mails are never trashed automatically
ALTER TABLE "EmailAccount" ADD COLUMN "protectedLabelNames" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- Fork: sender-list deletes were counted twice (per thread and as a bulk
-- action). Keep the first entry of a thread and action within an hour.
DELETE FROM "EmailActionLog" a
USING "EmailActionLog" b
WHERE a."ownerEmail" = b."ownerEmail"
  AND a."threadId" = b."threadId"
  AND a."action" = b."action"
  AND (b."createdAt", b."id") < (a."createdAt", a."id")
  AND a."createdAt" - b."createdAt" < interval '1 hour';
