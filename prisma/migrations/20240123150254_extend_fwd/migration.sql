-- This is an empty migration.

CREATE OR REPLACE FUNCTION public.forward_formula(
	spot double precision,
	quota double precision,
	base double precision,
	tenor double precision)
    RETURNS double precision
    LANGUAGE 'plpgsql'
    COST 100
    VOLATILE PARALLEL UNSAFE
AS $BODY$
        BEGIN
                RETURN spot * (((1 + (quota * (tenor / 360))) / (1 + (base * (tenor / 360)))));
        END;
$BODY$;





CREATE OR REPLACE VIEW public."FwdRatesView"
 AS
 SELECT fr.id,
    forward_formula(r.buy, murcv.loan, murv.deposit, t.tenor::double precision) AS bid,
    forward_formula(r.sell, murcv.deposit, murv.loan, t.tenor::double precision) AS ask,
    murcv.deposit AS "cvDeposit",
    murcv.loan AS "cvLoan",
    murv.deposit AS "vDeposit",
    murv.loan AS "vLoan",
    r.buy,
    r.sell,
    murv."currencyId" AS "currencyIdValue",
    murv."tenorId",
    murcv."currencyId" AS "currencyIdCv",
    murcv."userSessionId",
    r."currencyId",
    fr.date,
    us."sessionId",
    fr."mmkUserRatesValueId",
    fr."mmkUserRatesCvId"
   FROM "FwdRates" fr
     JOIN "MmkUserRates" murv ON fr."mmkUserRatesValueId" = murv.id
     JOIN "MmkUserRates" murcv ON fr."mmkUserRatesCvId" = murcv.id
     JOIN "Rate" r ON fr."rateId" = r.id
     JOIN "UserSession" us ON us.id = murcv."userSessionId"
     JOIN "Tenor" t ON t.id = murv."tenorId";



CREATE OR REPLACE VIEW public."RealForwardRate"
 AS
 SELECT row_number() OVER () AS id,
    dl.id AS "mmkUserRatesValueId",
    l.id AS "mmkUserRatesCvId",
    m.id AS "rateId",
    m."userSessionId"
   FROM "MarketRate" m
     JOIN "LastMmkUserQotation" l ON m."currencyId" = l."currencyId" AND m."userSessionId" = l."userSessionId"
     JOIN "Session" s ON s.id = m."sessionId"
     JOIN "LastMmkUserQotation" dl ON s."defaultCurrencyId" = dl."currencyId" AND l."tenorId" = dl."tenorId" AND l."userSessionId" = dl."userSessionId";



CREATE OR REPLACE VIEW public."LastFwdUserQotation"
 AS
 SELECT fr.id,
    fr.bid,
    fr.ask,
    fr."cvDeposit",
    fr."cvLoan",
    fr."vDeposit",
    fr."vLoan",
    fr.buy,
    fr.sell,
    fr."tenorId",
    fr."currencyId",
    fr."userSessionId",
    us."sessionId",
    fr."mmkUserRatesValueId",
    fr."mmkUserRatesCvId"
   FROM "FwdRatesView" fr
     JOIN "UserSession" us ON fr."userSessionId" = us.id
  WHERE (fr.id IN ( SELECT max("FwdRatesView".id) AS max
           FROM "FwdRatesView"
          GROUP BY "FwdRatesView"."userSessionId", "FwdRatesView"."currencyId", "FwdRatesView"."tenorId"));

CREATE OR REPLACE VIEW public."BestFwdRatesHistory"
 AS
 SELECT row_number() OVER (ORDER BY fr.id) AS id,
    fr.id AS "fwdRatesId",
    fr.bid,
    fr.ask,
    fr."tenorId",
    fr."currencyIdCv" AS "currencyId",
    fr."userSessionId",
    bf.type,
    us."sessionId"
   FROM "FwdRatesView" fr
     RIGHT JOIN "BestFwdRates" bf ON fr.id = bf."fwdRatesId"
     JOIN "UserSession" us ON fr."userSessionId" = us.id;


