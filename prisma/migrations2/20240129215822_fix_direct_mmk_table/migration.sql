/*
  Warnings:

  - You are about to drop the column `mmkUserRateId` on the `DirectMmk` table. All the data in the column will be lost.
  - Added the required column `mmkRateId` to the `DirectMmk` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "DirectMmk" DROP CONSTRAINT "DirectMmk_mmkUserRateId_fkey";

-- AlterTable
ALTER TABLE "DirectMmk" DROP COLUMN "mmkUserRateId",
ADD COLUMN     "mmkRateId" INTEGER NOT NULL;

-- AddForeignKey
ALTER TABLE "DirectMmk" ADD CONSTRAINT "DirectMmk_mmkRateId_fkey" FOREIGN KEY ("mmkRateId") REFERENCES "MmkRate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
