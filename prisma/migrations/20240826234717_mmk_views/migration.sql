-- SQLBook: Code
-- This is an empty migration.

-- This is an empty migration.

CREATE OR REPLACE VIEW public."MmkFirstQuotation" AS  SELECT m.id,
    m.deposit,
    m.loan,
    m."currencyId",
    m."userTeamId",
    us."teamId",
    us."userId",
    u.email,
    u.baned,
    u.created,
    u."lastLogin",
    c.name AS "currencyName",
    u.fullname,
    us."sessionId",
    m."tenorId",
    t.tenor
   FROM (((("MmkRate" m
     JOIN "UserTeamDetails" us ON ((m."userTeamId" = us.id)))
     JOIN "User" u ON ((us."userId" = u.id)))
     JOIN "Currency" c ON ((m."currencyId" = c.id)))
     JOIN "Tenor" t ON ((m."tenorId" = t.id)))
  WHERE (m.id IN ( SELECT min(m_1.id) AS min
           FROM "MmkRate" m_1
          GROUP BY m_1."userTeamId", m_1."currencyId", m_1."tenorId"));


CREATE OR REPLACE VIEW public."MmkLastQuotation" AS  SELECT m.id,
    m.deposit,
    m.loan,
    m."currencyId",
    m."userTeamId",
    us."teamId",
    us."userId",
    u.email,
    u.baned,
    u.created,
    u."lastLogin",
    c.name AS "currencyName",
    u.fullname,
    us."sessionId",
    m."tenorId",
    t.tenor
   FROM (((("MmkRate" m
     JOIN "UserTeamDetails" us ON ((m."userTeamId" = us.id)))
     JOIN "User" u ON ((us."userId" = u.id)))
     JOIN "Currency" c ON ((m."currencyId" = c.id)))
     JOIN "Tenor" t ON ((m."tenorId" = t.id)))
  WHERE (m.id IN ( SELECT max(m_1.id) AS max
           FROM "MmkRate" m_1
          GROUP BY m_1."userTeamId", m_1."currencyId", m_1."tenorId"));

-- begin change
CREATE OR REPLACE VIEW public."MmkTeamLastQuotation" AS  SELECT m.id,
    m.deposit,
    m.loan,
    m."currencyId",
    m."userTeamId",
    us."teamId",
    us."name",
    c.name AS "currencyName",
    us."sessionId",
    m."tenorId",
    t.tenor
   FROM (((("MmkRate" m
     JOIN "UserTeamDetails" us ON ((m."userTeamId" = us.id)))
     JOIN "User" u ON ((us."userId" = u.id)))
     JOIN "Currency" c ON ((m."currencyId" = c.id)))
     JOIN "Tenor" t ON ((m."tenorId" = t.id)))
  WHERE (m.id IN ( SELECT max(m_1.id) AS max
           FROM "MmkRate" m_1
           JOIN "UserTeam" us_1 on ((m_1."userTeamId" = us_1.id))
          GROUP BY m_1."userTeamId", m_1."currencyId", m_1."tenorId"));
-- end change


CREATE OR REPLACE VIEW public."MmkBestRateHistory" AS  SELECT (bmur.id)::bigint AS id,
    mur.id AS "mmkRateId",
    mur.deposit,
    mur.loan,
    mur."tenorId",
    mur."currencyId",
    mur."userTeamId",
    bmur.type,
    us."sessionId",
    us."teamId",
    us."name"
   FROM (("MmkRate" mur
     RIGHT JOIN "BestMmkRate" bmur ON ((mur.id = bmur."mmkRateId")))
     JOIN "UserTeamDetails" us ON ((us.id = mur."userTeamId")));

CREATE OR REPLACE VIEW public."MmkLastSessionRate" AS  SELECT id,
    rate,
    state,
    "sessionId",
    "currencyId",
    "tenorId",
    date
   FROM "SessionMmkRate" s
  WHERE (id IN ( SELECT max(s_1.id) AS max
           FROM "SessionMmkRate" s_1
          GROUP BY s_1."sessionId", s_1."currencyId", s_1."tenorId"));


CREATE OR REPLACE VIEW public."MmkMarketRate" AS  SELECT m.id,
    m.deposit,
    m.loan,
    m."currencyId",
    m."userTeamId",
    us."teamId",
    us."name",
    us."userId",
    u.email,
    u.baned,
    u.created,
    u."lastLogin",
    c.name AS "currencyName",
    u.fullname,
    us."sessionId",
    m."tenorId",
    t.tenor
   FROM (((("MmkRate" m
     JOIN "UserTeamDetails" us ON ((m."userTeamId" = us.id)))
     JOIN "User" u ON ((us."userId" = u.id)))
     JOIN "Currency" c ON ((m."currencyId" = c.id)))
     JOIN "Tenor" t ON ((m."tenorId" = t.id)))
  WHERE (m.id IN ( SELECT max(m_1.id) AS max
           FROM "MmkRate" m_1
          GROUP BY m_1."userTeamId", m_1."currencyId", m_1."tenorId"));

