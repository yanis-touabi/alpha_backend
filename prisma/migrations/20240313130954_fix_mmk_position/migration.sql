-- SQLBook: Code
DROP VIEW MmkPosition;
CREATE OR REPLACE VIEW "MmkPosition"
AS
SELECT row_number() OVER () AS id,
    m."userSessionId",
    m."dynamicPnl",
    m."staticPnl",
    m."sessionId",
    m."currencyId",
    m."tenorId",
    m."position",
    m."avgLoan",
    m."avgDeposit",
    m."staticPnl" * ((s.sell + s.buy)/2) AS "realStaticPnl",
    m."dynamicPnl" * ((s.sell + s.buy)/2) AS "realDynamicPnl",
    m."position" * ((s.sell + s.buy)/2) AS "realPosition"

    FROM
( SELECT row_number() OVER () AS id,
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
        JOIN "SpotCentralRate" s on (m."currencyId"  = s."currencyId");