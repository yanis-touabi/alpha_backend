-- SQLBook: Code
-- This is an empty migration.
DROP VIEW public."FwdLastSessionRate";
CREATE VIEW public."FwdLastSessionRate" AS
SELECT 
    row_number() OVER () AS id,
    forward_formula(sp.rate, mc1.rate, mc2.rate, t.tenor) AS "rate",
     mc2.rate as "vRate",
     mc1.rate as "cvRate",
    sp.state,
    mc1."sessionId",
    mc1."currencyId",
    mc1."tenorId",
    NOW() as date
FROM "MmkLastSessionRate" mc1 
JOIN "Session" s 
ON s."id" = mc1."sessionId"
JOIN "Tenor" t 
ON (mc1."tenorId" = t.id)
JOIN "MmkLastSessionRate" mc2 
ON (mc2."currencyId" = s."defaultCurrencyId" and mc1."sessionId" = mc2."sessionId" and mc1."tenorId" = mc2."tenorId")
JOIN "SpotLastSessionRate" sp ON (mc1."currencyId" = sp."currencyId" and mc1."sessionId" = sp."sessionId");