-- begin change
  CREATE OR REPLACE VIEW public."MmkTeamMarketRate" AS  SELECT m.id,
    m.deposit,
    m.loan,
    m."currencyId",
    m."userTeamId",
    us."teamId",
    us."name",
    c.name AS "currencyName",
    us."sessionId",
    m."tenorId",
    t.tenor
   FROM (((("MmkRate" m
     JOIN "UserTeamDetails" us ON ((m."userTeamId" = us.id)))
     JOIN "User" u ON ((us."userId" = u.id)))
     JOIN "Currency" c ON ((m."currencyId" = c.id)))
     JOIN "Tenor" t ON ((m."tenorId" = t.id)))
  WHERE (m.id IN ( SELECT max(m_1.id) AS max
           FROM "MmkRate" m_1
           JOIN "UserTeam" us_1 ON ((m_1."userTeamId" = us_1.id))
          GROUP BY us_1."teamId", m_1."currencyId", m_1."tenorId"));
-- end change

-- begin change
  CREATE OR REPLACE VIEW public."MmkTeamBestRateHistory" AS  SELECT (bmur.id)::bigint AS id,
    mur.id AS "mmkRateId",
    mur.deposit,
    mur.loan,
    mur."tenorId",
    mur."currencyId",
    mur."userTeamId",
    bmur.type,
    mur."sessionId",
    mur."teamId",
    mur."name"
   FROM ("MmkTeamMarketRate" mur
     RIGHT JOIN "BestMmkRate" bmur ON ((mur.id = bmur."mmkRateId")));
-- end change

CREATE OR REPLACE VIEW public."MmkBestMarketRate" AS  SELECT bmr."mmkRateId" AS id,
    bmr.id AS "bestMmkId",
    bmr.deposit,
    bmr.loan,
    bmr.type,
    bmr."userTeamId",
    us."teamId",
    us."name",
    us."userId",
    us."sessionId",
    bmr."currencyId",
    bmr."tenorId",
    c.name AS currency,
    t.tenor,
    u.fullname
   FROM (((("MmkBestRateHistory" bmr
     LEFT JOIN "Currency" c ON ((bmr."currencyId" = c.id)))
     LEFT JOIN "Tenor" t ON ((bmr."tenorId" = t.id)))
     LEFT JOIN "UserTeamDetails" us ON ((bmr."userTeamId" = us.id)))
     JOIN "User" u ON ((us."userId" = u.id)))
  WHERE (bmr.id IN ( SELECT max("MmkBestRateHistory".id) AS max
           FROM ("MmkBestRateHistory"
             JOIN "SocketToken" st ON (("MmkBestRateHistory"."userTeamId" = st."userId")))
          GROUP BY "MmkBestRateHistory".type, "MmkBestRateHistory"."sessionId", "MmkBestRateHistory"."currencyId", "MmkBestRateHistory"."tenorId"));


-- begin change
CREATE OR REPLACE VIEW public."MmkTeamBestMarketRate" AS  SELECT bmr."mmkRateId" AS id,
    bmr.id AS "bestMmkId",
    bmr.deposit,
    bmr.loan,
    bmr.type,
    bmr."userTeamId",
    us."teamId",
    us."name",
    us."userId",
    us."sessionId",
    bmr."currencyId",
    bmr."tenorId",
    c.name AS currency,
    t.tenor,
    u.fullname
   FROM (((("MmkTeamBestRateHistory" bmr
     LEFT JOIN "Currency" c ON ((bmr."currencyId" = c.id)))
     LEFT JOIN "Tenor" t ON ((bmr."tenorId" = t.id)))
     LEFT JOIN "UserTeamDetails" us ON ((bmr."userTeamId" = us.id)))
     JOIN "User" u ON ((us."userId" = u.id)))
  WHERE (bmr.id IN ( SELECT max("MmkTeamBestRateHistory".id) AS max
           FROM ("MmkTeamBestRateHistory"
             JOIN "SocketToken" st ON (("MmkTeamBestRateHistory"."userTeamId" = st."userId")))
          GROUP BY "MmkTeamBestRateHistory".type, "MmkTeamBestRateHistory"."sessionId", "MmkTeamBestRateHistory"."currencyId", "MmkTeamBestRateHistory"."tenorId"));
-- end change


CREATE OR REPLACE VIEW public."MmkTransactionRate" AS  SELECT t.id,
        CASE
            WHEN (t."bestMmkRateLoanId" IS NULL) THEN s.rate
            ELSE ((ra.loan + rb.deposit) / (2)::double precision)
        END AS "dynamicRate",
        CASE
            WHEN (t."bestMmkRateDepositId" IS NULL) THEN s.rate
            ELSE ra.loan
        END AS loan,
        CASE
            WHEN (t."sessionMmkRateId" IS NULL) THEN s.rate
            ELSE rb.deposit
        END AS deposit,
    t.type,
    t."time",
    t."bestMmkRateLoanId",
    t."bestMmkRateDepositId",
    t."sessionMmkRateId"
   FROM ((((("MmkTransaction" t
     LEFT JOIN "BestMmkRate" ba ON ((t."bestMmkRateDepositId" = ba.id)))
     LEFT JOIN "BestMmkRate" bb ON ((t."bestMmkRateLoanId" = bb.id)))
     LEFT JOIN "MmkRate" ra ON ((ba."mmkRateId" = ra.id)))
     LEFT JOIN "MmkRate" rb ON ((bb."mmkRateId" = rb.id)))
     LEFT JOIN "SessionMmkRate" s ON ((t."sessionMmkRateId" = s.id)));

