/*
  Warnings:

  - The `pnlStatic` column on the `AdminSpotTransaction` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- AlterTable
ALTER TABLE "AdminSpotTransaction" DROP COLUMN "pnlStatic",
ADD COLUMN     "pnlStatic" DOUBLE PRECISION[];
