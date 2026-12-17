-- Fork: send the digest at several times a day
ALTER TABLE "Schedule" ADD COLUMN "extraTimesOfDay" TIMESTAMP(3)[] DEFAULT ARRAY[]::TIMESTAMP(3)[];
