-- CreateTable
CREATE TABLE "Market" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "Market_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MarketSession" (
    "id" SERIAL NOT NULL,
    "sessionId" INTEGER NOT NULL,
    "marketId" INTEGER NOT NULL,

    CONSTRAINT "MarketSession_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "MarketSession_sessionId_marketId_key" ON "MarketSession"("sessionId", "marketId");

-- AddForeignKey
ALTER TABLE "MarketSession" ADD CONSTRAINT "MarketSession_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "Session"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MarketSession" ADD CONSTRAINT "MarketSession_marketId_fkey" FOREIGN KEY ("marketId") REFERENCES "Market"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