CREATE OR REPLACE VIEW public."BestFwdRatesView"
 AS
 SELECT row_number() OVER (ORDER BY bfr.id) AS id,
    bfr.id AS "bestFwdRatesHistoryId",
    bfr."fwdRatesId",
    bfr.bid,
    bfr.ask,
    bfr.type,
    bfr."userSessionId",
    bfr."currencyId",
    bfr."tenorId",
    us."sessionId",
    c.name AS currency,
    t.tenor,
    u.fullname
   FROM "BestFwdRatesHistory" bfr
     JOIN "Currency" c ON bfr."currencyId" = c.id
     JOIN "Tenor" t ON bfr."tenorId" = t.id
     JOIN "UserSession" us ON bfr."userSessionId" = us.id
     JOIN "User" u ON us."userId" = u.id
  WHERE (bfr.id IN ( SELECT max("BestFwdRatesHistory".id) AS max
           FROM "BestFwdRatesHistory"
          GROUP BY "BestFwdRatesHistory".type, us."sessionId", "BestFwdRatesHistory"."currencyId", "BestFwdRatesHistory"."tenorId"));



CREATE OR REPLACE VIEW public."ForwardCorporateBestDealer"
 AS
 SELECT t2.id,
    t2.amount,
    t2.finished,
    t2."tenorId",
    t2."transactionId",
    t1."dealerId",
    t1.price,
    t1."corporateId",
    t2."currencyId"
   FROM ( SELECT t1_1.id,
            t1_1.price,
            t1_1."dealerId",
            t1_1."corporateId"
           FROM "ForwardCorporateDeal" t1_1
             JOIN ( SELECT "ForwardCorporateDeal"."corporateId",
                    max("ForwardCorporateDeal".price) AS price
                   FROM "ForwardCorporateDeal"
                     JOIN "ForwardCorporate" ON "ForwardCorporateDeal"."corporateId" = "ForwardCorporate".id
                     JOIN "FwdTransaction" ON "FwdTransaction".id = "ForwardCorporate"."transactionId"
                  WHERE "FwdTransaction".type = true AND "ForwardCorporate".finished = true
                  GROUP BY "ForwardCorporateDeal"."corporateId") t2_1 ON t1_1."corporateId" = t2_1."corporateId" AND t1_1.price = t2_1.price) t1
     JOIN "ForwardCorporate" t2 ON t1."corporateId" = t2.id
UNION
 SELECT t2.id,
    t2.amount,
    t2.finished,
    t2."tenorId",
    t2."transactionId",
    t1."dealerId",
    t1.price,
    t1."corporateId",
    t2."currencyId"
   FROM ( SELECT t1_1.id,
            t1_1.price,
            t1_1."dealerId",
            t1_1."corporateId"
           FROM "ForwardCorporateDeal" t1_1
             JOIN ( SELECT "ForwardCorporateDeal"."corporateId",
                    min("ForwardCorporateDeal".price) AS price
                   FROM "ForwardCorporateDeal"
                     JOIN "ForwardCorporate" ON "ForwardCorporateDeal"."corporateId" = "ForwardCorporate".id
                     JOIN "FwdTransaction" ON "FwdTransaction".id = "ForwardCorporate"."transactionId"
                  WHERE "FwdTransaction".type = false AND "ForwardCorporate".finished = true
                  GROUP BY "ForwardCorporateDeal"."corporateId") t2_1 ON t1_1."corporateId" = t2_1."corporateId" AND t1_1.price = t2_1.price) t1
     JOIN "ForwardCorporate" t2 ON t1."corporateId" = t2.id;


