-- SQLBook: Code
CREATE OR REPLACE VIEW public."SpotUserScoreView" AS  
WITH cte1 AS (
    SELECT
        a."avgBuy",
        a."avgSell",
        a."staticPnl",
        a."buyCount",
        a."sellCount",
        a."amount",
        sc."currencyId",
        a."userSessionId",
        sc."baseCurrencyId",
        s."defaultCurrencyId"
    FROM "SpotUserScore" a
    JOIN "SessionCurrency" sc ON a."sessionCurrencyId" = sc."id"
    JOIN "Session" s ON sc."sessionId" = s.id
    WHERE sc."baseCurrencyId" <> s."defaultCurrencyId"
),
cte2 AS (
    SELECT
        (a."avgBuy" *  scr."buy") AS "avgBuy",
        (a."avgSell" *  scr."sell") AS "avgSell",
        (a."staticPnl" *  ((scr."buy" + scr."sell")/2)) AS "staticPnl",
        a."buyCount",
        a."sellCount",
        a."amount",
        ct."currencyId",
        a."userSessionId"
    FROM "SpotUserScore" a
    JOIN "SessionCurrency" sc ON a."sessionCurrencyId" = sc."id"
    JOIN "Session" s ON sc."sessionId" = s.id
    JOIN "cte1" ct ON a."userSessionId" = ct."userSessionId"
    JOIN (SELECT 
		 	scr.buy, 
		 	scr.sell,
		 	scr."sessionId",
		 	scr."sessionCurrencyId",
		 	scr.state,
		 	sc."currencyId",
		 	sc."baseCurrencyId"
	 	 FROM "SpotCentralRate" scr
		 JOIN "SessionCurrency" sc ON (scr."sessionCurrencyId"=sc."id")) scr ON (ct."currencyId"=scr."currencyId")
    WHERE (sc."baseCurrencyId" = s."defaultCurrencyId" AND sc."currencyId" = ct."baseCurrencyId")
)
SELECT
    (a."avgBuy" + cte2."avgBuy") / 2 AS "avgBuy",
    (a."avgSell" + cte2."avgSell") / 2 AS "avgSell",
    (a."staticPnl" + cte2."staticPnl") / 2 AS "staticPnl",
    a."buyCount",
    a."sellCount",
    a."amount",
    sc."currencyId",
    a."userSessionId"
FROM "SpotUserScore" a
JOIN "SessionCurrency" sc ON a."sessionCurrencyId" = sc."id"
JOIN "Session" s ON sc."sessionId" = s.id
JOIN cte2 ON a."userSessionId" = cte2."userSessionId" AND sc."currencyId" = cte2."currencyId";