/*
  Warnings:

  - You are about to drop the column `price` on the `NegotiateMmk` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "NegotiateMmk" DROP CONSTRAINT "NegotiateMmk_recipientId_fkey";

-- DropForeignKey
ALTER TABLE "NegotiateMmk" DROP CONSTRAINT "NegotiateMmk_senderId_fkey";

-- DropForeignKey
ALTER TABLE "NegotiateMmk" DROP CONSTRAINT "NegotiateMmk_transactionId_fkey";

-- AlterTable
ALTER TABLE "NegotiateMmk" DROP COLUMN "price",
ALTER COLUMN "recipientId" DROP NOT NULL,
ALTER COLUMN "senderId" DROP NOT NULL,
ALTER COLUMN "transactionId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "NegotiateMmk" ADD CONSTRAINT "NegotiateMmk_recipientId_fkey" FOREIGN KEY ("recipientId") REFERENCES "UserSession"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NegotiateMmk" ADD CONSTRAINT "NegotiateMmk_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "UserSession"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NegotiateMmk" ADD CONSTRAINT "NegotiateMmk_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "MmkTransaction"("id") ON DELETE SET NULL ON UPDATE CASCADE;