-- begin change  
CREATE OR REPLACE VIEW public."TeamNegotiateMmk" AS  SELECT
    ns.id,
    ns.amount,
    ns.loan,
    ns.deposit,
    ns.notify,
    ns.finished,
    ns."recipientId",
    us."teamId" AS "recipientTeamId",
    t1.name AS "recipientTeamName",
    ns."senderId",
    uss."teamId" AS "senderTeamId",
    t2.name AS "senderTeamName",
    ns."transactionId",
    ns."tenorId",
    t.tenor
   FROM "NegotiateMmk" ns
    JOIN "UserTeam" us ON (ns."recipientId" = us."id")
    JOIN "Team" t1 ON (us."teamId" = t1.id)
    JOIN "UserTeam" uss ON (ns."senderId" = uss."id")
    JOIN "Team" t2 ON (uss."teamId" = t2.id)
    JOIN "Tenor" t ON (ns."tenorId" = t.id);
-- end change

-- begin change
CREATE OR REPLACE VIEW public."GeneralMmkQuotation" AS
    SELECT m.id,
    m.deposit,
    m.loan,
    m."tenorId",
    m."userTeamId",
    ut."userId",
    ut."teamId",
    t.name AS "teamName",
    u.email,
    u.baned,
    u.created,
    u.fullname,
    u."lastLogin",
    m."currencyId",
    c.name,
    t."sessionId",
    m.date 
FROM "MmkRate" m
JOIN "UserTeam" ut ON (m."userTeamId" = ut.id)    
JOIN "Team" t ON (ut."teamId" = t.id)   
JOIN "User" u ON (ut."userId" = u.id)
JOIN "Currency" c ON (m."currencyId" = c.id);  
-- end change

CREATE OR REPLACE VIEW public."MmkBestDealers" AS  SELECT a.id,
    a.amount,
    a.finished,
    a."transactionId",
    COALESCE(a.price, (0)::double precision) AS price,
    a."dynamicRate",
    COALESCE(a."dealerId", 0) AS "dealerId",
    COALESCE(a."teamId", 0) AS "teamId",
    COALESCE(a."teamName", '') AS "teamName",
    a."time",
    a."sessionMmkRateId",
    a.type,
    a."tenorId",
    a."sessionId",
    a."currencyId"
   FROM ( SELECT c.id,
            c.amount,
            c.finished,
            c."transactionId",
            cd.price,
            t."dynamicRate",
            cd."dealerId",
            cd."teamId",
            cd."teamName",
            t."time",
            t."sessionMmkRateId",
            t.type,
            s."tenorId",
            s."sessionId",
            s."currencyId",
            cd.id AS "dealId"
           FROM ((("MmkCorporate" c
             LEFT JOIN ( SELECT "MmkCorporateDeal".id,
                    "MmkCorporateDeal".price,
                    "MmkCorporateDeal"."dealerId",
                    "MmkCorporateDeal"."corporateId",
                    u."teamId" AS "teamId",
                    u."name" AS "teamName"
                   FROM "MmkCorporateDeal"
                   JOIN "UserTeamDetails" u ON ("MmkCorporateDeal"."dealerId" = u.id)
                  WHERE ("MmkCorporateDeal".id IN ( SELECT max(a_1.id) AS id
                           FROM ("MmkCorporateDeal" a_1
                             JOIN ( SELECT min("MmkCorporateDeal_1".price) AS prices,
                                    "MmkCorporateDeal_1"."corporateId"
                                   FROM "MmkCorporateDeal" "MmkCorporateDeal_1"
                                  GROUP BY "MmkCorporateDeal_1"."corporateId") b_1 ON ((a_1.price = b_1.prices)))
                          GROUP BY a_1."corporateId"))) cd ON ((c.id = cd."corporateId")))
             JOIN "MmkTransactionRate" t ON ((t.id = c."transactionId")))
             JOIN "SessionMmkRate" s ON ((t."sessionMmkRateId" = s.id)))
          WHERE (t.type = true)) a
UNION
 SELECT a.id,
    a.amount,
    a.finished,
    a."transactionId",
    COALESCE(a.price, (0)::double precision) AS price,
    a."dynamicRate",
    COALESCE(a."dealerId", 0) AS "dealerId",
    COALESCE(a."teamId", 0) AS "teamId",
    COALESCE(a."teamName", '') AS "teamName",
    a."time",
    a."sessionMmkRateId",
    a.type,
    a."tenorId",
    a."sessionId",
    a."currencyId"
   FROM ( SELECT c.id,
            c.amount,
            c.finished,
            c."transactionId",
            cd.price,
            t."dynamicRate",
            cd."dealerId",
            cd."teamId",
            cd."teamName",
            t."time",
            t."sessionMmkRateId",
            t.type,
            s."tenorId",
            s."sessionId",
            s."currencyId",
            cd.id AS "dealId"
           FROM ((("MmkCorporate" c
             LEFT JOIN ( SELECT "MmkCorporateDeal".id,
                    "MmkCorporateDeal".price,
                    "MmkCorporateDeal"."dealerId",
                    "MmkCorporateDeal"."corporateId",
                    u."teamId" AS "teamId",
                    u."name" AS "teamName"
                   FROM "MmkCorporateDeal"
                   JOIN "UserTeamDetails" u ON ("MmkCorporateDeal"."dealerId" = u.id)
                  WHERE ("MmkCorporateDeal".id IN ( SELECT min(a_1.id) AS id
                           FROM ("MmkCorporateDeal" a_1
                             JOIN ( SELECT max("MmkCorporateDeal_1".price) AS prices,
                                    "MmkCorporateDeal_1"."corporateId"
                                   FROM "MmkCorporateDeal" "MmkCorporateDeal_1"
                                  GROUP BY "MmkCorporateDeal_1"."corporateId") b_1 ON ((a_1.price = b_1.prices)))
                          GROUP BY a_1."corporateId"))) cd ON ((c.id = cd."corporateId")))
             JOIN "MmkTransactionRate" t ON ((t.id = c."transactionId")))
             JOIN "SessionMmkRate" s ON ((t."sessionMmkRateId" = s.id)))
          WHERE (t.type = false)) a;
    

