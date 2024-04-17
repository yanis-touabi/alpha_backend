-- This is an empty migration.

-- This is an empty migration.
-- This is an empty migration.

-- Active: 1702817509473@@127.0.0.1@5432@alfa3@public
DROP VIEW MmkPosition;
CREATE OR REPLACE VIEW "MmkPosition"
AS
( SELECT row_number() OVER () AS id,
    m."userSessionId",
    m."dynamicPnl",
    m."staticPnl",
    m."sessionId",
    m."currencyId",
    m."tenorId",
    m."position",
    m."avgLoan",
    m."avgDeposit",
    (m."staticPnl" * ((COALESCE(s.sell, (1)::double precision) + COALESCE(s.buy, (1)::double precision)) / (2)::double precision)) AS "realStaticPnl",
    (m."dynamicPnl" * ((COALESCE(s.sell, (1)::double precision) + COALESCE(s.buy, (1)::double precision)) / (2)::double precision)) AS "realDynamicPnl",
    (m."position" * ((COALESCE(s.sell, (1)::double precision) + COALESCE(s.buy, (1)::double precision)) / (2)::double precision)) AS "realPosition"
   FROM (( SELECT row_number() OVER () AS id,
            a."usId" AS "userSessionId",
            a."dynamicPnl",
            b."staticPnl",
            a."sessionId",
            a."currencyId",
            a."tenorId",
            a.amount AS "position",
            b."avgLoan",
            b."avgDeposit"
           FROM (( SELECT "MmkDynamicRate"."usId",
                    "MmkDynamicRate"."dynamicPnl",
                    "MmkDynamicRate"."currencyId",
                    "MmkDynamicRate"."tenorId",
                    "MmkDynamicRate".amount,
                    "MmkDynamicRate"."sessionId"
                   FROM "MmkDynamicRate") a
             JOIN ( SELECT "MmkUserScore"."userSessionId" AS "usId",
                    "MmkUserScore"."staticPnl",
                    "MmkUserScore"."currencyId",
                    "MmkUserScore"."tenorId",
                    "UserSession"."sessionId",
                    "MmkUserScore"."avgLoan",
                    "MmkUserScore"."avgDeposit"
                   FROM ("MmkUserScore"
                     JOIN "UserSession" ON (("MmkUserScore"."userSessionId" = "UserSession".id)))) b ON (((a."usId" = b."usId") AND (a."currencyId" = b."currencyId") AND (a."tenorId" = b."tenorId"))))) m
     LEFT JOIN "SpotCentralRate" s ON ((m."currencyId" = s."currencyId" and m."sessionId" = s."sessionId"))))