/*
  Warnings:

  - You are about to drop the column `mmkUserRateId` on the `BestMmkRate` table. All the data in the column will be lost.
  - Added the required column `mmkRateId` to the `BestMmkRate` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "BestMmkRate" DROP CONSTRAINT "BestMmkRate_mmkUserRateId_fkey";

-- AlterTable
ALTER TABLE "BestMmkRate" DROP COLUMN "mmkUserRateId",
ADD COLUMN     "mmkRateId" INTEGER NOT NULL;

-- AddForeignKey
ALTER TABLE "BestMmkRate" ADD CONSTRAINT "BestMmkRate_mmkRateId_fkey" FOREIGN KEY ("mmkRateId") REFERENCES "MmkRate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
