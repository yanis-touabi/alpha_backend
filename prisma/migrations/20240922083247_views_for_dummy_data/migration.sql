-- SQLBook: Code
-- This is an empty migration.

CREATE OR REPLACE VIEW public."SpotTeamDummyMarketRate" AS  SELECT m.id,
    m.buy,
    m.sell,
    m."sessionCurrencyId",
    m."currencyId",
    m."baseCurrencyId",
    m."userTeamId",
    m."currencyName",
    m."baseCurrencyName",
    m."sessionId"
   FROM "SpotTeamMarketRate" m;


CREATE OR REPLACE VIEW public."SpotTeamDummyBestMarketRate" AS  SELECT bfr."rateId" AS id,
    (bfr.id)::integer AS "bestSpotId",
    bfr.sell,
    bfr.buy,
    bfr.type,
    bfr."userTeamId",
    us."teamId",
    us."name",
    us."userId",
    bfr."sessionCurrencyId",
    bfr."currencyId",
    bfr."baseCurrencyId",
    us."sessionId",
    bfr."currencyName",
    bfr."baseCurrencyName"
   FROM (("SpotTeamBestRateHistory" bfr
     JOIN "UserTeamDetails" us ON ((bfr."userTeamId" = us.id))))
  WHERE (bfr.id IN ( SELECT max("SpotTeamBestRateHistory".id) AS max
           FROM "SpotTeamBestRateHistory"
          GROUP BY "SpotTeamBestRateHistory".type, "SpotTeamBestRateHistory"."sessionId", "SpotTeamBestRateHistory"."sessionCurrencyId"));



