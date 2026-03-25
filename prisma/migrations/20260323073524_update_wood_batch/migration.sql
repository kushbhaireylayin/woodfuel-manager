/*
  Warnings:

  - You are about to drop the `UsageLog` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `User` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `WoodBatch` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "UsageLog";
PRAGMA foreign_keys=on;

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "User";
PRAGMA foreign_keys=on;

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "WoodBatch";
PRAGMA foreign_keys=on;

-- CreateTable
CREATE TABLE "users" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'COOK',
    "phone" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "wood_batches" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "batchCode" TEXT NOT NULL,
    "woodType" TEXT NOT NULL,
    "volume" REAL NOT NULL,
    "unit" TEXT NOT NULL DEFAULT 'kg',
    "currentStatus" TEXT NOT NULL DEFAULT 'GREEN',
    "location" TEXT,
    "dateIn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dryingEndDate" DATETIME,
    "notes" TEXT,
    "createdById" INTEGER NOT NULL,
    "userId" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "wood_batches_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "usage_logs" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "batchId" INTEGER NOT NULL,
    "usedById" INTEGER NOT NULL,
    "volumeUsed" REAL NOT NULL,
    "mealType" TEXT NOT NULL,
    "notes" TEXT,
    "usedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "usage_logs_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "wood_batches" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "usage_logs_usedById_fkey" FOREIGN KEY ("usedById") REFERENCES "users" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "wood_batches_batchCode_key" ON "wood_batches"("batchCode");
