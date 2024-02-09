/*
  Warnings:

  - You are about to drop the column `FwdRateId` on the `DirectForward` table. All the data in the column will be lost.
  - Added the required column `fwdRateId` to the `DirectForward` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "DirectForward" DROP CONSTRAINT "DirectForward_FwdRateId_fkey";

-- AlterTable
ALTER TABLE "DirectForward" DROP COLUMN "FwdRateId",
ADD COLUMN     "fwdRateId" INTEGER NOT NULL;

-- AddForeignKey
ALTER TABLE "DirectForward" ADD CONSTRAINT "DirectForward_fwdRateId_fkey" FOREIGN KEY ("fwdRateId") REFERENCES "FwdRate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
