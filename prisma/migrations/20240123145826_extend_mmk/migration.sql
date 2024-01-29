-- This is an empty migration.

CREATE OR REPLACE VIEW public."BestMmkRatesHistory"
 AS
 SELECT bmur.id::bigint AS id,
    mur.id AS "mmkUserRateId",
    mur.deposit,
    mur.loan,
    mur."tenorId",
    mur."currencyId",
    mur."userSessionId",
    bmur.type,
    us."sessionId"
   FROM "MmkUserRates" mur
     RIGHT JOIN "BestMmkUserRates" bmur ON mur.id = bmur."mmkUserRateId"
     JOIN "UserSession" us ON us.id = mur."userSessionId";

ALTER TABLE public."BestMmkRatesHistory"
    OWNER TO postgres;


CREATE OR REPLACE VIEW public."LastMmkUserQotation"
 AS
 SELECT m.id,
    m.deposit,
    m.loan,
    m."tenorId",
    m."currencyId",
    m."userSessionId",
    us."sessionId"
   FROM "MmkUserRates" m
     JOIN "UserSession" us ON m."userSessionId" = us.id
  WHERE (m.id IN ( SELECT max("MmkUserRates_1".id) AS max
           FROM "MmkUserRates" "MmkUserRates_1"
          GROUP BY "MmkUserRates_1"."userSessionId", "MmkUserRates_1"."currencyId", "MmkUserRates_1"."tenorId"));



CREATE OR REPLACE VIEW public."BestMmkRatesView"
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

ALTER TABLE public."BestMmkRatesView"
    OWNER TO postgres;

CREATE OR REPLACE VIEW public."BestMmkQotation"
 AS
 SELECT t1.id,
    t1.deposit,
    t1.loan,
    t1."tenorId",
    t1."currencyId",
    t1."userSessionId",
    t1."sessionId",
    true AS type
   FROM "LastMmkUserQotation" t1
     JOIN ( SELECT "LastMmkUserQotation"."currencyId",
            "LastMmkUserQotation"."tenorId",
            max("LastMmkUserQotation".deposit) AS max_deposit
           FROM "LastMmkUserQotation"
          GROUP BY "LastMmkUserQotation"."currencyId", "LastMmkUserQotation"."tenorId") t2 ON t1."currencyId" = t2."currencyId" AND t1."tenorId" = t2."tenorId" AND t1.deposit = t2.max_deposit
UNION ALL
 SELECT t1.id,
    t1.deposit,
    t1.loan,
    t1."tenorId",
    t1."currencyId",
    t1."userSessionId",
    t1."sessionId",
    false AS type
   FROM "LastMmkUserQotation" t1
     JOIN ( SELECT "LastMmkUserQotation"."currencyId",
            "LastMmkUserQotation"."tenorId",
            min("LastMmkUserQotation".loan) AS min_loan
           FROM "LastMmkUserQotation"
          GROUP BY "LastMmkUserQotation"."currencyId", "LastMmkUserQotation"."tenorId") t2 ON t1."currencyId" = t2."currencyId" AND t1."tenorId" = t2."tenorId" AND t1.loan = t2.min_loan;

ALTER TABLE public."BestMmkQotation"
    OWNER TO postgres;

CREATE OR REPLACE VIEW public."LastMmkSessionRate"
 AS
 SELECT s.id,
    s.rate,
    s.state,
    s."sessionId",
    s."currencyId",
    s."tenorId",
    s.date
   FROM "SessionMmkRate" s
  WHERE (s.id IN ( SELECT max(s_1.id) AS max
           FROM "SessionMmkRate" s_1
          GROUP BY s_1."sessionId", s_1."currencyId", s_1."tenorId"));




CREATE OR REPLACE VIEW public."MmkCorporateBestDealer"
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
           FROM "MmkCorporateDeal" t1_1
             JOIN ( SELECT "MmkCorporateDeal"."corporateId",
                    max("MmkCorporateDeal".price) AS price
                   FROM "MmkCorporateDeal"
                     JOIN "MmkCorporate" ON "MmkCorporateDeal"."corporateId" = "MmkCorporate".id
                     JOIN "MTransaction" ON "MTransaction".id = "MmkCorporate"."transactionId"
                  WHERE "MTransaction".type = true AND "MmkCorporate".finished = true
                  GROUP BY "MmkCorporateDeal"."corporateId") t2_1 ON t1_1."corporateId" = t2_1."corporateId" AND t1_1.price = t2_1.price) t1
     JOIN "MmkCorporate" t2 ON t1."corporateId" = t2.id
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
           FROM "MmkCorporateDeal" t1_1
             JOIN ( SELECT "MmkCorporateDeal"."corporateId",
                    min("MmkCorporateDeal".price) AS price
                   FROM "MmkCorporateDeal"
                     JOIN "MmkCorporate" ON "MmkCorporateDeal"."corporateId" = "MmkCorporate".id
                     JOIN "MTransaction" ON "MTransaction".id = "MmkCorporate"."transactionId"
                  WHERE "MTransaction".type = false AND "MmkCorporate".finished = true
                  GROUP BY "MmkCorporateDeal"."corporateId") t2_1 ON t1_1."corporateId" = t2_1."corporateId" AND t1_1.price = t2_1.price) t1
     JOIN "MmkCorporate" t2 ON t1."corporateId" = t2.id;

ALTER TABLE public."MmkCorporateBestDealer"
    OWNER TO postgres;



