/*
  Warnings:

  - You are about to drop the column `tenorId` on the `FwdRates` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "FwdRates" DROP CONSTRAINT "FwdRates_tenorId_fkey";

-- AlterTable
ALTER TABLE "FwdRates" DROP COLUMN "tenorId";

-- DropEnum
DROP TYPE "Type";
