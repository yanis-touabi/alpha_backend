-- AlterTable
ALTER TABLE "MmkTransaction" ADD COLUMN     "bestMmkRateDepositId" INTEGER,
ADD COLUMN     "bestMmkRateLoanId" INTEGER;

-- AddForeignKey
ALTER TABLE "MmkTransaction" ADD CONSTRAINT "MmkTransaction_bestMmkRateDepositId_fkey" FOREIGN KEY ("bestMmkRateDepositId") REFERENCES "BestMmkRate"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MmkTransaction" ADD CONSTRAINT "MmkTransaction_bestMmkRateLoanId_fkey" FOREIGN KEY ("bestMmkRateLoanId") REFERENCES "BestMmkRate"("id") ON DELETE SET NULL ON UPDATE CASCADE;
