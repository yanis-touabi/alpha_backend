-- SQLBook: Code
/*
  Warnings:

  - You are about to drop the column `type` on the `DirectForward` table. All the data in the column will be lost.
  - You are about to drop the column `mmkUserRateCvId` on the `FwdRate` table. All the data in the column will be lost.
  - You are about to drop the column `mmkUserRateValueId` on the `FwdRate` table. All the data in the column will be lost.
  - You are about to drop the column `rateId` on the `FwdRate` table. All the data in the column will be lost.
  - You are about to drop the column `bestMarketId` on the `Hedged` table. All the data in the column will be lost.
  - You are about to drop the column `bestmmkUserRateDepositId` on the `Hedged` table. All the data in the column will be lost.
  - You are about to drop the column `bestmmkUserRateLoanId` on the `Hedged` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[userSessionId,transactionId]` on the table `Hedged` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `buy` to the `FwdRate` table without a default value. This is not possible if the table is not empty.
  - Added the required column `currencyId` to the `FwdRate` table without a default value. This is not possible if the table is not empty.
  - Added the required column `cvDeposit` to the `FwdRate` table without a default value. This is not possible if the table is not empty.
  - Added the required column `vDeposit` to the `FwdRate` table without a default value. This is not possible if the table is not empty.
  - Added the required column `cvLoan` to the `FwdRate` table without a default value. This is not possible if the table is not empty.
  - Added the required column `vLoan` to the `FwdRate` table without a default value. This is not possible if the table is not empty.
  - Added the required column `sell` to the `FwdRate` table without a default value. This is not possible if the table is not empty.
  - Added the required column `tenorId` to the `FwdRate` table without a default value. This is not possible if the table is not empty.
  - Added the required column `userSessionId` to the `FwdRate` table without a default value. This is not possible if the table is not empty.
  - Added the required column `userSessionId` to the `Hedged` table without a default value. This is not possible if the table is not empty.

*/

-- DROP VIEWS
DROP VIEW public."FairValue";
DROP VIEW public."RealForwardRate";
DROP VIEW public."FwdRealBestMarket";
DROP VIEW public."FwdRank";
DROP VIEW public."FwdPosition";
DROP VIEW public."FwdActiveMarketRate";
DROP VIEW public."FwdMarketRate";
DROP VIEW public."FwdDynamicRate";
DROP VIEW public."FwdCentralRate";
DROP VIEW public."FwdLastQuotation";
DROP VIEW public."FwdLastSessionRate";
DROP VIEW public."FwdUserBlotter";
DROP VIEW public."FwdBlotter";
DROP VIEW public."FwdBestDealers";
DROP VIEW public."FwdFirstQuotation";
DROP VIEW public."FwdBestMarketRate";
DROP VIEW public."FwdBestRateHistory";

DROP VIEW public."FwdRateView";

-- DropForeignKey
ALTER TABLE "FwdRate" DROP CONSTRAINT "FwdRate_mmkUserRateCvId_fkey";

-- DropForeignKey
ALTER TABLE "FwdRate" DROP CONSTRAINT "FwdRate_mmkUserRateValueId_fkey";

-- DropForeignKey
ALTER TABLE "FwdRate" DROP CONSTRAINT "FwdRate_rateId_fkey";

-- DropIndex
DROP INDEX "FwdRate_mmkUserRateCvId_mmkUserRateValueId_rateId_key";

-- AlterTable
ALTER TABLE "DirectForward" DROP COLUMN "type";

-- AlterTable
ALTER TABLE "FwdRate" DROP COLUMN "mmkUserRateCvId",
DROP COLUMN "mmkUserRateValueId",
DROP COLUMN "rateId",
ADD COLUMN     "buy" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "currencyId" INTEGER NOT NULL,
ADD COLUMN     "cvDeposit" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "vDeposit" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "cvLoan" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "vLoan" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "sell" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "tenorId" INTEGER NOT NULL,
ADD COLUMN     "userSessionId" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "Hedged" DROP COLUMN "bestMarketId",
DROP COLUMN "bestmmkUserRateDepositId",
DROP COLUMN "bestmmkUserRateLoanId",
ADD COLUMN     "mmkTransactionDepositId" INTEGER,
ADD COLUMN     "mmkTransactionLoanId" INTEGER,
ADD COLUMN     "spotTransactionId" INTEGER,
ADD COLUMN     "userSessionId" INTEGER NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Hedged_userSessionId_transactionId_key" ON "Hedged"("userSessionId", "transactionId");

-- AddForeignKey
ALTER TABLE "FwdRate" ADD CONSTRAINT "FwdRate_userSessionId_fkey" FOREIGN KEY ("userSessionId") REFERENCES "UserSession"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FwdRate" ADD CONSTRAINT "FwdRate_currencyId_fkey" FOREIGN KEY ("currencyId") REFERENCES "Currency"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FwdRate" ADD CONSTRAINT "FwdRate_tenorId_fkey" FOREIGN KEY ("tenorId") REFERENCES "Tenor"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Hedged" ADD CONSTRAINT "Hedged_mmkTransactionDepositId_fkey" FOREIGN KEY ("mmkTransactionDepositId") REFERENCES "MmkTransaction"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Hedged" ADD CONSTRAINT "Hedged_mmkTransactionLoanId_fkey" FOREIGN KEY ("mmkTransactionLoanId") REFERENCES "MmkTransaction"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Hedged" ADD CONSTRAINT "Hedged_userSessionId_fkey" FOREIGN KEY ("userSessionId") REFERENCES "UserSession"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Hedged" ADD CONSTRAINT "Hedged_spotTransactionId_fkey" FOREIGN KEY ("spotTransactionId") REFERENCES "SpotTransaction"("id") ON DELETE SET NULL ON UPDATE CASCADE;
