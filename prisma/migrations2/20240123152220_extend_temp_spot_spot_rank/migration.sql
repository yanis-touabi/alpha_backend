-- This is an empty migration.

CREATE OR REPLACE VIEW public."SpotDynamicRate"
 AS
 SELECT fd."usId",
        CASE
            WHEN fd.amount > 0::double precision AND fd."avgBuy" > 0::double precision THEN fd.amount * (sc.sell - fd."avgBuy")
            WHEN fd.amount < 0::double precision AND fd."avgSell" > 0::double precision THEN fd.amount * (fd."avgSell" - sc.buy)
            ELSE 0::double precision
        END AS "dynamicPnl",
    sc."sessionId",
    sc."currencyId",
    fd.amount
   FROM "SpotFullUserDynamicView" fd
     JOIN "SpotCentralRates" sc ON fd."sessionId" = sc."sessionId" AND fd."currencyId" = sc."currencyId";


