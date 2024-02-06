-- This is an empty migration.


CREATE OR REPLACE VIEW "SpotRealBestMarket" AS
(
SELECT m.*, false as type from "SpotMarketRate" m where m.id in 
(SELECT max(m.id) as id from "SpotMarketRate" m join "SocketToken" s on 
	(s."userId" = m."userSessionId") join (
	SELECT min(m.buy) buy,m."sessionId",m."currencyId" FROM "SpotMarketRate" m join "SocketToken" s on 
	(s."userId" = m."userSessionId")
	group by m."sessionId",m."currencyId"
) b on (m.buy = b.buy and  m."sessionId" = b."sessionId" and m."currencyId" = b."currencyId") group by m."sessionId",m."currencyId")
UNION
SELECT m.*, true as type from "SpotMarketRate" m where m.id in 
(SELECT max(m.id) as id from "SpotMarketRate" m join "SocketToken" s on 
	(s."userId" = m."userSessionId") join (
	SELECT max(m.sell) sell,m."sessionId",m."currencyId" FROM "SpotMarketRate" m join "SocketToken" s on 
	(s."userId" = m."userSessionId")
	group by m."sessionId",m."currencyId"
) b on (m.sell = b.sell and  m."sessionId" = b."sessionId" and m."currencyId" = b."currencyId") group by m."sessionId",m."currencyId")
)