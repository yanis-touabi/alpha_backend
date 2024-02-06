-- AlterTable
ALTER TABLE "MmkTransaction" ADD COLUMN     "bestMmkRatesDepositId" INTEGER,
ADD COLUMN     "bestMmkRatesLoanId" INTEGER;

-- AddForeignKey
ALTER TABLE "MmkTransaction" ADD CONSTRAINT "MmkTransaction_bestMmkRatesDepositId_fkey" FOREIGN KEY ("bestMmkRatesDepositId") REFERENCES "BestMmkRates"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MmkTransaction" ADD CONSTRAINT "MmkTransaction_bestMmkRatesLoanId_fkey" FOREIGN KEY ("bestMmkRatesLoanId") REFERENCES "BestMmkRates"("id") ON DELETE SET NULL ON UPDATE CASCADE;
