-- AlterTable
ALTER TABLE "UsageLog" ADD COLUMN "notes" TEXT;

-- AlterTable
ALTER TABLE "WoodBatch" ADD COLUMN "dryingEndDate" DATETIME;
ALTER TABLE "WoodBatch" ADD COLUMN "location" TEXT;
ALTER TABLE "WoodBatch" ADD COLUMN "notes" TEXT;
