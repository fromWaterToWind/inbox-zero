-- Fork: Claude drafts replies through the Mac app and the user's Claude subscription
CREATE TYPE "ClaudeDraftStatus" AS ENUM ('DRAFTED', 'FAILED', 'SKIPPED');

ALTER TABLE "EmailAccount" ADD COLUMN "claudeDraftRuleId" TEXT,
ADD COLUMN "claudeDraftInstructions" TEXT,
ADD COLUMN "claudeDraftsSince" TIMESTAMP(3);

CREATE TABLE "ClaudeDraft" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "status" "ClaudeDraftStatus" NOT NULL,
    "draftId" TEXT,
    "error" TEXT,
    "attempts" INTEGER NOT NULL DEFAULT 1,
    "executedRuleId" TEXT NOT NULL,
    "emailAccountId" TEXT NOT NULL,

    CONSTRAINT "ClaudeDraft_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ClaudeDraft_executedRuleId_key" ON "ClaudeDraft"("executedRuleId");
CREATE INDEX "ClaudeDraft_emailAccountId_updatedAt_idx" ON "ClaudeDraft"("emailAccountId", "updatedAt");

ALTER TABLE "ClaudeDraft" ADD CONSTRAINT "ClaudeDraft_executedRuleId_fkey" FOREIGN KEY ("executedRuleId") REFERENCES "ExecutedRule"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ClaudeDraft" ADD CONSTRAINT "ClaudeDraft_emailAccountId_fkey" FOREIGN KEY ("emailAccountId") REFERENCES "EmailAccount"("id") ON DELETE CASCADE ON UPDATE CASCADE;
