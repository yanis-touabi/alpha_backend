/*
  Warnings:

  - You are about to drop the column `bestFwdRateId` on the `FwdTransaction` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "FwdTransaction" DROP CONSTRAINT "FwdTransaction_bestFwdRateId_fkey";

-- AlterTable
ALTER TABLE "FwdTransaction" DROP COLUMN "bestFwdRateId",
ADD COLUMN     "bestFwdRateAskId" INTEGER,
ADD COLUMN     "bestFwdRateBidId" INTEGER;

-- AddForeignKey
ALTER TABLE "FwdTransaction" ADD CONSTRAINT "FwdTransaction_bestFwdRateAskId_fkey" FOREIGN KEY ("bestFwdRateAskId") REFERENCES "BestFwdRate"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FwdTransaction" ADD CONSTRAINT "FwdTransaction_bestFwdRateBidId_fkey" FOREIGN KEY ("bestFwdRateBidId") REFERENCES "BestFwdRate"("id") ON DELETE SET NULL ON UPDATE CASCADE;
