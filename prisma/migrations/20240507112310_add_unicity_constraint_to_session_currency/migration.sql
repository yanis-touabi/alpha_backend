/*
  Warnings:

  - A unique constraint covering the columns `[sessionId,currencyId,baseCurrencyId]` on the table `SessionCurrency` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "SessionCurrency_sessionId_currencyId_baseCurrencyId_key" ON "SessionCurrency"("sessionId", "currencyId", "baseCurrencyId");
