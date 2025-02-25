-- DropForeignKey
ALTER TABLE "Admin" DROP CONSTRAINT "Admin_userId_fkey";

-- DropForeignKey
ALTER TABLE "AdminSession" DROP CONSTRAINT "AdminSession_sessionId_fkey";

-- DropForeignKey
ALTER TABLE "AdminSpotTransaction" DROP CONSTRAINT "AdminSpotTransaction_adminId_fkey";

-- DropForeignKey
ALTER TABLE "AdminSpotTransaction" DROP CONSTRAINT "AdminSpotTransaction_transactionId_fkey";

-- DropForeignKey
ALTER TABLE "AdminSpotTransaction" DROP CONSTRAINT "AdminSpotTransaction_userRateId_fkey";

-- DropForeignKey
ALTER TABLE "BestSpotRate" DROP CONSTRAINT "BestSpotRate_spotRateId_fkey";

-- DropForeignKey
ALTER TABLE "Chat" DROP CONSTRAINT "Chat_recipientId_fkey";

-- DropForeignKey
ALTER TABLE "Chat" DROP CONSTRAINT "Chat_senderId_fkey";

-- DropForeignKey
ALTER TABLE "DirectSpot" DROP CONSTRAINT "DirectSpot_rateId_fkey";

-- DropForeignKey
ALTER TABLE "DirectSpot" DROP CONSTRAINT "DirectSpot_recipientId_fkey";

-- DropForeignKey
ALTER TABLE "DirectSpot" DROP CONSTRAINT "DirectSpot_transactionId_fkey";

-- DropForeignKey
ALTER TABLE "Graph" DROP CONSTRAINT "Graph_graphsId_fkey";

-- DropForeignKey
ALTER TABLE "Graph" DROP CONSTRAINT "Graph_sessionId_fkey";

-- DropForeignKey
ALTER TABLE "GraphCheckPoint" DROP CONSTRAINT "GraphCheckPoint_graphId_fkey";

-- DropForeignKey
ALTER TABLE "MarketSession" DROP CONSTRAINT "MarketSession_sessionId_fkey";

-- DropForeignKey
ALTER TABLE "NegotiateSpot" DROP CONSTRAINT "NegotiateSpot_recipientId_fkey";

-- DropForeignKey
ALTER TABLE "NegotiateSpot" DROP CONSTRAINT "NegotiateSpot_senderId_fkey";

-- DropForeignKey
ALTER TABLE "NegotiateSpot" DROP CONSTRAINT "NegotiateSpot_transactionId_fkey";

-- DropForeignKey
ALTER TABLE "News" DROP CONSTRAINT "News_sessionId_fkey";

-- DropForeignKey
ALTER TABLE "SessionConfig" DROP CONSTRAINT "SessionConfig_sessionId_fkey";

-- DropForeignKey
ALTER TABLE "SessionCurrency" DROP CONSTRAINT "SessionCurrency_baseCurrencyId_fkey";

-- DropForeignKey
ALTER TABLE "SessionCurrency" DROP CONSTRAINT "SessionCurrency_currencyId_fkey";

-- DropForeignKey
ALTER TABLE "SessionRate" DROP CONSTRAINT "SessionRate_sessionCurrencyId_fkey";

-- DropForeignKey
ALTER TABLE "SessionRate" DROP CONSTRAINT "SessionRate_sessionId_fkey";

-- DropForeignKey
ALTER TABLE "SpotCorporate" DROP CONSTRAINT "SpotCorporate_transactionId_fkey";

-- DropForeignKey
ALTER TABLE "SpotCorporateDeal" DROP CONSTRAINT "SpotCorporateDeal_corporateId_fkey";

-- DropForeignKey
ALTER TABLE "SpotCorporateDeal" DROP CONSTRAINT "SpotCorporateDeal_dealerId_fkey";

-- DropForeignKey
ALTER TABLE "SpotRate" DROP CONSTRAINT "SpotRate_sessionCurrencyId_fkey";

-- DropForeignKey
ALTER TABLE "SpotRate" DROP CONSTRAINT "SpotRate_userTeamId_fkey";

-- DropForeignKey
ALTER TABLE "SpotTransaction" DROP CONSTRAINT "SpotTransaction_bestSpotRateAskId_fkey";

-- DropForeignKey
ALTER TABLE "SpotTransaction" DROP CONSTRAINT "SpotTransaction_bestSpotRateBidId_fkey";

-- DropForeignKey
ALTER TABLE "SpotTransaction" DROP CONSTRAINT "SpotTransaction_sessionRateId_fkey";

-- DropForeignKey
ALTER TABLE "SpotUserScore" DROP CONSTRAINT "SpotUserScore_sessionCurrencyId_fkey";

-- DropForeignKey
ALTER TABLE "SpotUserScore" DROP CONSTRAINT "SpotUserScore_userTeamId_fkey";

-- DropForeignKey
ALTER TABLE "Spread" DROP CONSTRAINT "Spread_sessionId_fkey";

-- DropForeignKey
ALTER TABLE "SuperUser" DROP CONSTRAINT "SuperUser_adminId_fkey";

-- DropForeignKey
ALTER TABLE "Team" DROP CONSTRAINT "Team_sessionId_fkey";

-- DropForeignKey
ALTER TABLE "UserTeam" DROP CONSTRAINT "UserTeam_teamId_fkey";

-- DropForeignKey
ALTER TABLE "UserTeam" DROP CONSTRAINT "UserTeam_userId_fkey";

