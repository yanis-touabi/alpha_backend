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
    JOIN "SpotCentralRate" scr ON (ct."currencyId"=scr."currencyId")
    WHERE (sc."baseCurrencyId" = s."defaultCurrencyId" AND sc."currencyId" = ct."baseCurrencyId")
)
SELECT
    AVG((a."avgBuy" + COALESCE(cte2."avgBuy", 0)) / (1 + CASE WHEN cte2."avgBuy" IS NOT NULL THEN 1 ELSE 0 END)) AS "avgBuy",
    AVG((a."avgSell" + COALESCE(cte2."avgSell", 0)) / (1 + CASE WHEN cte2."avgSell" IS NOT NULL THEN 1 ELSE 0 END)) AS "avgSell",
    SUM(a."staticPnl" + COALESCE(cte2."staticPnl", 0)) AS "staticPnl",
    SUM(a."buyCount" + COALESCE(cte2."buyCount", 0)) AS "buyCount",
    SUM(a."sellCount" + COALESCE(cte2."sellCount", 0)) AS "sellCount",
    SUM(a."amount" + COALESCE(cte2."amount", 0))::INT AS "amount",
    sc."currencyId",
    a."userSessionId"
FROM "SpotUserScore" a
JOIN "SessionCurrency" sc ON a."sessionCurrencyId" = sc."id"
JOIN "Session" s ON sc."sessionId" = s.id
LEFT JOIN cte2 ON a."userSessionId" = cte2."userSessionId" AND sc."currencyId" = cte2."currencyId"
WHERE sc."baseCurrencyId" = s."defaultCurrencyId"
GROUP BY sc."currencyId", a."userSessionId";