CREATE OR REPLACE VIEW public."ForwardCorporateCurrentBestDealer"
 AS
 SELECT t2.id,
    t2.amount,
    t2.finished,
    t2."tenorId",
    t2."transactionId",
    t1."dealerId",
    t1.price,
    t1."corporateId"
   FROM ( SELECT t1_1.id,
            t1_1.price,
            t1_1."dealerId",
            t1_1."corporateId"
           FROM "ForwardCorporateDeal" t1_1
             JOIN ( SELECT "ForwardCorporateDeal"."corporateId",
                    max("ForwardCorporateDeal".price) AS price
                   FROM "ForwardCorporateDeal"
                     LEFT JOIN "ForwardCorporate" ON "ForwardCorporateDeal"."corporateId" = "ForwardCorporate".id
                     LEFT JOIN "FwdTransaction" ON "FwdTransaction".id = "ForwardCorporate"."transactionId"
                  WHERE "FwdTransaction".type = true AND "ForwardCorporate".finished = false
                  GROUP BY "ForwardCorporateDeal"."corporateId") t2_1 ON t1_1."corporateId" = t2_1."corporateId" AND t1_1.price = t2_1.price) t1
     JOIN "ForwardCorporate" t2 ON t1."corporateId" = t2.id
UNION
 SELECT t2.id,
    t2.amount,
    t2.finished,
    t2."tenorId",
    t2."transactionId",
    t1."dealerId",
    t1.price,
    t1."corporateId"
   FROM ( SELECT t1_1.id,
            t1_1.price,
            t1_1."dealerId",
            t1_1."corporateId"
           FROM "ForwardCorporateDeal" t1_1
             JOIN ( SELECT "ForwardCorporateDeal"."corporateId",
                    min("ForwardCorporateDeal".price) AS price
                   FROM "ForwardCorporateDeal"
                     LEFT JOIN "ForwardCorporate" ON "ForwardCorporateDeal"."corporateId" = "ForwardCorporate".id
                     LEFT JOIN "FwdTransaction" ON "FwdTransaction".id = "ForwardCorporate"."transactionId"
                  WHERE "FwdTransaction".type = false AND "ForwardCorporate".finished = false
                  GROUP BY "ForwardCorporateDeal"."corporateId") t2_1 ON t1_1."corporateId" = t2_1."corporateId" AND t1_1.price = t2_1.price) t1
     JOIN "ForwardCorporate" t2 ON t1."corporateId" = t2.id;




CREATE OR REPLACE VIEW public."BlotterForward"
 AS
 SELECT t.id AS "transactionId",
    t.type AS "transactionType",
    fr.bid,
    fr.ask,
    s.direct AS amount,
    df."recipientId",
    u1.fullname AS "fullNameRecipient",
    fr."userSessionId" AS "senderId",
    u2.fullname AS "fullNameSender",
    fr."tenorId",
    tn.tenor,
    true AS finished,
    'DIRECT'::text AS method,
    fr."currencyId",
    c.name AS currency,
    t."time",
        CASE
            WHEN h."bestmmkUserRateDepositId" IS NULL OR h."bestmmkUserRateLoanId" IS NULL OR h."bestMarketId" IS NULL THEN false
            ELSE true
        END AS "isHedged",
        CASE
            WHEN h."bestmmkUserRateDepositId" IS NULL THEN false
            ELSE true
        END AS "isDeposit",
        CASE
            WHEN h."bestmmkUserRateLoanId" IS NULL THEN false
            ELSE true
        END AS "isLoan",
        CASE
            WHEN h."bestMarketId" IS NULL THEN false
            ELSE true
        END AS "isSpot",
    h.id AS "hedgedId"
   FROM "DirectForward" df
     JOIN "FwdTransaction" t ON df."transactionId" = t.id
     JOIN "FwdRatesView" fr ON df."FwdRatesId" = fr.id
     JOIN "Tenor" tn ON fr."tenorId" = tn.id
     JOIN "Currency" c ON fr."currencyId" = c.id
     JOIN "UserSession" us ON df."recipientId" = us.id
     JOIN "Session" s ON us."sessionId" = s.id
     JOIN "User" u1 ON us."userId" = u1.id
     JOIN "UserSession" uus ON fr."userSessionId" = uus.id
     JOIN "User" u2 ON uus."userId" = u2.id
     LEFT JOIN "Hedged" h ON t.id = h."transactionId"