CREATE OR REPLACE VIEW public."MmkBlotter" AS  SELECT t.id,
    'DIRECT'::text AS market,
    t.type AS action,
    r."userTeamId" AS "senderId",
    us."teamId" AS "senderTeamId",
    us."name" AS "senderTeamName",
    d."recipientId",
    uss."teamId" AS "recipientTeamId",
    uss."name" AS "recipientTeamName",
    u.fullname AS "fullnameSender",
    uu.fullname AS "fullnameRecipient",
    t."time",
    r.loan,
    r.deposit,
    t."dynamicRate",
    c.name AS currency,
    us."sessionId",
    se.direct AS amount,
    s.rate AS price,
    c.id AS "currencyId",
    s."tenorId",
    tr.tenor
   FROM (((((((((("MmkTransactionRate" t
     JOIN "DirectMmk" d ON ((t.id = d."transactionId")))
     JOIN "MmkRate" r ON ((d."mmkRateId" = r.id)))
     JOIN "UserTeamDetails" us ON ((r."userTeamId" = us.id)))
     JOIN "User" u ON ((us."userId" = u.id)))
     JOIN "UserTeamDetails" uss ON ((d."recipientId" = uss.id)))
     JOIN "User" uu ON ((uss."userId" = uu.id)))
     JOIN "SessionMmkRate" s ON ((t."sessionMmkRateId" = s.id)))
     JOIN "Session" se ON ((s."sessionId" = se.id)))
     JOIN "Currency" c ON ((s."currencyId" = c.id)))
     JOIN "Tenor" tr ON ((s."tenorId" = tr.id)))
UNION
 SELECT t.id,
    'NIGOCIATE'::text AS market,
    t.type AS action,
    d."senderId",
    us."teamId" AS "senderTeamId",
    us."name" AS "senderTeamName",
    d."recipientId",
    uss."teamId" AS "recipientTeamId",
    uss."name" AS "recipientTeamName",
    u.fullname AS "fullnameSender",
    uu.fullname AS "fullnameRecipient",
    t."time",
    d.loan,
    d.deposit,
    t."dynamicRate",
    c.name AS currency,
    us."sessionId",
    d.amount,
    s.rate AS price,
    c.id AS "currencyId",
    s."tenorId",
    tr.tenor
   FROM ((((((((("MmkTransactionRate" t
     JOIN "NegotiateMmk" d ON ((t.id = d."transactionId")))
     JOIN "UserTeamDetails" us ON ((d."senderId" = us.id)))
     JOIN "User" u ON ((us."userId" = u.id)))
     JOIN "UserTeamDetails" uss ON ((d."recipientId" = uss.id)))
     JOIN "User" uu ON ((uss."userId" = uu.id)))
     JOIN "SessionMmkRate" s ON ((t."sessionMmkRateId" = s.id)))
     JOIN "Session" se ON ((s."sessionId" = se.id)))
     JOIN "Currency" c ON ((s."currencyId" = c.id)))
     JOIN "Tenor" tr ON ((s."tenorId" = tr.id)))
  WHERE (t.type IS NOT NULL)
UNION
 SELECT d."transactionId" AS id,
    'CORPORATE'::text AS market,
    d.type AS action,
    '-1'::integer AS "senderId",
    '-1'::integer AS "senderTeamId",
    '-1'::text AS "senderTeamName",
    d."dealerId" AS "recipientId",
	  us."teamId" AS "recipientTeamId",
    us."name" AS "recipientTeamName",
    'Corporate'::text AS "fullnameSender",
    u.fullname AS "fullnameRecipient",
    d."time",
    d.price AS loan,
    d.price AS deposit,
    d."dynamicRate",
    c.name AS currency,
    us."sessionId",
    d.amount,
    s.rate AS price,
    c.id AS "currencyId",
    d."tenorId",
    tr.tenor
   FROM (((((("MmkBestDealers" d
     JOIN "UserTeamDetails" us ON ((d."dealerId" = us.id)))
     JOIN "User" u ON ((us."userId" = u.id)))
     JOIN "SessionMmkRate" s ON ((d."sessionMmkRateId" = s.id)))
     JOIN "Session" se ON ((s."sessionId" = se.id)))
     JOIN "Currency" c ON ((s."currencyId" = c.id)))
     JOIN "Tenor" tr ON ((s."tenorId" = tr.id)))
