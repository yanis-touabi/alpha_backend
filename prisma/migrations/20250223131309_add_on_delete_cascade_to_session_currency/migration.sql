-- DropForeignKey
ALTER TABLE "SessionCurrency" DROP CONSTRAINT "SessionCurrency_sessionId_fkey";

-- AddForeignKey
ALTER TABLE "SessionCurrency" ADD CONSTRAINT "SessionCurrency_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "Session"("id") ON DELETE CASCADE ON UPDATE CASCADE;