UNION
 SELECT t.id AS "transactionId",
    t.type AS "transactionType",
    nf.bid,
    nf.ask,
    nf.amount,
    nf."recipientId",
    u1.fullname AS "fullNameRecipient",
    nf."senderId",
    u2.fullname AS "fullNameSender",
    nf."tenorId",
    tn.tenor,
    nf.finished,
    'NEGOTIATE'::text AS method,
    nf."currencyId",
    c.name AS currency,
    t."time",
        CASE
            WHEN h."bestmmkUserRateDepositId" IS NULL OR h."bestmmkUserRateLoanId" IS NULL OR h."bestMarketId" IS NULL THEN false
            ELSE true
        END AS "isHedged",
        CASE
            WHEN h."bestmmkUserRateDepositId" IS NULL THEN false
            ELSE true
        END AS "isDeposit",
        CASE
            WHEN h."bestmmkUserRateLoanId" IS NULL THEN false
            ELSE true
        END AS "isLoan",
        CASE
            WHEN h."bestMarketId" IS NULL THEN false
            ELSE true
        END AS "isSpot",
    h.id AS "hedgedId"
   FROM "FwdTransaction" t
     JOIN "NegotiateForward" nf ON t.id = nf."transactionId"
     JOIN "Tenor" tn ON nf."tenorId" = tn.id
     JOIN "Currency" c ON nf."currencyId" = c.id
     JOIN "UserSession" us ON nf."recipientId" = us.id
     JOIN "User" u1 ON us."userId" = u1.id
     JOIN "UserSession" uus ON nf."senderId" = uus.id
     JOIN "User" u2 ON uus."userId" = u2.id
     LEFT JOIN "Hedged" h ON t.id = h."transactionId"
  WHERE nf.finished = true
UNION
 SELECT t.id AS "transactionId",
    t.type AS "transactionType",
    fcb.price AS bid,
    '-1'::integer AS ask,
    fcb.amount,
    fcb."dealerId" AS "recipientId",
    u1.fullname AS "fullNameRecipient",
    '-1'::integer AS "senderId",
    'Corporate'::text AS "fullNameSender",
    fcb."tenorId",
    tn.tenor,
    fcb.finished,
    'CORPORATE'::text AS method,
    fcb."currencyId",
    c.name AS currency,
    t."time",
        CASE
            WHEN h."bestmmkUserRateDepositId" IS NULL OR h."bestmmkUserRateLoanId" IS NULL OR h."bestMarketId" IS NULL THEN false
            ELSE true
        END AS "isHedged",
        CASE
            WHEN h."bestmmkUserRateDepositId" IS NULL THEN false
            ELSE true
        END AS "isDeposit",
        CASE
            WHEN h."bestmmkUserRateLoanId" IS NULL THEN false
            ELSE true
        END AS "isLoan",
        CASE
            WHEN h."bestMarketId" IS NULL THEN false
            ELSE true
        END AS "isSpot",
    h.id AS "hedgedId"
   FROM "FwdTransaction" t
     JOIN "ForwardCorporateBestDealer" fcb ON t.id = fcb."transactionId"
     JOIN "Tenor" tn ON fcb."tenorId" = tn.id
     JOIN "Currency" c ON fcb."currencyId" = c.id
     JOIN "UserSession" us ON fcb."dealerId" = us.id
     JOIN "User" u1 ON us."userId" = u1.id
     LEFT JOIN "Hedged" h ON t.id = h."transactionId";

ALTER TABLE public."BlotterForward"
    OWNER TO postgres;



