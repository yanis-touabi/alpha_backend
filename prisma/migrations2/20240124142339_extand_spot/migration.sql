-- This is an empty migration.

CREATE OR REPLACE VIEW public."SpotBestMarketRate"
 AS
 SELECT bfr."rateId" AS id,
    bfr.id::integer AS "bestSpotId",
    bfr.sell,
    bfr.buy,
    bfr.type,
    bfr."userSessionId",
    us."userId",
    u.email,
    u.baned,
    u.created,
    u."lastLogin",
    bfr."currencyId",
    us."sessionId",
    c.name AS "currencyName",
    u.fullname
   FROM "SpotBestRatesHistory" bfr
     JOIN "Currency" c ON bfr."currencyId" = c.id
     JOIN "UserSession" us ON bfr."userSessionId" = us.id
     JOIN "User" u ON us."userId" = u.id
  WHERE (bfr.id IN ( SELECT max("SpotBestRatesHistory".id) AS max
           FROM "SpotBestRatesHistory"
             JOIN "SocketToken" st ON "SpotBestRatesHistory"."userSessionId" = st."userId"
          GROUP BY "SpotBestRatesHistory".type, "SpotBestRatesHistory"."sessionId", "SpotBestRatesHistory"."currencyId"))