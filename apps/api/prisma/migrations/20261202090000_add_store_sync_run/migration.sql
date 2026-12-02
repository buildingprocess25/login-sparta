-- CreateEnum
CREATE TYPE "StoreSyncStatus" AS ENUM ('RUNNING', 'SUCCESS', 'FAILED');

-- CreateTable
-- startedAt sengaja tanpa DEFAULT CURRENT_TIMESTAMP: aplikasi selalu mengisinya
-- dalam UTC, jadi zona waktu server DB tidak ikut menentukan.
CREATE TABLE "StoreSyncRun" (
    "id" TEXT NOT NULL,
    "trigger" TEXT NOT NULL,
    "triggeredById" TEXT,
    "status" "StoreSyncStatus" NOT NULL DEFAULT 'RUNNING',
    "startedAt" TIMESTAMP(3) NOT NULL,
    "finishedAt" TIMESTAMP(3),
    "sheetRowCount" INTEGER,
    "addedCount" INTEGER NOT NULL DEFAULT 0,
    "updatedCount" INTEGER NOT NULL DEFAULT 0,
    "reactivatedCount" INTEGER NOT NULL DEFAULT 0,
    "unchangedCount" INTEGER NOT NULL DEFAULT 0,
    "notInSheetCount" INTEGER NOT NULL DEFAULT 0,
    "issueCount" INTEGER NOT NULL DEFAULT 0,
    "details" JSONB,
    "errorMessage" TEXT,

    CONSTRAINT "StoreSyncRun_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "StoreSyncRun_startedAt_idx" ON "StoreSyncRun"("startedAt");
