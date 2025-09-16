-- CreateTable
CREATE TABLE "graph" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "referenceId" INTEGER NOT NULL,
    "dateIndex" INTEGER NOT NULL,
    "low" REAL NOT NULL,
    "high" REAL NOT NULL,
    "open" REAL NOT NULL,
    "close" REAL NOT NULL
);
