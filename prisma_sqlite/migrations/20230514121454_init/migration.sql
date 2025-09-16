/*
  Warnings:

  - You are about to drop the `graph` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the column `referenceId` on the `alfaGraph` table. All the data in the column will be lost.
  - Added the required column `idGraph` to the `alfaGraph` table without a default value. This is not possible if the table is not empty.

*/
-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "graph";
PRAGMA foreign_keys=on;

-- RedefineTables
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_alfaGraph" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "dateIndex" DATETIME NOT NULL,
    "value" REAL NOT NULL,
    "idGraph" INTEGER NOT NULL
);
INSERT INTO "new_alfaGraph" ("dateIndex", "id", "value") SELECT "dateIndex", "id", "value" FROM "alfaGraph";
DROP TABLE "alfaGraph";
ALTER TABLE "new_alfaGraph" RENAME TO "alfaGraph";
PRAGMA foreign_key_check;
PRAGMA foreign_keys=ON;