CREATE OR REPLACE VIEW public."BlotterMmk"
 AS
 SELECT t.id AS "transactionId",
    t.type AS "transactionType",
    fr.deposit,
    fr.loan,
    s.direct AS amount,
    df."recipientId",
    u1.fullname AS "fullNameRecipient",
    fr."userSessionId" AS "senderId",
    u2.fullname AS "fullNameSender",
    fr."tenorId",
    tn.tenor,
    fr."currencyId",
    c.name AS currency,
    true AS finished,
    us."sessionId",
    'DIRECT'::text AS method
   FROM "MmkDirectTransaction" df
     JOIN "MTransaction" t ON df."transactionId" = t.id
     JOIN "MmkUserRates" fr ON df."mmkUserRateId" = fr.id
     JOIN "Tenor" tn ON fr."tenorId" = tn.id
     JOIN "Currency" c ON fr."currencyId" = c.id
     JOIN "UserSession" us ON df."recipientId" = us.id
     JOIN "User" u1 ON us."userId" = u1.id
     JOIN "UserSession" uus ON fr."userSessionId" = uus.id
     JOIN "User" u2 ON uus."userId" = u2.id
     JOIN "Session" s ON us."sessionId" = s.id
UNION
 SELECT t.id AS "transactionId",
    t.type AS "transactionType",
    nf.deposit,
    nf.loan,
    nf.amount,
    nf."recipientId",
    u1.fullname AS "fullNameRecipient",
    nf."senderId",
    u2.fullname AS "fullNameSender",
    nf."tenorId",
    tn.tenor,
    sr."currencyId",
    c.name AS currency,
    nf.finished,
    us."sessionId",
    'NEGOTIATE'::text AS method
   FROM "MTransaction" t
     JOIN "NegotiateMmk" nf ON t.id = nf."transactionId"
     JOIN "SessionMmkRate" sr ON t."sessionMmkRateId" = sr.id
     JOIN "Currency" c ON sr."currencyId" = c.id
     JOIN "Tenor" tn ON nf."tenorId" = tn.id
     JOIN "UserSession" us ON nf."recipientId" = us.id
     JOIN "User" u1 ON us."userId" = u1.id
     JOIN "UserSession" uus ON nf."senderId" = uus.id
     JOIN "User" u2 ON uus."userId" = u2.id
UNION
 SELECT t.id AS "transactionId",
    t.type AS "transactionType",
    fcb.price AS deposit,
    '-1'::integer AS loan,
    fcb.amount,
    fcb."dealerId" AS "recipientId",
    u1.fullname AS "fullNameRecipient",
    '-1'::integer AS "senderId",
    'Corporate'::text AS "fullNameSender",
    fcb."tenorId",
    tn.tenor,
    sr."currencyId",
    c.name AS currency,
    fcb.finished,
    us."sessionId",
    'CORPORATE'::text AS method
   FROM "MTransaction" t
     JOIN "MmkCorporateBestDealer" fcb ON t.id = fcb."transactionId"
     JOIN "SessionMmkRate" sr ON t."sessionMmkRateId" = sr.id
     JOIN "Tenor" tn ON fcb."tenorId" = tn.id
     JOIN "Currency" c ON sr."currencyId" = c.id
     JOIN "UserSession" us ON fcb."dealerId" = us.id
     JOIN "User" u1 ON us."userId" = u1.id;

ALTER TABLE public."BlotterMmk"
    OWNER TO postgres;



CREATE OR REPLACE VIEW public."MmkCorporateCurrentBestDealer"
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
           FROM "MmkCorporateDeal" t1_1
             JOIN ( SELECT "MmkCorporateDeal"."corporateId",
                    max("MmkCorporateDeal".price) AS price
                   FROM "MmkCorporateDeal"
                     LEFT JOIN "MmkCorporate" ON "MmkCorporateDeal"."corporateId" = "MmkCorporate".id
                     LEFT JOIN "MTransaction" ON "MTransaction".id = "MmkCorporate"."transactionId"
                  WHERE "MTransaction".type = true AND "MmkCorporate".finished = false
                  GROUP BY "MmkCorporateDeal"."corporateId") t2_1 ON t1_1."corporateId" = t2_1."corporateId" AND t1_1.price = t2_1.price) t1
     JOIN "MmkCorporate" t2 ON t1."corporateId" = t2.id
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
           FROM "MmkCorporateDeal" t1_1
             JOIN ( SELECT "MmkCorporateDeal"."corporateId",
                    min("MmkCorporateDeal".price) AS price
                   FROM "MmkCorporateDeal"
                     LEFT JOIN "MmkCorporate" ON "MmkCorporateDeal"."corporateId" = "MmkCorporate".id
                     LEFT JOIN "MTransaction" ON "MTransaction".id = "MmkCorporate"."transactionId"
                  WHERE "MTransaction".type = false AND "MmkCorporate".finished = false
                  GROUP BY "MmkCorporateDeal"."corporateId") t2_1 ON t1_1."corporateId" = t2_1."corporateId" AND t1_1.price = t2_1.price) t1
     JOIN "MmkCorporate" t2 ON t1."corporateId" = t2.id;

ALTER TABLE public."MmkCorporateCurrentBestDealer"
    OWNER TO postgres;

CREATE OR REPLACE VIEW public."lastMmkTransaction"
 AS
 SELECT "MmkTransaction".id,
    "MmkTransaction".bid,
    "MmkTransaction".ask,
    "MmkTransaction"."tenorId",
    "MmkTransaction"."currencyId",
    "MmkTransaction"."sessionId"
   FROM "MmkTransaction"
  WHERE ("MmkTransaction".id IN ( SELECT max("MmkTransaction_1".id) AS max
           FROM "MmkTransaction" "MmkTransaction_1"
          GROUP BY "MmkTransaction_1"."tenorId", "MmkTransaction_1"."currencyId", "MmkTransaction_1"."sessionId"));


