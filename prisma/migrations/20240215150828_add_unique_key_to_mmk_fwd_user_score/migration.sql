/*
  Warnings:

  - A unique constraint covering the columns `[userSessionId,currencyId,tenorId]` on the table `FwdUserScore` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[userSessionId,currencyId,tenorId]` on the table `MmkUserScore` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "FwdUserScore_userSessionId_currencyId_key";

-- DropIndex
DROP INDEX "MmkUserScore_userSessionId_currencyId_key";

-- CreateIndex
CREATE UNIQUE INDEX "FwdUserScore_userSessionId_currencyId_tenorId_key" ON "FwdUserScore"("userSessionId", "currencyId", "tenorId");

-- CreateIndex
CREATE UNIQUE INDEX "MmkUserScore_userSessionId_currencyId_tenorId_key" ON "MmkUserScore"("userSessionId", "currencyId", "tenorId");
