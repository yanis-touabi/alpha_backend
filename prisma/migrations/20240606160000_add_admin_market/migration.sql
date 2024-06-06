/*
  Warnings:

  - Added the required column `price` to the `NegotiateMmk` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "NegotiateMmk" ADD COLUMN     "price" DOUBLE PRECISION NOT NULL;

-- CreateTable
CREATE TABLE "AdminSpotTransaction" (
    "id" SERIAL NOT NULL,
    "transactionId" INTEGER NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "price" DOUBLE PRECISION NOT NULL,
    "adminId" INTEGER NOT NULL,
    "userRateId" INTEGER,
    "time" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdminSpotTransaction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdminMmkTransaction" (
    "id" SERIAL NOT NULL,
    "transactionId" INTEGER NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "price" DOUBLE PRECISION NOT NULL,
    "adminId" INTEGER NOT NULL,
    "userMmkRateId" INTEGER,
    "time" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdminMmkTransaction_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "AdminSpotTransaction" ADD CONSTRAINT "AdminSpotTransaction_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "SpotTransaction"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdminSpotTransaction" ADD CONSTRAINT "AdminSpotTransaction_userRateId_fkey" FOREIGN KEY ("userRateId") REFERENCES "SpotRate"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdminSpotTransaction" ADD CONSTRAINT "AdminSpotTransaction_adminId_fkey" FOREIGN KEY ("adminId") REFERENCES "Admin"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdminMmkTransaction" ADD CONSTRAINT "AdminMmkTransaction_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "MmkTransaction"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdminMmkTransaction" ADD CONSTRAINT "AdminMmkTransaction_userMmkRateId_fkey" FOREIGN KEY ("userMmkRateId") REFERENCES "MmkRate"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdminMmkTransaction" ADD CONSTRAINT "AdminMmkTransaction_adminId_fkey" FOREIGN KEY ("adminId") REFERENCES "Admin"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
