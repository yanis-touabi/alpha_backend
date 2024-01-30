/*
  Warnings:

  - You are about to drop the column `bestFwdRatesId` on the `FwdTransaction` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "FwdTransaction" DROP CONSTRAINT "FwdTransaction_bestFwdRatesId_fkey";

-- AlterTable
ALTER TABLE "FwdTransaction" DROP COLUMN "bestFwdRatesId",
ADD COLUMN     "bestFwdRatesAskId" INTEGER,
ADD COLUMN     "bestFwdRatesBidId" INTEGER;

-- AddForeignKey
ALTER TABLE "FwdTransaction" ADD CONSTRAINT "FwdTransaction_bestFwdRatesAskId_fkey" FOREIGN KEY ("bestFwdRatesAskId") REFERENCES "BestFwdRates"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FwdTransaction" ADD CONSTRAINT "FwdTransaction_bestFwdRatesBidId_fkey" FOREIGN KEY ("bestFwdRatesBidId") REFERENCES "BestFwdRates"("id") ON DELETE SET NULL ON UPDATE CASCADE;