UNION
 SELECT t.id,
    'HEDGED_DEPOSIT'::text AS market,
    t.type AS action,
    usd.id AS "senderId",
    usd."teamId" AS "senderTeamId",
    usd."name" AS "senderTeamName",
    us.id AS "recipientId",
    us."teamId" AS "recipientTeamId",
    us."name" AS "recipientTeamName",
    ud.fullname AS "fullnameSender",
    u.fullname AS "fullnameRecipient",
    t."time",
    t.loan,
    t.deposit,
    t."dynamicRate",
    c.name AS currency,
    us."sessionId",
    se.direct AS amount,
    smr.rate AS price,
    c.id AS "currencyId",
    smr."tenorId",
    tr.tenor
   FROM (((((((((((("MmkTransactionRate" t
     JOIN "Hedged" h ON ((h."mmkTransactionDepositId" = t.id)))
     LEFT JOIN "MmkTransaction" mtd ON ((h."mmkTransactionDepositId" = mtd.id)))
     LEFT JOIN "BestMmkRate" bmd ON ((mtd."bestMmkRateDepositId" = bmd.id)))
     LEFT JOIN "MmkRate" mrd ON ((bmd."mmkRateId" = mrd.id)))
     LEFT JOIN "UserTeamDetails" usd ON ((mrd."userTeamId" = usd.id)))
     LEFT JOIN "User" ud ON ((usd."userId" = ud.id)))
     JOIN "UserTeamDetails" us ON ((h."userTeamId" = us.id)))
     JOIN "User" u ON ((us."userId" = u.id)))
     JOIN "Session" se ON ((us."sessionId" = se.id)))
     JOIN "SessionMmkRate" smr ON ((smr.id = t."sessionMmkRateId")))
     JOIN "Currency" c ON ((smr."currencyId" = c.id)))
     JOIN "Tenor" tr ON ((smr."tenorId" = tr.id)))
UNION
 SELECT t.id,
    'HEDGED_LOAN'::text AS market,
    t.type AS action,
    usl.id AS "senderId",
    usl."teamId" AS "senderTeamId",
    usl."name" AS "senderTeamName",
    us.id AS "recipientId",
    us."teamId" AS "recipientTeamId",
    us."name" AS "recipientTeamName",
    ul.fullname AS "fullnameSender",
    u.fullname AS "fullnameRecipient",
    t."time",
    t.loan,
    t.deposit,
    t."dynamicRate",
    c.name AS currency,
    us."sessionId",
    se.direct AS amount,
    smr.rate AS price,
    c.id AS "currencyId",
    smr."tenorId",
    tr.tenor
   FROM (((((((((((("MmkTransactionRate" t
     JOIN "Hedged" h ON ((h."mmkTransactionLoanId" = t.id)))
     LEFT JOIN "MmkTransaction" mtl ON ((h."mmkTransactionLoanId" = mtl.id)))
     JOIN "BestMmkRate" bml ON ((mtl."bestMmkRateLoanId" = bml.id)))
     JOIN "MmkRate" mrl ON ((bml."mmkRateId" = mrl.id)))
     LEFT JOIN "UserTeamDetails" usl ON ((mrl."userTeamId" = usl.id)))
     LEFT JOIN "User" ul ON ((usl."userId" = ul.id)))
     JOIN "UserTeamDetails" us ON ((h."userTeamId" = us.id)))
     JOIN "User" u ON ((us."userId" = u.id)))
     JOIN "Session" se ON ((us."sessionId" = se.id)))
     JOIN "SessionMmkRate" smr ON ((smr.id = t."sessionMmkRateId")))
     JOIN "Currency" c ON ((smr."currencyId" = c.id)))
     JOIN "Tenor" tr ON ((smr."tenorId" = tr.id)))
UNION
SELECT t.id,
    'ADMIN_MMK'::text AS market,
    t.type AS action,
    r."userTeamId" AS "senderId",
    us."teamId" AS "senderTeamId",
    us."name" AS "senderTeamName",
    d."adminId" AS "recipientId",
    '-1'::integer AS "recipientTeamId",
    '-1'::text AS "recipientTeamName",
    u.fullname AS "fullnameSender",
    uu.fullname AS "fullnameRecipient",
    t."time",
    r.loan,
    r.deposit,
    t."dynamicRate",
    c.name AS currency,
    us."sessionId",
    se.direct AS amount,
    s.rate AS price,
    c.id AS "currencyId",
    s."tenorId",
    tr.tenor
   FROM (((((((((("MmkTransactionRate" t
     JOIN "AdminMmkTransaction" d ON ((t.id = d."transactionId")))
     JOIN "MmkRate" r ON ((d."userMmkRateId" = r.id)))
     JOIN "UserTeamDetails" us ON ((r."userTeamId" = us.id)))
     JOIN "User" u ON ((us."userId" = u.id)))
     JOIN "Admin" a ON ((d."adminId" = a.id)))
     JOIN "User" uu ON ((a."userId" = uu.id)))
     JOIN "SessionMmkRate" s ON ((t."sessionMmkRateId" = s.id)))
     JOIN "Session" se ON ((s."sessionId" = se.id)))
     JOIN "Currency" c ON ((s."currencyId" = c.id)))
     JOIN "Tenor" tr ON ((s."tenorId" = tr.id)));
    

