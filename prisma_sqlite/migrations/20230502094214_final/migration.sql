/*
  Warnings:

  - You are about to alter the column `dateIndex` on the `graph` table. The data in that column could be lost. The data in that column will be cast from `Int` to `DateTime`.

*/
-- RedefineTables
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_graph" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "referenceId" INTEGER NOT NULL,
    "dateIndex" DATETIME NOT NULL,
    "value" REAL NOT NULL
);
INSERT INTO "new_graph" ("dateIndex", "id", "referenceId", "value") SELECT "dateIndex", "id", "referenceId", "value" FROM "graph";
DROP TABLE "graph";
ALTER TABLE "new_graph" RENAME TO "graph";
PRAGMA foreign_key_check;
PRAGMA foreign_keys=ON;
