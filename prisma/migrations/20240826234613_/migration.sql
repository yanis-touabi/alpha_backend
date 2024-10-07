-- SQLBook: Code
-- CreateTable
CREATE TABLE "SuperUser" (
    "id" SERIAL NOT NULL,
    "maxSession" INTEGER NOT NULL DEFAULT 0,
    "adminId" INTEGER,

    CONSTRAINT "SuperUser_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "User" (
    "id" SERIAL NOT NULL,
    "fullname" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "pass" TEXT NOT NULL,
    "baned" BOOLEAN NOT NULL DEFAULT false,
    "phone" INTEGER NOT NULL,
    "role" BOOLEAN NOT NULL DEFAULT true,
    "created" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastLogin" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Admin" (
    "id" SERIAL NOT NULL,
    "permissionLevel" INTEGER NOT NULL DEFAULT 0,
    "isAdminLogged" BOOLEAN NOT NULL DEFAULT false,
    "maxSession" INTEGER NOT NULL DEFAULT 0,
    "userId" INTEGER,

    CONSTRAINT "Admin_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdminSession" (
    "id" SERIAL NOT NULL,
    "adminId" INTEGER,
    "sessionId" INTEGER,
    "type" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "AdminSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Session" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "numComp" INTEGER NOT NULL,
    "startedPos" DOUBLE PRECISION NOT NULL,
    "limit" DOUBLE PRECISION NOT NULL,
    "direct" DOUBLE PRECISION NOT NULL,
    "starting" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "interval" INTEGER NOT NULL,
    "defaultCurrencyId" INTEGER,
    "positionLimit" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Market" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "link" TEXT NOT NULL,

    CONSTRAINT "Market_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MarketSession" (
    "id" SERIAL NOT NULL,
    "sessionId" INTEGER NOT NULL,
    "marketId" INTEGER NOT NULL,

    CONSTRAINT "MarketSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Team" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "sessionId" INTEGER NOT NULL,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "created" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Team_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserTeam" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "teamId" INTEGER NOT NULL,
    "isLoggedIn" BOOLEAN NOT NULL DEFAULT false,
    "login" BOOLEAN NOT NULL DEFAULT false,
    "isBanned" BOOLEAN NOT NULL DEFAULT false,
    "creationDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserTeam_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserTeamPrivilege" (
    "id" SERIAL NOT NULL,
    "marketId" INTEGER NOT NULL,
    "userTeamId" INTEGER NOT NULL,
    "canDirect" BOOLEAN NOT NULL DEFAULT false,
    "canNegotiate" BOOLEAN NOT NULL DEFAULT false,
    "canCorporate" BOOLEAN NOT NULL DEFAULT false,
    "created" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserTeamPrivilege_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SpotUserScore" (
    "id" SERIAL NOT NULL,
    "avgBuy" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "avgSell" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "staticPnl" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "buyCount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "sellCount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "amount" INTEGER NOT NULL DEFAULT 0,
    "sessionCurrencyId" INTEGER,
    "userTeamId" INTEGER,

    CONSTRAINT "SpotUserScore_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "News" (
    "id" SERIAL NOT NULL,
    "detail" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sessionId" INTEGER,

    CONSTRAINT "News_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Graphs" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,

    CONSTRAINT "Graphs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Graph" (
    "id" SERIAL NOT NULL,
    "graphsId" INTEGER,
    "sessionId" INTEGER,

    CONSTRAINT "Graph_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GraphCheckPoint" (
    "id" SERIAL NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "value" DOUBLE PRECISION NOT NULL,
    "index" BOOLEAN NOT NULL DEFAULT false,
    "gid" INTEGER NOT NULL DEFAULT 0,
    "graphId" INTEGER,

    CONSTRAINT "GraphCheckPoint_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FullCheckPoint" (
    "id" SERIAL NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "value" DOUBLE PRECISION NOT NULL,
    "gid" INTEGER NOT NULL,
    "graphId" INTEGER,

    CONSTRAINT "FullCheckPoint_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Currency" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "Currency_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SessionCurrency" (
    "id" SERIAL NOT NULL,
    "currencyId" INTEGER NOT NULL,
    "baseCurrencyId" INTEGER NOT NULL,
    "sessionId" INTEGER NOT NULL,

    CONSTRAINT "SessionCurrency_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SessionRate" (
    "id" SERIAL NOT NULL,
    "rate" DOUBLE PRECISION NOT NULL,
    "state" INTEGER NOT NULL DEFAULT 0,
    "sessionId" INTEGER,
    "sessionCurrencyId" INTEGER,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SessionRate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SessionConfig" (
    "id" SERIAL NOT NULL,
    "pause" BOOLEAN NOT NULL DEFAULT false,
    "closed" BOOLEAN NOT NULL DEFAULT false,
    "sessionId" INTEGER NOT NULL,
    "playWithLimit" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "SessionConfig_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Spread" (
    "id" SERIAL NOT NULL,
    "value" INTEGER NOT NULL,
    "sessionId" INTEGER NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Spread_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Chat" (
    "id" SERIAL NOT NULL,
    "senderId" INTEGER,
    "recipientId" INTEGER,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Chat_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SimpleChat" (
    "id" SERIAL NOT NULL,
    "msg" TEXT NOT NULL,
    "chatId" INTEGER,

    CONSTRAINT "SimpleChat_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OffreChat" (
    "id" SERIAL NOT NULL,
    "amount" INTEGER NOT NULL,
    "transactionId" INTEGER,
    "chatId" INTEGER,
    "buy" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "sell" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "type" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "OffreChat_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tokens" (
    "id" TEXT NOT NULL,
    "userId" INTEGER NOT NULL,
    "refreshToken" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tokens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SocketToken" (
    "id" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "sessionId" INTEGER NOT NULL DEFAULT 0,
    "userId" INTEGER NOT NULL DEFAULT 0,
    "time" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SocketToken_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Tenor" (
    "id" SERIAL NOT NULL,
    "tenor" INTEGER NOT NULL,

    CONSTRAINT "Tenor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SpotRate" (
    "id" SERIAL NOT NULL,
    "buy" DOUBLE PRECISION NOT NULL,
    "sell" DOUBLE PRECISION NOT NULL,
    "sessionCurrencyId" INTEGER,
    "userTeamId" INTEGER,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SpotRate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SpotTransaction" (
    "id" SERIAL NOT NULL,
    "type" BOOLEAN,
    "time" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sessionRateId" INTEGER,
    "bestSpotRateAskId" INTEGER,
    "bestSpotRateBidId" INTEGER,

    CONSTRAINT "SpotTransaction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DirectSpot" (
    "id" SERIAL NOT NULL,
    "transactionId" INTEGER,
    "recipientId" INTEGER,
    "rateId" INTEGER,
    "pnlStatic" DOUBLE PRECISION[],

    CONSTRAINT "DirectSpot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NegotiateSpot" (
    "id" SERIAL NOT NULL,
    "amount" INTEGER NOT NULL,
    "buy" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "sell" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "notif" INTEGER NOT NULL DEFAULT 0,
    "finished" BOOLEAN NOT NULL DEFAULT false,
    "recipientId" INTEGER,
    "senderId" INTEGER,
    "transactionId" INTEGER,
    "pnlStatic" DOUBLE PRECISION[],

    CONSTRAINT "NegotiateSpot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SpotCorporate" (
    "id" SERIAL NOT NULL,
    "amount" INTEGER NOT NULL,
    "finished" BOOLEAN NOT NULL DEFAULT false,
    "transactionId" INTEGER,
    "pnlStatic" DOUBLE PRECISION[],

    CONSTRAINT "SpotCorporate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SpotCorporateDeal" (
    "id" SERIAL NOT NULL,
    "price" DOUBLE PRECISION NOT NULL,
    "dealerId" INTEGER,
    "corporateId" INTEGER,

    CONSTRAINT "SpotCorporateDeal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BestSpotRate" (
    "id" SERIAL NOT NULL,
    "type" BOOLEAN NOT NULL,
    "spotRateId" INTEGER NOT NULL,

    CONSTRAINT "BestSpotRate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdminSpotTransaction" (
    "id" SERIAL NOT NULL,
    "transactionId" INTEGER NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "price" DOUBLE PRECISION NOT NULL,
    "adminId" INTEGER NOT NULL,
    "userRateId" INTEGER,
    "pnlStatic" DOUBLE PRECISION,
    "time" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdminSpotTransaction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MmkUserScore" (
    "id" SERIAL NOT NULL,
    "avgLoan" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "avgDeposit" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "staticPnl" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "loanCount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "depositCount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "amount" INTEGER NOT NULL DEFAULT 0,
    "userTeamId" INTEGER,
    "currencyId" INTEGER,
    "tenorId" INTEGER,

    CONSTRAINT "MmkUserScore_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SessionMmkRate" (
    "id" SERIAL NOT NULL,
    "rate" DOUBLE PRECISION NOT NULL,
    "state" INTEGER NOT NULL DEFAULT 0,
    "sessionId" INTEGER,
    "currencyId" INTEGER,
    "tenorId" INTEGER,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SessionMmkRate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MmkTransaction" (
    "id" SERIAL NOT NULL,
    "type" BOOLEAN,
    "time" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dynamicRate" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "sessionMmkRateId" INTEGER,
    "bestMmkRateLoanId" INTEGER,
    "bestMmkRateDepositId" INTEGER,

    CONSTRAINT "MmkTransaction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MmkRate" (
    "id" SERIAL NOT NULL,
    "deposit" DOUBLE PRECISION NOT NULL,
    "loan" DOUBLE PRECISION NOT NULL,
    "tenorId" INTEGER NOT NULL,
    "currencyId" INTEGER NOT NULL,
    "userTeamId" INTEGER NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MmkRate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DirectMmk" (
    "id" SERIAL NOT NULL,
    "transactionId" INTEGER NOT NULL,
    "mmkRateId" INTEGER NOT NULL,
    "recipientId" INTEGER NOT NULL,

    CONSTRAINT "DirectMmk_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NegotiateMmk" (
    "id" SERIAL NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "loan" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "deposit" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "notify" INTEGER DEFAULT 0,
    "finished" BOOLEAN NOT NULL DEFAULT false,
    "recipientId" INTEGER,
    "senderId" INTEGER,
    "transactionId" INTEGER,
    "tenorId" INTEGER NOT NULL,

    CONSTRAINT "NegotiateMmk_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BestMmkRate" (
    "id" SERIAL NOT NULL,
    "type" BOOLEAN NOT NULL,
    "mmkRateId" INTEGER NOT NULL,

    CONSTRAINT "BestMmkRate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MmkCorporate" (
    "id" SERIAL NOT NULL,
    "amount" INTEGER NOT NULL,
    "finished" BOOLEAN NOT NULL DEFAULT false,
    "tenorId" INTEGER NOT NULL,
    "transactionId" INTEGER NOT NULL,

    CONSTRAINT "MmkCorporate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MmkCorporateDeal" (
    "id" SERIAL NOT NULL,
    "price" DOUBLE PRECISION NOT NULL,
    "dealerId" INTEGER NOT NULL,
    "corporateId" INTEGER NOT NULL,

    CONSTRAINT "MmkCorporateDeal_pkey" PRIMARY KEY ("id")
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

-- CreateTable
CREATE TABLE "FwdUserScore" (
    "id" SERIAL NOT NULL,
    "avgAsk" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "avgBid" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "staticPnl" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "askCount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "bidCount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "amount" INTEGER NOT NULL DEFAULT 0,
    "userTeamId" INTEGER,
    "sessionCurrencyId" INTEGER,
    "tenorId" INTEGER,

    CONSTRAINT "FwdUserScore_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FwdRate" (
    "id" SERIAL NOT NULL,
    "buy" DOUBLE PRECISION NOT NULL,
    "sell" DOUBLE PRECISION NOT NULL,
    "vDeposit" DOUBLE PRECISION NOT NULL,
    "vLoan" DOUBLE PRECISION NOT NULL,
    "cvDeposit" DOUBLE PRECISION NOT NULL,
    "cvLoan" DOUBLE PRECISION NOT NULL,
    "userTeamId" INTEGER NOT NULL,
    "sessionCurrencyId" INTEGER NOT NULL,
    "tenorId" INTEGER NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FwdRate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FwdTransaction" (
    "id" SERIAL NOT NULL,
    "type" BOOLEAN,
    "time" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "bestFwdRateAskId" INTEGER,
    "bestFwdRateBidId" INTEGER,

    CONSTRAINT "FwdTransaction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DirectForward" (
    "id" SERIAL NOT NULL,
    "transactionId" INTEGER NOT NULL,
    "fwdRateId" INTEGER NOT NULL,
    "recipientId" INTEGER NOT NULL,
    "pnlStatic" DOUBLE PRECISION[],

    CONSTRAINT "DirectForward_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NegotiateForward" (
    "id" SERIAL NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "buy" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "sell" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "vDeposit" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "vLoan" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "cvDeposit" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "cvLoan" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "sessionCurrencyId" INTEGER NOT NULL,
    "notify" INTEGER,
    "finished" BOOLEAN NOT NULL DEFAULT false,
    "recipientId" INTEGER NOT NULL,
    "senderId" INTEGER NOT NULL,
    "transactionId" INTEGER NOT NULL,
    "tenorId" INTEGER NOT NULL,
    "pnlStatic" DOUBLE PRECISION[],

    CONSTRAINT "NegotiateForward_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ForwardCorporate" (
    "id" SERIAL NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "finished" BOOLEAN NOT NULL DEFAULT false,
    "tenorId" INTEGER NOT NULL,
    "sessionId" INTEGER NOT NULL,
    "sessionCurrencyId" INTEGER NOT NULL,
    "transactionId" INTEGER NOT NULL,
    "pnlStatic" DOUBLE PRECISION[],

    CONSTRAINT "ForwardCorporate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ForwardCorporateDeal" (
    "id" SERIAL NOT NULL,
    "spot" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "deposit" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "loan" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "dealerId" INTEGER NOT NULL,
    "corporateId" INTEGER NOT NULL,

    CONSTRAINT "ForwardCorporateDeal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Hedged" (
    "id" SERIAL NOT NULL,
    "mmkTransactionDepositId" INTEGER,
    "mmkTransactionLoanId" INTEGER,
    "userTeamId" INTEGER NOT NULL,
    "transactionId" INTEGER NOT NULL,
    "spotTransactionId" INTEGER,
    "pnlStatic" DOUBLE PRECISION[],
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Hedged_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BestFwdRate" (
    "id" SERIAL NOT NULL,
    "type" BOOLEAN NOT NULL,
    "fwdRateId" INTEGER NOT NULL,

    CONSTRAINT "BestFwdRate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DirectSwap" (
    "id" SERIAL NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "fwdRateRecipientId" INTEGER NOT NULL,
    "fwdRateSenderId" INTEGER NOT NULL,
    "type" BOOLEAN NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DirectSwap_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NegotiateSwap" (
    "id" SERIAL NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "fwdAsk" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "fwdBid" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "fwdRecipientId" INTEGER NOT NULL,
    "fwdSenderId" INTEGER NOT NULL,
    "isFinished" BOOLEAN NOT NULL,
    "tenorId" INTEGER NOT NULL,
    "type" BOOLEAN NOT NULL,
    "currencyId" INTEGER NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "NegotiateSwap_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CorporateSwap" (
    "id" SERIAL NOT NULL,
    "mmkRateId" INTEGER NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "isFinished" BOOLEAN NOT NULL,

    CONSTRAINT "CorporateSwap_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DealerCorporateSwap" (
    "id" SERIAL NOT NULL,
    "corporateId" INTEGER NOT NULL,
    "dealerId" INTEGER NOT NULL,
    "amount_dealer" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "DealerCorporateSwap_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SuperUser_adminId_key" ON "SuperUser"("adminId");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Admin_userId_key" ON "Admin"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "AdminSession_adminId_sessionId_key" ON "AdminSession"("adminId", "sessionId");

-- CreateIndex
CREATE UNIQUE INDEX "Session_name_key" ON "Session"("name");

-- CreateIndex
CREATE UNIQUE INDEX "MarketSession_sessionId_marketId_key" ON "MarketSession"("sessionId", "marketId");

-- CreateIndex
CREATE UNIQUE INDEX "Team_name_sessionId_key" ON "Team"("name", "sessionId");

-- CreateIndex
CREATE UNIQUE INDEX "UserTeam_userId_teamId_key" ON "UserTeam"("userId", "teamId");

-- CreateIndex
CREATE UNIQUE INDEX "UserTeamPrivilege_marketId_userTeamId_key" ON "UserTeamPrivilege"("marketId", "userTeamId");

-- CreateIndex
CREATE UNIQUE INDEX "SpotUserScore_userTeamId_sessionCurrencyId_key" ON "SpotUserScore"("userTeamId", "sessionCurrencyId");

-- CreateIndex
CREATE UNIQUE INDEX "Currency_name_key" ON "Currency"("name");

-- CreateIndex
CREATE UNIQUE INDEX "SessionCurrency_sessionId_currencyId_baseCurrencyId_key" ON "SessionCurrency"("sessionId", "currencyId", "baseCurrencyId");

-- CreateIndex
CREATE UNIQUE INDEX "SessionConfig_sessionId_key" ON "SessionConfig"("sessionId");

-- CreateIndex
CREATE UNIQUE INDEX "SimpleChat_chatId_key" ON "SimpleChat"("chatId");

-- CreateIndex
CREATE UNIQUE INDEX "OffreChat_transactionId_key" ON "OffreChat"("transactionId");

-- CreateIndex
CREATE UNIQUE INDEX "OffreChat_chatId_key" ON "OffreChat"("chatId");

-- CreateIndex
CREATE UNIQUE INDEX "SocketToken_token_key" ON "SocketToken"("token");

-- CreateIndex
CREATE UNIQUE INDEX "SocketToken_userId_key" ON "SocketToken"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "DirectSpot_transactionId_key" ON "DirectSpot"("transactionId");

-- CreateIndex
CREATE UNIQUE INDEX "NegotiateSpot_transactionId_key" ON "NegotiateSpot"("transactionId");

-- CreateIndex
CREATE UNIQUE INDEX "SpotCorporate_transactionId_key" ON "SpotCorporate"("transactionId");

-- CreateIndex
CREATE UNIQUE INDEX "MmkUserScore_userTeamId_currencyId_tenorId_key" ON "MmkUserScore"("userTeamId", "currencyId", "tenorId");

-- CreateIndex
CREATE UNIQUE INDEX "FwdUserScore_userTeamId_sessionCurrencyId_tenorId_key" ON "FwdUserScore"("userTeamId", "sessionCurrencyId", "tenorId");

-- CreateIndex
CREATE UNIQUE INDEX "DirectForward_transactionId_key" ON "DirectForward"("transactionId");

-- CreateIndex
CREATE UNIQUE INDEX "NegotiateForward_transactionId_key" ON "NegotiateForward"("transactionId");

-- CreateIndex
CREATE UNIQUE INDEX "ForwardCorporate_transactionId_key" ON "ForwardCorporate"("transactionId");

-- CreateIndex
CREATE UNIQUE INDEX "Hedged_userTeamId_transactionId_key" ON "Hedged"("userTeamId", "transactionId");

-- AddForeignKey
ALTER TABLE "SuperUser" ADD CONSTRAINT "SuperUser_adminId_fkey" FOREIGN KEY ("adminId") REFERENCES "Admin"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Admin" ADD CONSTRAINT "Admin_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdminSession" ADD CONSTRAINT "AdminSession_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "Session"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdminSession" ADD CONSTRAINT "AdminSession_adminId_fkey" FOREIGN KEY ("adminId") REFERENCES "Admin"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Session" ADD CONSTRAINT "Session_defaultCurrencyId_fkey" FOREIGN KEY ("defaultCurrencyId") REFERENCES "Currency"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MarketSession" ADD CONSTRAINT "MarketSession_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "Session"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MarketSession" ADD CONSTRAINT "MarketSession_marketId_fkey" FOREIGN KEY ("marketId") REFERENCES "Market"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Team" ADD CONSTRAINT "Team_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "Session"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserTeam" ADD CONSTRAINT "UserTeam_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserTeam" ADD CONSTRAINT "UserTeam_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserTeamPrivilege" ADD CONSTRAINT "UserTeamPrivilege_marketId_fkey" FOREIGN KEY ("marketId") REFERENCES "Market"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserTeamPrivilege" ADD CONSTRAINT "UserTeamPrivilege_userTeamId_fkey" FOREIGN KEY ("userTeamId") REFERENCES "UserTeam"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpotUserScore" ADD CONSTRAINT "SpotUserScore_userTeamId_fkey" FOREIGN KEY ("userTeamId") REFERENCES "UserTeam"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpotUserScore" ADD CONSTRAINT "SpotUserScore_sessionCurrencyId_fkey" FOREIGN KEY ("sessionCurrencyId") REFERENCES "SessionCurrency"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "News" ADD CONSTRAINT "News_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "Session"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Graph" ADD CONSTRAINT "Graph_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "Session"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Graph" ADD CONSTRAINT "Graph_graphsId_fkey" FOREIGN KEY ("graphsId") REFERENCES "Graphs"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GraphCheckPoint" ADD CONSTRAINT "GraphCheckPoint_graphId_fkey" FOREIGN KEY ("graphId") REFERENCES "Graph"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SessionCurrency" ADD CONSTRAINT "SessionCurrency_currencyId_fkey" FOREIGN KEY ("currencyId") REFERENCES "Currency"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SessionCurrency" ADD CONSTRAINT "SessionCurrency_baseCurrencyId_fkey" FOREIGN KEY ("baseCurrencyId") REFERENCES "Currency"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SessionCurrency" ADD CONSTRAINT "SessionCurrency_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "Session"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SessionRate" ADD CONSTRAINT "SessionRate_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "Session"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SessionRate" ADD CONSTRAINT "SessionRate_sessionCurrencyId_fkey" FOREIGN KEY ("sessionCurrencyId") REFERENCES "SessionCurrency"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SessionConfig" ADD CONSTRAINT "SessionConfig_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "Session"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Spread" ADD CONSTRAINT "Spread_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "Session"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Chat" ADD CONSTRAINT "Chat_recipientId_fkey" FOREIGN KEY ("recipientId") REFERENCES "UserTeam"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Chat" ADD CONSTRAINT "Chat_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "UserTeam"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SimpleChat" ADD CONSTRAINT "SimpleChat_chatId_fkey" FOREIGN KEY ("chatId") REFERENCES "Chat"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OffreChat" ADD CONSTRAINT "OffreChat_chatId_fkey" FOREIGN KEY ("chatId") REFERENCES "Chat"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OffreChat" ADD CONSTRAINT "OffreChat_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "SpotTransaction"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tokens" ADD CONSTRAINT "tokens_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpotRate" ADD CONSTRAINT "SpotRate_sessionCurrencyId_fkey" FOREIGN KEY ("sessionCurrencyId") REFERENCES "SessionCurrency"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpotRate" ADD CONSTRAINT "SpotRate_userTeamId_fkey" FOREIGN KEY ("userTeamId") REFERENCES "UserTeam"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpotTransaction" ADD CONSTRAINT "SpotTransaction_sessionRateId_fkey" FOREIGN KEY ("sessionRateId") REFERENCES "SessionRate"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpotTransaction" ADD CONSTRAINT "SpotTransaction_bestSpotRateAskId_fkey" FOREIGN KEY ("bestSpotRateAskId") REFERENCES "BestSpotRate"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpotTransaction" ADD CONSTRAINT "SpotTransaction_bestSpotRateBidId_fkey" FOREIGN KEY ("bestSpotRateBidId") REFERENCES "BestSpotRate"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DirectSpot" ADD CONSTRAINT "DirectSpot_rateId_fkey" FOREIGN KEY ("rateId") REFERENCES "SpotRate"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DirectSpot" ADD CONSTRAINT "DirectSpot_recipientId_fkey" FOREIGN KEY ("recipientId") REFERENCES "UserTeam"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DirectSpot" ADD CONSTRAINT "DirectSpot_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "SpotTransaction"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NegotiateSpot" ADD CONSTRAINT "NegotiateSpot_recipientId_fkey" FOREIGN KEY ("recipientId") REFERENCES "UserTeam"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NegotiateSpot" ADD CONSTRAINT "NegotiateSpot_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "UserTeam"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NegotiateSpot" ADD CONSTRAINT "NegotiateSpot_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "SpotTransaction"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpotCorporate" ADD CONSTRAINT "SpotCorporate_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "SpotTransaction"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpotCorporateDeal" ADD CONSTRAINT "SpotCorporateDeal_corporateId_fkey" FOREIGN KEY ("corporateId") REFERENCES "SpotCorporate"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpotCorporateDeal" ADD CONSTRAINT "SpotCorporateDeal_dealerId_fkey" FOREIGN KEY ("dealerId") REFERENCES "UserTeam"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BestSpotRate" ADD CONSTRAINT "BestSpotRate_spotRateId_fkey" FOREIGN KEY ("spotRateId") REFERENCES "SpotRate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdminSpotTransaction" ADD CONSTRAINT "AdminSpotTransaction_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "SpotTransaction"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdminSpotTransaction" ADD CONSTRAINT "AdminSpotTransaction_userRateId_fkey" FOREIGN KEY ("userRateId") REFERENCES "SpotRate"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdminSpotTransaction" ADD CONSTRAINT "AdminSpotTransaction_adminId_fkey" FOREIGN KEY ("adminId") REFERENCES "Admin"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MmkUserScore" ADD CONSTRAINT "MmkUserScore_userTeamId_fkey" FOREIGN KEY ("userTeamId") REFERENCES "UserTeam"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MmkUserScore" ADD CONSTRAINT "MmkUserScore_currencyId_fkey" FOREIGN KEY ("currencyId") REFERENCES "Currency"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MmkUserScore" ADD CONSTRAINT "MmkUserScore_tenorId_fkey" FOREIGN KEY ("tenorId") REFERENCES "Tenor"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SessionMmkRate" ADD CONSTRAINT "SessionMmkRate_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "Session"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SessionMmkRate" ADD CONSTRAINT "SessionMmkRate_currencyId_fkey" FOREIGN KEY ("currencyId") REFERENCES "Currency"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SessionMmkRate" ADD CONSTRAINT "SessionMmkRate_tenorId_fkey" FOREIGN KEY ("tenorId") REFERENCES "Tenor"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MmkTransaction" ADD CONSTRAINT "MmkTransaction_sessionMmkRateId_fkey" FOREIGN KEY ("sessionMmkRateId") REFERENCES "SessionMmkRate"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MmkTransaction" ADD CONSTRAINT "MmkTransaction_bestMmkRateDepositId_fkey" FOREIGN KEY ("bestMmkRateDepositId") REFERENCES "BestMmkRate"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MmkTransaction" ADD CONSTRAINT "MmkTransaction_bestMmkRateLoanId_fkey" FOREIGN KEY ("bestMmkRateLoanId") REFERENCES "BestMmkRate"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MmkRate" ADD CONSTRAINT "MmkRate_tenorId_fkey" FOREIGN KEY ("tenorId") REFERENCES "Tenor"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MmkRate" ADD CONSTRAINT "MmkRate_currencyId_fkey" FOREIGN KEY ("currencyId") REFERENCES "Currency"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MmkRate" ADD CONSTRAINT "MmkRate_userTeamId_fkey" FOREIGN KEY ("userTeamId") REFERENCES "UserTeam"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DirectMmk" ADD CONSTRAINT "DirectMmk_mmkRateId_fkey" FOREIGN KEY ("mmkRateId") REFERENCES "MmkRate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DirectMmk" ADD CONSTRAINT "DirectMmk_recipientId_fkey" FOREIGN KEY ("recipientId") REFERENCES "UserTeam"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DirectMmk" ADD CONSTRAINT "DirectMmk_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "MmkTransaction"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NegotiateMmk" ADD CONSTRAINT "NegotiateMmk_recipientId_fkey" FOREIGN KEY ("recipientId") REFERENCES "UserTeam"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NegotiateMmk" ADD CONSTRAINT "NegotiateMmk_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "UserTeam"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NegotiateMmk" ADD CONSTRAINT "NegotiateMmk_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "MmkTransaction"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NegotiateMmk" ADD CONSTRAINT "NegotiateMmk_tenorId_fkey" FOREIGN KEY ("tenorId") REFERENCES "Tenor"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BestMmkRate" ADD CONSTRAINT "BestMmkRate_mmkRateId_fkey" FOREIGN KEY ("mmkRateId") REFERENCES "MmkRate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MmkCorporate" ADD CONSTRAINT "MmkCorporate_tenorId_fkey" FOREIGN KEY ("tenorId") REFERENCES "Tenor"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MmkCorporate" ADD CONSTRAINT "MmkCorporate_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "MmkTransaction"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MmkCorporateDeal" ADD CONSTRAINT "MmkCorporateDeal_corporateId_fkey" FOREIGN KEY ("corporateId") REFERENCES "MmkCorporate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MmkCorporateDeal" ADD CONSTRAINT "MmkCorporateDeal_dealerId_fkey" FOREIGN KEY ("dealerId") REFERENCES "UserTeam"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdminMmkTransaction" ADD CONSTRAINT "AdminMmkTransaction_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "MmkTransaction"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdminMmkTransaction" ADD CONSTRAINT "AdminMmkTransaction_userMmkRateId_fkey" FOREIGN KEY ("userMmkRateId") REFERENCES "MmkRate"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdminMmkTransaction" ADD CONSTRAINT "AdminMmkTransaction_adminId_fkey" FOREIGN KEY ("adminId") REFERENCES "Admin"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FwdUserScore" ADD CONSTRAINT "FwdUserScore_userTeamId_fkey" FOREIGN KEY ("userTeamId") REFERENCES "UserTeam"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FwdUserScore" ADD CONSTRAINT "FwdUserScore_sessionCurrencyId_fkey" FOREIGN KEY ("sessionCurrencyId") REFERENCES "SessionCurrency"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FwdUserScore" ADD CONSTRAINT "FwdUserScore_tenorId_fkey" FOREIGN KEY ("tenorId") REFERENCES "Tenor"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FwdRate" ADD CONSTRAINT "FwdRate_userTeamId_fkey" FOREIGN KEY ("userTeamId") REFERENCES "UserTeam"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FwdRate" ADD CONSTRAINT "FwdRate_sessionCurrencyId_fkey" FOREIGN KEY ("sessionCurrencyId") REFERENCES "SessionCurrency"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FwdRate" ADD CONSTRAINT "FwdRate_tenorId_fkey" FOREIGN KEY ("tenorId") REFERENCES "Tenor"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FwdTransaction" ADD CONSTRAINT "FwdTransaction_bestFwdRateAskId_fkey" FOREIGN KEY ("bestFwdRateAskId") REFERENCES "BestFwdRate"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FwdTransaction" ADD CONSTRAINT "FwdTransaction_bestFwdRateBidId_fkey" FOREIGN KEY ("bestFwdRateBidId") REFERENCES "BestFwdRate"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DirectForward" ADD CONSTRAINT "DirectForward_fwdRateId_fkey" FOREIGN KEY ("fwdRateId") REFERENCES "FwdRate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DirectForward" ADD CONSTRAINT "DirectForward_recipientId_fkey" FOREIGN KEY ("recipientId") REFERENCES "UserTeam"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DirectForward" ADD CONSTRAINT "DirectForward_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "FwdTransaction"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NegotiateForward" ADD CONSTRAINT "NegotiateForward_recipientId_fkey" FOREIGN KEY ("recipientId") REFERENCES "UserTeam"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NegotiateForward" ADD CONSTRAINT "NegotiateForward_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "UserTeam"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NegotiateForward" ADD CONSTRAINT "NegotiateForward_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "FwdTransaction"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NegotiateForward" ADD CONSTRAINT "NegotiateForward_tenorId_fkey" FOREIGN KEY ("tenorId") REFERENCES "Tenor"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NegotiateForward" ADD CONSTRAINT "NegotiateForward_sessionCurrencyId_fkey" FOREIGN KEY ("sessionCurrencyId") REFERENCES "SessionCurrency"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ForwardCorporate" ADD CONSTRAINT "ForwardCorporate_tenorId_fkey" FOREIGN KEY ("tenorId") REFERENCES "Tenor"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ForwardCorporate" ADD CONSTRAINT "ForwardCorporate_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "Session"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ForwardCorporate" ADD CONSTRAINT "ForwardCorporate_sessionCurrencyId_fkey" FOREIGN KEY ("sessionCurrencyId") REFERENCES "SessionCurrency"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ForwardCorporate" ADD CONSTRAINT "ForwardCorporate_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "FwdTransaction"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ForwardCorporateDeal" ADD CONSTRAINT "ForwardCorporateDeal_corporateId_fkey" FOREIGN KEY ("corporateId") REFERENCES "ForwardCorporate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ForwardCorporateDeal" ADD CONSTRAINT "ForwardCorporateDeal_dealerId_fkey" FOREIGN KEY ("dealerId") REFERENCES "UserTeam"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Hedged" ADD CONSTRAINT "Hedged_mmkTransactionDepositId_fkey" FOREIGN KEY ("mmkTransactionDepositId") REFERENCES "MmkTransaction"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Hedged" ADD CONSTRAINT "Hedged_mmkTransactionLoanId_fkey" FOREIGN KEY ("mmkTransactionLoanId") REFERENCES "MmkTransaction"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Hedged" ADD CONSTRAINT "Hedged_userTeamId_fkey" FOREIGN KEY ("userTeamId") REFERENCES "UserTeam"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Hedged" ADD CONSTRAINT "Hedged_spotTransactionId_fkey" FOREIGN KEY ("spotTransactionId") REFERENCES "SpotTransaction"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BestFwdRate" ADD CONSTRAINT "BestFwdRate_fwdRateId_fkey" FOREIGN KEY ("fwdRateId") REFERENCES "FwdRate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DirectSwap" ADD CONSTRAINT "DirectSwap_fwdRateRecipientId_fkey" FOREIGN KEY ("fwdRateRecipientId") REFERENCES "FwdRate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DirectSwap" ADD CONSTRAINT "DirectSwap_fwdRateSenderId_fkey" FOREIGN KEY ("fwdRateSenderId") REFERENCES "FwdRate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NegotiateSwap" ADD CONSTRAINT "NegotiateSwap_fwdRecipientId_fkey" FOREIGN KEY ("fwdRecipientId") REFERENCES "FwdRate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NegotiateSwap" ADD CONSTRAINT "NegotiateSwap_fwdSenderId_fkey" FOREIGN KEY ("fwdSenderId") REFERENCES "FwdRate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NegotiateSwap" ADD CONSTRAINT "NegotiateSwap_tenorId_fkey" FOREIGN KEY ("tenorId") REFERENCES "Tenor"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NegotiateSwap" ADD CONSTRAINT "NegotiateSwap_currencyId_fkey" FOREIGN KEY ("currencyId") REFERENCES "Currency"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DealerCorporateSwap" ADD CONSTRAINT "DealerCorporateSwap_corporateId_fkey" FOREIGN KEY ("corporateId") REFERENCES "CorporateSwap"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DealerCorporateSwap" ADD CONSTRAINT "DealerCorporateSwap_dealerId_fkey" FOREIGN KEY ("dealerId") REFERENCES "UserTeam"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "UserTeamPrivilege" ADD COLUMN     "isPlayer" BOOLEAN NOT NULL DEFAULT false;