CREATE OR REPLACE VIEW public."MmkCentralRate" AS  SELECT
        CASE
            WHEN (sr.state = 2) THEN sr.rate
            WHEN (bm.loan IS NULL) THEN sr.rate
            ELSE bm.loan
        END AS loan,
        CASE
            WHEN (sr.state = 2) THEN sr.rate
            WHEN (bm.deposit IS NULL) THEN sr.rate
            ELSE bm.deposit
        END AS deposit,
    sr."sessionId",
    sr."currencyId",
    sr."tenorId",
    sr.state
   FROM ((( SELECT DISTINCT
                CASE
                    WHEN bm_1.type THEN bmn.loan
                    ELSE bm_1.loan
                END AS loan,
                CASE
                    WHEN bm_1.type THEN bm_1.deposit
                    ELSE bmn.deposit
                END AS deposit,
            bm_1."sessionId",
            bm_1."currencyId",
            bm_1."tenorId"
           FROM ("MmkBestMarketRate" bm_1
             JOIN "MmkBestMarketRate" bmn ON (((bmn."sessionId" = bm_1."sessionId") AND (bmn."currencyId" = bm_1."currencyId") AND (bmn."tenorId" = bm_1."tenorId") AND (bmn.type <> bm_1.type))))) bm
     JOIN "Session" s ON ((s.id = bm."sessionId")))
     RIGHT JOIN ( SELECT sr_1.id,
            sr_1.rate,
            sr_1.state,
            sr_1."sessionId",
            sr_1."currencyId",
            sr_1."tenorId",
            sr_1.date
           FROM "SessionMmkRate" sr_1
          WHERE (sr_1.id IN ( SELECT max(sr_2.id) AS id
                   FROM "SessionMmkRate" sr_2
                  GROUP BY sr_2."sessionId", sr_2."currencyId", sr_2."tenorId"))) sr ON (((sr."sessionId" = bm."sessionId") AND (sr."currencyId" = bm."currencyId") AND (sr."tenorId" = bm."tenorId"))));


CREATE OR REPLACE VIEW public."MmkUserBlotter" AS  SELECT mb.id,
    us.id AS "usId",
    mb.market,
    mb."senderId",
    mb."recipientId",
        CASE
            WHEN mb.action THEN mb.deposit
            ELSE mb.loan
        END AS price,
        CASE
            WHEN (us.id = mb."senderId") THEN (NOT mb.action)
            ELSE mb.action
        END AS action,
    mb."dynamicRate",
    mb.amount,
    mb."sessionId",
    mb."currencyId",
    mb."tenorId"
   FROM ("UserTeamDetails" us
     JOIN "MmkBlotter" mb ON (((us.id = mb."recipientId") OR (us.id = mb."senderId"))));


CREATE OR REPLACE VIEW public."MmkFullUserDynamicView" AS  SELECT a."userTeamId" AS "usId",
    (s."startedPos" + (a.amount)::double precision) AS amount,
    a."avgLoan",
    a."avgDeposit",
    s.id AS "sessionId",
    us."teamId" AS "teamId",
    us."name",
    a."currencyId",
    a."tenorId"
   FROM (("MmkUserScore" a
     JOIN "UserTeamDetails" us ON ((us.id = a."userTeamId")))
     JOIN "Session" s ON ((us."sessionId" = s.id)));


CREATE OR REPLACE VIEW public."MmkDynamicRate" AS  SELECT fd."usId",
        CASE
            WHEN ((fd.amount > (0)::double precision) AND (fd."avgLoan" > (0)::double precision)) THEN (fd.amount * (sc.deposit - fd."avgLoan"))
            WHEN ((fd.amount < (0)::double precision) AND (fd."avgDeposit" > (0)::double precision)) THEN (fd.amount * (fd."avgDeposit" - sc.loan))
            ELSE (0)::double precision
        END AS "dynamicPnl",
    sc."sessionId",
    sc."currencyId",
    fd."teamId",
    fd."name",
    sc."tenorId",
    fd.amount
   FROM ("MmkFullUserDynamicView" fd
     JOIN "MmkCentralRate" sc ON (((fd."sessionId" = sc."sessionId") AND (fd."currencyId" = sc."currencyId") AND (fd."tenorId" = sc."tenorId"))));

  
CREATE OR REPLACE VIEW public."MmkPosition" AS  SELECT row_number() OVER () AS id,
    m."userTeamId",
    m."dynamicPnl",
    m."staticPnl",
    m."sessionId",
    m."currencyId",
    m."teamId",
    m."name",
    m."tenorId",
    m."position",
    m."avgLoan",
    m."avgDeposit",
    (m."staticPnl" * ((COALESCE(s.sell, (1)::double precision) + COALESCE(s.buy, (1)::double precision)) / (2)::double precision)) AS "realStaticPnl",
    (m."dynamicPnl" * ((COALESCE(s.sell, (1)::double precision) + COALESCE(s.buy, (1)::double precision)) / (2)::double precision)) AS "realDynamicPnl",
    (m."position" * ((COALESCE(s.sell, (1)::double precision) + COALESCE(s.buy, (1)::double precision)) / (2)::double precision)) AS "realPosition"
   FROM (( SELECT row_number() OVER () AS id,
            a."usId" AS "userTeamId",
            a."dynamicPnl",
            b."staticPnl",
            a."sessionId",
            a."currencyId",
            a."teamId",
            a."name",
            a."tenorId",
            a.amount AS "position",
            b."avgLoan",
            b."avgDeposit"
           FROM (( SELECT "MmkDynamicRate"."usId",
                    "MmkDynamicRate"."dynamicPnl",
                    "MmkDynamicRate"."currencyId",
                    "MmkDynamicRate"."teamId" AS "teamId",
                    "MmkDynamicRate"."name" AS "name",
                    "MmkDynamicRate"."tenorId",
                    "MmkDynamicRate".amount,
                    "MmkDynamicRate"."sessionId"
                   FROM "MmkDynamicRate") a
             JOIN ( SELECT "MmkUserScore"."userTeamId" AS "usId",
                    "MmkUserScore"."staticPnl",
                    "MmkUserScore"."currencyId",
                    "MmkUserScore"."tenorId",
                    "UserTeamDetails"."sessionId",
                    "MmkUserScore"."avgLoan",
                    "MmkUserScore"."avgDeposit"
                   FROM ("MmkUserScore"
                     JOIN "UserTeamDetails" ON (("MmkUserScore"."userTeamId" = "UserTeamDetails".id)))) b ON (((a."usId" = b."usId") AND (a."currencyId" = b."currencyId") AND (a."tenorId" = b."tenorId"))))) m
     JOIN "Session" se ON (m."sessionId" = se.id)
     LEFT JOIN "SpotCentralRate" s ON (((m."currencyId" = s."currencyId") AND (m."sessionId" = s."sessionId") AND (se."defaultCurrencyId" = s."baseCurrencyId"))))
     JOIN "LastUserTeamPrivilege" lup ON ((m."userTeamId"=lup."userTeamId") AND (lup."marketId"=3))
	   WHERE (lup."isPlayer"=TRUE);


