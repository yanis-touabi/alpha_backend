/*
  Warnings:

  - You are about to drop the column `close` on the `graph` table. All the data in the column will be lost.
  - You are about to drop the column `high` on the `graph` table. All the data in the column will be lost.
  - You are about to drop the column `low` on the `graph` table. All the data in the column will be lost.
  - You are about to drop the column `open` on the `graph` table. All the data in the column will be lost.
  - Added the required column `value` to the `graph` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_graph" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "referenceId" INTEGER NOT NULL,
    "dateIndex" INTEGER NOT NULL,
    "value" REAL NOT NULL
);
INSERT INTO "new_graph" ("dateIndex", "id", "referenceId") SELECT "dateIndex", "id", "referenceId" FROM "graph";
DROP TABLE "graph";
ALTER TABLE "new_graph" RENAME TO "graph";
PRAGMA foreign_key_check;
PRAGMA foreign_keys=ON;
