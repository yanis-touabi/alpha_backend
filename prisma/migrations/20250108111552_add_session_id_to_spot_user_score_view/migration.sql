-- SQLBook: Code
-- This is an empty migration.

CREATE OR REPLACE VIEW "SpotUserScoreView" AS
SELECT
	a."avgBuy",
	a."avgSell",
	a."staticPnl",
	a."buyCount",
	a."sellCount",
	a."amount",
	sc.id AS "sessionCurrencyId",
	sc."currencyId",
	a."userTeamId",
	sc."baseCurrencyId",
	s."defaultCurrencyId",
    a.id,
    s."id" as "sessionId"
FROM "SpotUserScore" a
JOIN "SessionCurrency" sc ON a."sessionCurrencyId" = sc."id"
JOIN "Session" s ON sc."sessionId" = s.id
WHERE sc."baseCurrencyId" = s."defaultCurrencyId"
UNION
SELECT
    CASE 
        WHEN sus1."avgSell" = 0 THEN NULL 
        ELSE (sus2."avgBuy" / sus1."avgSell") 
    END AS "avgBuy",
    CASE 
        WHEN sus1."avgBuy" = 0 THEN NULL 
        ELSE (sus2."avgSell" / sus1."avgBuy") 
    END AS "avgSell",
	sus."staticPnl",
	sus."buyCount",
	sus."sellCount",
	sus.amount,
	sc.id AS "sessionCurrencyId",
	sc."currencyId",
    sus."userTeamId",
	sc."baseCurrencyId",
	s."defaultCurrencyId",
    sus.id,
    s."id" as "sessionId"
FROM "SpotUserScore" sus
JOIN "SessionCurrency" sc ON (sus."sessionCurrencyId"=sc.id)
JOIN "Session" s ON (sc."sessionId"=s.id)
JOIN "SessionCurrency" sc1 ON (sc1."currencyId" = sc."baseCurrencyId" AND sc1."baseCurrencyId" = s."defaultCurrencyId" AND sc1."sessionId" = sc."sessionId")
JOIN "SpotUserScore" sus1 ON sus1."sessionCurrencyId" = sc1.id AND sus1."userTeamId" = sus."userTeamId"
JOIN "SessionCurrency" sc2 ON (sc2."currencyId" = sc."currencyId" AND sc2."baseCurrencyId" = s."defaultCurrencyId" AND sc2."sessionId" = sc."sessionId")
JOIN "SpotUserScore" sus2 ON sus2."sessionCurrencyId" = sc2.id AND sus2."userTeamId" = sus."userTeamId"
WHERE sc."baseCurrencyId" != s."defaultCurrencyId";