-- SQLBook: Code
-- This is an empty migration.


DROP VIEW "FwdBestMarketRate";
CREATE VIEW "FwdBestMarketRate"
AS
( SELECT bmr."fwdRateId" AS id,
    bmr.id AS "bestFwdId",
    bmr.bid,
    bmr.ask,
    bmr.type,
    us."userId",
    u.email,
    u.baned,
    u.created,
    u."lastLogin",
    bmr."userSessionId",
    us."sessionId",
    bmr."currencyId",
    bmr."tenorId",
    c.name AS "currencyName",
    t.tenor,
    u.fullname
   FROM (((("FwdBestRateHistory" bmr
     LEFT JOIN "Currency" c ON ((bmr."currencyId" = c.id)))
     LEFT JOIN "Tenor" t ON ((bmr."tenorId" = t.id)))
     LEFT JOIN "UserSession" us ON ((bmr."userSessionId" = us.id)))
     JOIN "User" u ON ((us."userId" = u.id)))
  WHERE (bmr.id IN ( SELECT max("FwdBestRateHistory".id) AS max
           FROM ("FwdBestRateHistory"
             JOIN "SocketToken" st ON (("FwdBestRateHistory"."userSessionId" = st."userId")))
          GROUP BY "FwdBestRateHistory".type, "FwdBestRateHistory"."sessionId", "FwdBestRateHistory"."currencyId", "FwdBestRateHistory"."tenorId")))