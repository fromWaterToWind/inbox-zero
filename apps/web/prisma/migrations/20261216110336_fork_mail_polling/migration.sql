-- Fork: Gmail polling instead of Pub/Sub
ALTER TABLE "EmailAccount" ADD COLUMN "mailPollIntervalMinutes" INTEGER,
ADD COLUMN "mailLastPolledAt" TIMESTAMP(3);