CREATE OR REPLACE VIEW public."FairValue"
 AS
 SELECT row_number() OVER () AS id,
    ask."fairValue" AS ask,
    bid."fairValue" AS bid,
    ask."defaultDeposit",
    ask."counterLoan",
    bid."counterDeposit",
    bid."defaultLoan",
    ask."defDepoId",
    ask."cvLoanId",
    bid."cvDepoId",
    bid."defLoanId",
    ask.sell,
    bid.buy,
    ask."sessionId",
    ask."currencyId",
    ask."tenorId",
    ask."bestSpotId" AS "spotAskId",
    bid."bestSpotId" AS "spotBidId"
   FROM ( SELECT mmkt.id,
            forward_formula(bmr.sell, mmkt.loan, mmkd.deposit, t.tenor::double precision) AS "fairValue",
            mmkd.deposit AS "defaultDeposit",
            mmkt.loan AS "counterLoan",
            mmkd."bestMmkRatesHistoryId" AS "defDepoId",
            mmkt."bestMmkRatesHistoryId" AS "cvLoanId",
            bmr.sell,
            mmkt."sessionId",
            mmkt."currencyId",
            mmkt."tenorId",
            true AS type,
            bmr."bestSpotId"
           FROM "BestMmkRatesView" mmkt
             JOIN "Tenor" t ON mmkt."tenorId" = t.id
             JOIN "Session" s ON s.id = mmkt."sessionId"
             JOIN "BestMmkRatesView" mmkd ON s."defaultCurrencyId" = mmkd."currencyId" AND mmkt."sessionId" = mmkd."sessionId" AND mmkt."tenorId" = mmkd."tenorId"
             JOIN "BestMarketRate" bmr ON mmkt."currencyId" = bmr."currencyId" AND mmkt."sessionId" = bmr."sessionId"
          WHERE bmr.type = true AND mmkd.type = true AND mmkt.type = false) ask
     JOIN ( SELECT mmkt.id,
            forward_formula(bmr.buy, mmkt.deposit, mmkd.loan, t.tenor::double precision) AS "fairValue",
            mmkt.deposit AS "counterDeposit",
            mmkd.loan AS "defaultLoan",
            mmkt."bestMmkRatesHistoryId" AS "cvDepoId",
            mmkd."bestMmkRatesHistoryId" AS "defLoanId",
            bmr.buy,
            mmkt."sessionId",
            mmkt."currencyId",
            mmkt."tenorId",
            false AS type,
            bmr."bestSpotId"
           FROM "BestMmkRatesView" mmkt
             JOIN "Tenor" t ON mmkt."tenorId" = t.id
             JOIN "Session" s ON s.id = mmkt."sessionId"
             JOIN "BestMmkRatesView" mmkd ON s."defaultCurrencyId" = mmkd."currencyId" AND mmkt."sessionId" = mmkd."sessionId" AND mmkt."tenorId" = mmkd."tenorId"
             JOIN "BestMarketRate" bmr ON mmkt."currencyId" = bmr."currencyId" AND mmkt."sessionId" = bmr."sessionId"
          WHERE bmr.type = false AND mmkd.type = false AND mmkt.type = true) bid ON ask."sessionId" = bid."sessionId" AND ask."currencyId" = bid."currencyId" AND ask."tenorId" = bid."tenorId";

ALTER TABLE public."FairValue"
    OWNER TO postgres;

CREATE OR REPLACE VIEW public."PhoneCallDelear"
 AS
 SELECT row_number() OVER (ORDER BY fc.id) AS id,
    fc.id AS "fwdCorporateId",
    fc.amount,
    fc.finished,
    fc."tenorId",
    fc."transactionId",
    fcd.id AS "fwdCorporateDealId",
    fcd.price AS "dealPrice",
    fcd."dealerId",
    fcd."corporateId"
   FROM "ForwardCorporate" fc
     JOIN "ForwardCorporateDeal" fcd ON fc.id = fcd."corporateId";

