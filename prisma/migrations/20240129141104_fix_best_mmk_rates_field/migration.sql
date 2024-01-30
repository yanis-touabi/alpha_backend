/*
  Warnings:

  - You are about to drop the column `mmkUserRateId` on the `BestMmkRates` table. All the data in the column will be lost.
  - Added the required column `mmkRateId` to the `BestMmkRates` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "BestMmkRates" DROP CONSTRAINT "BestMmkRates_mmkUserRateId_fkey";

-- AlterTable
ALTER TABLE "BestMmkRates" DROP COLUMN "mmkUserRateId",
ADD COLUMN     "mmkRateId" INTEGER NOT NULL;

-- AddForeignKey
ALTER TABLE "BestMmkRates" ADD CONSTRAINT "BestMmkRates_mmkRateId_fkey" FOREIGN KEY ("mmkRateId") REFERENCES "MmkRate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
