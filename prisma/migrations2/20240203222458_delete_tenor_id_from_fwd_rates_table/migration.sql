/*
  Warnings:

  - You are about to drop the column `tenorId` on the `FwdRates` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "FwdRate" DROP CONSTRAINT "FwdRates_tenorId_fkey";

-- AlterTable
ALTER TABLE "FwdRate" DROP COLUMN "tenorId";

-- DropEnum
DROP TYPE "Type";