CREATE OR REPLACE VIEW public."MmkPositionByTeam" AS 
SELECT 
    row_number() OVER () AS id,
    AVG(mp."dynamicPnl") AS "dynamicPnl",
    AVG(mp."staticPnl") AS "staticPnl",
    mp."sessionId",
    mp."teamId",
    mp."name",
    mp."currencyId",
    mp."tenorId",
    SUM(mp.position) AS "position",
    AVG(mp."avgLoan") AS "avgLoan",
    AVG(mp."avgDeposit") AS "avgDeposit",
    AVG(mp."realStaticPnl") AS "realStaticPnl",
    AVG(mp."realDynamicPnl") AS "realDynamicPnl",
    AVG(mp."realPosition") As "realPosition"
FROM 
    "MmkPosition" mp
GROUP BY 
    mp."sessionId",
    mp."teamId",
    mp."tenorId",
    mp."name",
    mp."currencyId";

-- rank by userTeam id
CREATE OR REPLACE VIEW public."MmkRank" AS  SELECT row_number() OVER (PARTITION BY a."sessionId" ORDER BY (b."staticPnl" + a."dynamicPnl") DESC) AS rank,
    a."usId" AS "userTeamId",
    a."dynamicPnl",
    b."staticPnl",
    a."sessionId",
    (b."staticPnl" + a."dynamicPnl") AS "position"
   FROM (( SELECT "MmkDynamicRate"."usId",
            sum("MmkDynamicRate"."dynamicPnl") AS "dynamicPnl",
            "MmkDynamicRate"."sessionId"
           FROM "MmkDynamicRate"
          GROUP BY "MmkDynamicRate"."usId", "MmkDynamicRate"."sessionId") a
     JOIN ( SELECT "MmkUserScore"."userTeamId" AS "usId",
            sum("MmkUserScore"."staticPnl") AS "staticPnl",
            "UserTeamDetails"."sessionId"
           FROM ("MmkUserScore"
             JOIN "UserTeamDetails" ON (("MmkUserScore"."userTeamId" = "UserTeamDetails".id)))
          GROUP BY "MmkUserScore"."userTeamId", "UserTeamDetails"."sessionId") b ON ((a."usId" = b."usId")));
  
-- rank by team id  
CREATE OR REPLACE VIEW public."MmkTeamRank" AS  SELECT row_number() OVER (PARTITION BY a."sessionId" ORDER BY (b."staticPnl" + a."dynamicPnl") DESC) AS rank,
    a."teamId" AS "teamId",
    a."dynamicPnl",
    b."staticPnl",
    a."sessionId",
    (b."staticPnl" + a."dynamicPnl") AS "position"
   FROM (( SELECT "MmkDynamicRate"."teamId",
            sum("MmkDynamicRate"."dynamicPnl") AS "dynamicPnl",
            "MmkDynamicRate"."sessionId"
           FROM "MmkDynamicRate"
          GROUP BY "MmkDynamicRate"."teamId", "MmkDynamicRate"."sessionId") a
     JOIN ( SELECT "UserTeamDetails"."teamId" AS "teamId",
            sum("MmkUserScore"."staticPnl") AS "staticPnl",
            "UserTeamDetails"."sessionId"
           FROM ("MmkUserScore"
             JOIN "UserTeamDetails" ON (("MmkUserScore"."userTeamId" = "UserTeamDetails".id)))
          GROUP BY "UserTeamDetails"."teamId", "UserTeamDetails"."sessionId") b ON ((a."teamId" = b."teamId")));


CREATE OR REPLACE VIEW public."MmkRealBestMarket" AS  SELECT m.id,
    m.deposit,
    m.loan,
    m."currencyId",
    m."userTeamId",
    m."userId",
    m.email,
    m.baned,
    m.created,
    m."lastLogin",
    m."currencyName",
    m.fullname,
    m."sessionId",
    m."tenorId",
    false AS type
   FROM "MmkMarketRate" m
  WHERE (m.id IN ( SELECT max(m_1.id) AS id
           FROM (("MmkMarketRate" m_1
             JOIN "SocketToken" s ON ((s."userId" = m_1."userTeamId")))
             JOIN ( SELECT min(m_2.deposit) AS deposit,
                    m_2."sessionId",
                    m_2."currencyId",
                    m_2."tenorId"
                   FROM ("MmkMarketRate" m_2
                     JOIN "SocketToken" s_1 ON ((s_1."userId" = m_2."userTeamId")))
                  GROUP BY m_2."sessionId", m_2."currencyId", m_2."tenorId") b ON (((m_1.deposit = b.deposit) AND (m_1."sessionId" = b."sessionId") AND (m_1."currencyId" = b."currencyId") AND (m_1."tenorId" = b."tenorId"))))
          GROUP BY m_1."sessionId", m_1."currencyId", m_1."tenorId"))
