/*
  Warnings:

  - You are about to drop the `SessionCurrency` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "SessionCurrency" DROP CONSTRAINT "SessionCurrency_currencyId_fkey";

-- DropForeignKey
ALTER TABLE "SessionCurrency" DROP CONSTRAINT "SessionCurrency_sessionId_fkey";

-- DropTable
DROP TABLE "SessionCurrency";

CREATE OR REPLACE VIEW "FxSessionCurrency" AS
  SELECT DISTINCT "sessionId","currencyId",row_number() OVER () as id
  FROM "SessionRate";

CREATE OR REPLACE VIEW "MmkSessionCurrency" AS
  SELECT DISTINCT "sessionId","currencyId",row_number() OVER () as id
  FROM "SessionMmkRate";