/*
  Warnings:

  - You are about to drop the column `sessionCurrencyId` on the `SpotUserScore` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[userSessionId,currencyId]` on the table `SpotUserScore` will be added. If there are existing duplicate values, this will fail.

*/
-- DropForeignKey
ALTER TABLE "SpotUserScore" DROP CONSTRAINT "SpotUserScore_sessionCurrencyId_fkey";

-- DropIndex
DROP INDEX "SpotUserScore_userSessionId_sessionCurrencyId_key";

-- AlterTable
ALTER TABLE "SpotUserScore" DROP COLUMN "sessionCurrencyId",
ADD COLUMN     "currencyId" INTEGER;

-- CreateIndex
CREATE UNIQUE INDEX "SpotUserScore_userSessionId_currencyId_key" ON "SpotUserScore"("userSessionId", "currencyId");

-- AddForeignKey
ALTER TABLE "SpotUserScore" ADD CONSTRAINT "SpotUserScore_currencyId_fkey" FOREIGN KEY ("currencyId") REFERENCES "Currency"("id") ON DELETE SET NULL ON UPDATE CASCADE;