UNION
 SELECT m.id,
    m.deposit,
    m.loan,
    m."currencyId",
    m."userTeamId",
    m."userId",
    m.email,
    m.baned,
    m.created,
    m."lastLogin",
    m."currencyName",
    m.fullname,
    m."sessionId",
    m."tenorId",
    true AS type
   FROM "MmkMarketRate" m
  WHERE (m.id IN ( SELECT max(m_1.id) AS id
           FROM (("MmkMarketRate" m_1
             JOIN "SocketToken" s ON ((s."userId" = m_1."userTeamId")))
             JOIN ( SELECT max(m_2.loan) AS loan,
                    m_2."sessionId",
                    m_2."currencyId",
                    m_2."tenorId"
                   FROM ("MmkMarketRate" m_2
                     JOIN "SocketToken" s_1 ON ((s_1."userId" = m_2."userTeamId")))
                  GROUP BY m_2."sessionId", m_2."currencyId", m_2."tenorId") b ON (((m_1.loan = b.loan) AND (m_1."sessionId" = b."sessionId") AND (m_1."currencyId" = b."currencyId") AND (m_1."tenorId" = b."tenorId"))))
          GROUP BY m_1."sessionId", m_1."currencyId", m_1."tenorId"));

-- begin change

CREATE OR REPLACE VIEW public."MmkTeamRealBestMarket" AS  SELECT m.id,
    m.deposit,
    m.loan,
    m."currencyId",
    m."userTeamId",
    m."currencyName",
    m."sessionId",
    m."tenorId",
    false AS type
   FROM "MmkTeamMarketRate" m
  WHERE (m.id IN ( SELECT max(m_1.id) AS id
           FROM (("MmkTeamMarketRate" m_1
             JOIN "SocketToken" s ON ((s."userId" = m_1."userTeamId")))
             JOIN ( SELECT min(m_2.deposit) AS deposit,
                    m_2."sessionId",
                    m_2."currencyId",
                    m_2."tenorId"
                   FROM ("MmkTeamMarketRate" m_2
                     JOIN "SocketToken" s_1 ON ((s_1."userId" = m_2."userTeamId")))
                  GROUP BY m_2."sessionId", m_2."currencyId", m_2."tenorId") b ON (((m_1.deposit = b.deposit) AND (m_1."sessionId" = b."sessionId") AND (m_1."currencyId" = b."currencyId") AND (m_1."tenorId" = b."tenorId"))))
          GROUP BY m_1."sessionId", m_1."currencyId", m_1."tenorId"))
UNION
 SELECT m.id,
    m.deposit,
    m.loan,
    m."currencyId",
    m."userTeamId",
    m."currencyName",
    m."sessionId",
    m."tenorId",
    true AS type
   FROM "MmkTeamMarketRate" m
  WHERE (m.id IN ( SELECT max(m_1.id) AS id
           FROM (("MmkTeamMarketRate" m_1
             JOIN "SocketToken" s ON ((s."userId" = m_1."userTeamId")))
             JOIN ( SELECT max(m_2.loan) AS loan,
                    m_2."sessionId",
                    m_2."currencyId",
                    m_2."tenorId"
                   FROM ("MmkTeamMarketRate" m_2
                     JOIN "SocketToken" s_1 ON ((s_1."userId" = m_2."userTeamId")))
                  GROUP BY m_2."sessionId", m_2."currencyId", m_2."tenorId") b ON (((m_1.loan = b.loan) AND (m_1."sessionId" = b."sessionId") AND (m_1."currencyId" = b."currencyId") AND (m_1."tenorId" = b."tenorId"))))
          GROUP BY m_1."sessionId", m_1."currencyId", m_1."tenorId"));
-- end change

CREATE OR REPLACE VIEW public."MmkActiveMarketRate" AS  SELECT m.id,
    m.loan,
    m.deposit,
    m."currencyId",
    m."userTeamId",
    m."userId",
    m.email,
    m.baned,
    m.created,
    m."lastLogin",
    m."currencyName",
    m.fullname,
    m."sessionId",
    m."tenorId"
   FROM ("MmkMarketRate" m
     JOIN "SocketToken" s ON ((m."userTeamId" = s."userId")));

-- begin change
CREATE OR REPLACE VIEW public."MmkTeamActiveMarketRate" AS  SELECT m.id,
    m.loan,
    m.deposit,
    m."currencyId",
    m."userTeamId",
    m."currencyName",
    m."sessionId",
    m."tenorId"
   FROM ("MmkTeamMarketRate" m
     JOIN "SocketToken" s ON ((m."userTeamId" = s."userId")));
-- end change


CREATE OR REPLACE VIEW public."MmkSessionCurrency" AS  SELECT row_number() OVER () AS id,
    "sessionId",
    "currencyId"
   FROM ( SELECT DISTINCT "SessionMmkRate"."sessionId",
            "SessionMmkRate"."currencyId"
           FROM "SessionMmkRate");