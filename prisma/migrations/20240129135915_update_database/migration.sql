/*
  Warnings:

  - You are about to drop the column `ask` on the `MmkTransaction` table. All the data in the column will be lost.
  - You are about to drop the column `bid` on the `MmkTransaction` table. All the data in the column will be lost.
  - You are about to drop the column `currencyId` on the `MmkTransaction` table. All the data in the column will be lost.
  - You are about to drop the column `sessionId` on the `MmkTransaction` table. All the data in the column will be lost.
  - You are about to drop the column `tenorId` on the `MmkTransaction` table. All the data in the column will be lost.
  - You are about to drop the `BestMmkUserRates` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `MTransaction` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `MmkDirectTransaction` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `MmkUserRates` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "BestMmkUserRates" DROP CONSTRAINT "BestMmkUserRates_mmkUserRateId_fkey";

-- DropForeignKey
ALTER TABLE "CorporateSwap" DROP CONSTRAINT "CorporateSwap_mmkRateId_fkey";

-- DropForeignKey
ALTER TABLE "FwdRates" DROP CONSTRAINT "FwdRates_mmkUserRatesCvId_fkey";

-- DropForeignKey
ALTER TABLE "FwdRates" DROP CONSTRAINT "FwdRates_mmkUserRatesValueId_fkey";

-- DropForeignKey
ALTER TABLE "MTransaction" DROP CONSTRAINT "MTransaction_sessionMmkRateId_fkey";

-- DropForeignKey
ALTER TABLE "MmkCorporate" DROP CONSTRAINT "MmkCorporate_transactionId_fkey";

-- DropForeignKey
ALTER TABLE "MmkDirectTransaction" DROP CONSTRAINT "MmkDirectTransaction_mmkUserRateId_fkey";

-- DropForeignKey
ALTER TABLE "MmkDirectTransaction" DROP CONSTRAINT "MmkDirectTransaction_recipientId_fkey";

-- DropForeignKey
ALTER TABLE "MmkDirectTransaction" DROP CONSTRAINT "MmkDirectTransaction_transactionId_fkey";

-- DropForeignKey
ALTER TABLE "MmkTransaction" DROP CONSTRAINT "MmkTransaction_currencyId_fkey";

-- DropForeignKey
ALTER TABLE "MmkTransaction" DROP CONSTRAINT "MmkTransaction_sessionId_fkey";

-- DropForeignKey
ALTER TABLE "MmkTransaction" DROP CONSTRAINT "MmkTransaction_tenorId_fkey";

-- DropForeignKey
ALTER TABLE "MmkUserRates" DROP CONSTRAINT "MmkUserRates_currencyId_fkey";

-- DropForeignKey
ALTER TABLE "MmkUserRates" DROP CONSTRAINT "MmkUserRates_tenorId_fkey";

-- DropForeignKey
ALTER TABLE "MmkUserRates" DROP CONSTRAINT "MmkUserRates_userSessionId_fkey";

-- DropForeignKey
ALTER TABLE "NegotiateMmk" DROP CONSTRAINT "NegotiateMmk_transactionId_fkey";

-- AlterTable
ALTER TABLE "MmkTransaction" DROP COLUMN "ask",
DROP COLUMN "bid",
DROP COLUMN "currencyId",
DROP COLUMN "sessionId",
DROP COLUMN "tenorId",
ADD COLUMN     "dynamicRate" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "sessionMmkRateId" INTEGER,
ADD COLUMN     "time" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "type" BOOLEAN;

-- DropTable
DROP TABLE "BestMmkUserRates";

-- DropTable
DROP TABLE "MTransaction";

-- DropTable
DROP TABLE "MmkDirectTransaction";

-- DropTable
DROP TABLE "MmkUserRates";

-- CreateTable
CREATE TABLE "MmkRate" (
    "id" SERIAL NOT NULL,
    "deposit" DOUBLE PRECISION NOT NULL,
    "loan" DOUBLE PRECISION NOT NULL,
    "tenorId" INTEGER NOT NULL,
    "currencyId" INTEGER NOT NULL,
    "userSessionId" INTEGER NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MmkRate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BestMmkRates" (
    "id" SERIAL NOT NULL,
    "type" BOOLEAN NOT NULL,
    "mmkUserRateId" INTEGER NOT NULL,

    CONSTRAINT "BestMmkRates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DirectMmk" (
    "id" SERIAL NOT NULL,
    "transactionId" INTEGER NOT NULL,
    "mmkUserRateId" INTEGER NOT NULL,
    "recipientId" INTEGER NOT NULL,

    CONSTRAINT "DirectMmk_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "MmkTransaction" ADD CONSTRAINT "MmkTransaction_sessionMmkRateId_fkey" FOREIGN KEY ("sessionMmkRateId") REFERENCES "SessionMmkRate"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MmkRate" ADD CONSTRAINT "MmkRate_tenorId_fkey" FOREIGN KEY ("tenorId") REFERENCES "Tenor"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MmkRate" ADD CONSTRAINT "MmkRate_currencyId_fkey" FOREIGN KEY ("currencyId") REFERENCES "Currency"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MmkRate" ADD CONSTRAINT "MmkRate_userSessionId_fkey" FOREIGN KEY ("userSessionId") REFERENCES "UserSession"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BestMmkRates" ADD CONSTRAINT "BestMmkRates_mmkUserRateId_fkey" FOREIGN KEY ("mmkUserRateId") REFERENCES "MmkRate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MmkCorporate" ADD CONSTRAINT "MmkCorporate_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "MmkTransaction"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DirectMmk" ADD CONSTRAINT "DirectMmk_mmkUserRateId_fkey" FOREIGN KEY ("mmkUserRateId") REFERENCES "MmkRate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DirectMmk" ADD CONSTRAINT "DirectMmk_recipientId_fkey" FOREIGN KEY ("recipientId") REFERENCES "UserSession"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DirectMmk" ADD CONSTRAINT "DirectMmk_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "MmkTransaction"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NegotiateMmk" ADD CONSTRAINT "NegotiateMmk_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "MmkTransaction"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FwdRates" ADD CONSTRAINT "FwdRates_mmkUserRatesValueId_fkey" FOREIGN KEY ("mmkUserRatesValueId") REFERENCES "MmkRate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FwdRates" ADD CONSTRAINT "FwdRates_mmkUserRatesCvId_fkey" FOREIGN KEY ("mmkUserRatesCvId") REFERENCES "MmkRate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