-- DropForeignKey
ALTER TABLE "UserTeamPrivilege" DROP CONSTRAINT "UserTeamPrivilege_marketId_fkey";

-- AddForeignKey
ALTER TABLE "SuperUser" ADD CONSTRAINT "SuperUser_adminId_fkey" FOREIGN KEY ("adminId") REFERENCES "Admin"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Admin" ADD CONSTRAINT "Admin_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdminSession" ADD CONSTRAINT "AdminSession_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "Session"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MarketSession" ADD CONSTRAINT "MarketSession_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "Session"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Team" ADD CONSTRAINT "Team_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "Session"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserTeam" ADD CONSTRAINT "UserTeam_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserTeam" ADD CONSTRAINT "UserTeam_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserTeamPrivilege" ADD CONSTRAINT "UserTeamPrivilege_marketId_fkey" FOREIGN KEY ("marketId") REFERENCES "Market"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpotUserScore" ADD CONSTRAINT "SpotUserScore_userTeamId_fkey" FOREIGN KEY ("userTeamId") REFERENCES "UserTeam"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpotUserScore" ADD CONSTRAINT "SpotUserScore_sessionCurrencyId_fkey" FOREIGN KEY ("sessionCurrencyId") REFERENCES "SessionCurrency"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "News" ADD CONSTRAINT "News_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "Session"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Graph" ADD CONSTRAINT "Graph_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "Session"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Graph" ADD CONSTRAINT "Graph_graphsId_fkey" FOREIGN KEY ("graphsId") REFERENCES "Graphs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GraphCheckPoint" ADD CONSTRAINT "GraphCheckPoint_graphId_fkey" FOREIGN KEY ("graphId") REFERENCES "Graph"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SessionCurrency" ADD CONSTRAINT "SessionCurrency_currencyId_fkey" FOREIGN KEY ("currencyId") REFERENCES "Currency"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SessionCurrency" ADD CONSTRAINT "SessionCurrency_baseCurrencyId_fkey" FOREIGN KEY ("baseCurrencyId") REFERENCES "Currency"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SessionRate" ADD CONSTRAINT "SessionRate_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "Session"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SessionRate" ADD CONSTRAINT "SessionRate_sessionCurrencyId_fkey" FOREIGN KEY ("sessionCurrencyId") REFERENCES "SessionCurrency"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SessionConfig" ADD CONSTRAINT "SessionConfig_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "Session"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Spread" ADD CONSTRAINT "Spread_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "Session"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Chat" ADD CONSTRAINT "Chat_recipientId_fkey" FOREIGN KEY ("recipientId") REFERENCES "UserTeam"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Chat" ADD CONSTRAINT "Chat_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "UserTeam"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpotRate" ADD CONSTRAINT "SpotRate_sessionCurrencyId_fkey" FOREIGN KEY ("sessionCurrencyId") REFERENCES "SessionCurrency"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpotRate" ADD CONSTRAINT "SpotRate_userTeamId_fkey" FOREIGN KEY ("userTeamId") REFERENCES "UserTeam"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpotTransaction" ADD CONSTRAINT "SpotTransaction_sessionRateId_fkey" FOREIGN KEY ("sessionRateId") REFERENCES "SessionRate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpotTransaction" ADD CONSTRAINT "SpotTransaction_bestSpotRateAskId_fkey" FOREIGN KEY ("bestSpotRateAskId") REFERENCES "BestSpotRate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpotTransaction" ADD CONSTRAINT "SpotTransaction_bestSpotRateBidId_fkey" FOREIGN KEY ("bestSpotRateBidId") REFERENCES "BestSpotRate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DirectSpot" ADD CONSTRAINT "DirectSpot_rateId_fkey" FOREIGN KEY ("rateId") REFERENCES "SpotRate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DirectSpot" ADD CONSTRAINT "DirectSpot_recipientId_fkey" FOREIGN KEY ("recipientId") REFERENCES "UserTeam"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DirectSpot" ADD CONSTRAINT "DirectSpot_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "SpotTransaction"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NegotiateSpot" ADD CONSTRAINT "NegotiateSpot_recipientId_fkey" FOREIGN KEY ("recipientId") REFERENCES "UserTeam"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NegotiateSpot" ADD CONSTRAINT "NegotiateSpot_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "UserTeam"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NegotiateSpot" ADD CONSTRAINT "NegotiateSpot_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "SpotTransaction"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpotCorporate" ADD CONSTRAINT "SpotCorporate_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "SpotTransaction"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpotCorporateDeal" ADD CONSTRAINT "SpotCorporateDeal_corporateId_fkey" FOREIGN KEY ("corporateId") REFERENCES "SpotCorporate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpotCorporateDeal" ADD CONSTRAINT "SpotCorporateDeal_dealerId_fkey" FOREIGN KEY ("dealerId") REFERENCES "UserTeam"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BestSpotRate" ADD CONSTRAINT "BestSpotRate_spotRateId_fkey" FOREIGN KEY ("spotRateId") REFERENCES "SpotRate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdminSpotTransaction" ADD CONSTRAINT "AdminSpotTransaction_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "SpotTransaction"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdminSpotTransaction" ADD CONSTRAINT "AdminSpotTransaction_userRateId_fkey" FOREIGN KEY ("userRateId") REFERENCES "SpotRate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdminSpotTransaction" ADD CONSTRAINT "AdminSpotTransaction_adminId_fkey" FOREIGN KEY ("adminId") REFERENCES "Admin"("id") ON DELETE CASCADE ON UPDATE CASCADE;
