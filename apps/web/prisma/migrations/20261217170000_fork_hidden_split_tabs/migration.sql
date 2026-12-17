-- Fork: hide tabs from the tab bar
ALTER TABLE "EmailAccount" ADD COLUMN "mailHiddenSplitIds" TEXT[] DEFAULT ARRAY[]::TEXT[];
