-- This is an empty migration.

CREATE OR REPLACE VIEW  public."BestMmkMarketRate"
AS
SELECT row_number() OVER (ORDER BY bmr.id) AS id,
    bmr.id AS "bestMmkRatesHistoryId",
    bmr."mmkUserRateId",
    bmr.deposit,
    bmr.loan,
    bmr.type,
    bmr."userSessionId",
    us."sessionId",
    bmr."currencyId",
    bmr."tenorId",
    c.name AS currency,
    t.tenor,
    u.fullname
FROM "BestMmkRatesHistory" bmr
    LEFT JOIN "Currency" c ON bmr."currencyId" = c.id
    LEFT JOIN "Tenor" t ON bmr."tenorId" = t.id
    LEFT JOIN "UserSession" us ON bmr."userSessionId" = us.id
    JOIN "User" u ON us."userId" = u.id
WHERE (bmr.id IN ( SELECT max("BestMmkRatesHistory".id) AS max
        FROM "BestMmkRatesHistory"
        GROUP BY "BestMmkRatesHistory".type, us."sessionId", "BestMmkRatesHistory"."currencyId", "BestMmkRatesHistory"."tenorId"));