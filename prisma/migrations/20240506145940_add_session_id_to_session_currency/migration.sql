/*
  Warnings:

  - Added the required column `sessionId` to the `SessionCurrency` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "SessionCurrency" ADD COLUMN     "sessionId" INTEGER NOT NULL;

-- AddForeignKey
ALTER TABLE "SessionCurrency" ADD CONSTRAINT "SessionCurrency_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "Session"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
