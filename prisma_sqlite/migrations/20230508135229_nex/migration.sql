-- CreateTable
CREATE TABLE "alfaGraph" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "referenceId" INTEGER NOT NULL,
    "dateIndex" DATETIME NOT NULL,
    "value" REAL NOT NULL
);
