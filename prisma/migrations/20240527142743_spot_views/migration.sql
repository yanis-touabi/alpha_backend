-- SQLBook: Code
-- This is an empty migration.

CREATE OR REPLACE VIEW public."SessionCurrencyView" AS
    SELECT
		sc."id",
        sc."sessionId",
		sc."baseCurrencyId",
		bc."name" AS "baseCurrencyName",
		sc."currencyId",
		c.name AS "currencyName"
    FROM "SessionCurrency" sc
    JOIN "Currency" c ON sc."currencyId" = c.id
    JOIN "Currency" bc ON sc."baseCurrencyId" = bc.id;

CREATE OR REPLACE VIEW public."DefaultSessionCurrencyView" AS
    SELECT
		sc."id",
        sc."sessionId",
		sc."baseCurrencyId",
		bc."name" AS "baseCurrencyName",
		sc."currencyId",
		c.name AS "currencyName"
    FROM "SessionCurrency" sc
    JOIN "Session" s ON s."defaultCurrencyId" = sc."baseCurrencyId"
    JOIN "Currency" c ON sc."currencyId" = c.id
    JOIN "Currency" bc ON sc."baseCurrencyId" = bc.id;
        

CREATE OR REPLACE VIEW public."SpotFirstQuotation" AS  SELECT m.id,
    m.buy,
    m.sell,
    m."sessionCurrencyId",
    c."currencyId",
    c."baseCurrencyId",
    m."userSessionId",
    us."userId",
    u.email,
    u.baned,
    u.created,
    u."lastLogin",
    c."currencyName",
    c."baseCurrencyName",
    u.fullname,
    us."sessionId"
   FROM ((("SpotRate" m
     JOIN "UserSession" us ON ((m."userSessionId" = us.id)))
     JOIN "User" u ON ((us."userId" = u.id)))
     JOIN "SessionCurrencyView" c ON ((m."sessionCurrencyId" = c.id)))
  WHERE (m.id IN ( SELECT min(m_1.id) AS min
           FROM "SpotRate" m_1
          GROUP BY m_1."userSessionId", m_1."sessionCurrencyId"));


CREATE OR REPLACE VIEW public."SpotLastQuotation" AS  SELECT m.id,
    m.buy,
    m.sell,
    m."sessionCurrencyId",
    c."currencyId",
    c."baseCurrencyId",
    m."userSessionId",
    us."userId",
    u.email,
    u.baned,
    u.created,
    u."lastLogin",
    c."currencyName",
    c."baseCurrencyName",
    u.fullname,
    us."sessionId"
   FROM ((("SpotRate" m
     JOIN "UserSession" us ON ((m."userSessionId" = us.id)))
     JOIN "User" u ON ((us."userId" = u.id)))
     JOIN "SessionCurrencyView" c ON ((m."sessionCurrencyId" = c.id)))
  WHERE (m.id IN ( SELECT max(m_1.id) AS max
           FROM "SpotRate" m_1
          GROUP BY m_1."userSessionId", m_1."sessionCurrencyId"));


CREATE OR REPLACE VIEW public."SpotMarketRate" AS  SELECT m.id,
    m.buy,
    m.sell,
    m."sessionCurrencyId",
    m."currencyId",
    m."baseCurrencyId",
    m."userSessionId",
    m."userId",
    m.email,
    m.baned,
    m.created,
    m."lastLogin",
    m."currencyName",
    m."baseCurrencyName",
    m.fullname,
    m."sessionId"
   FROM (( SELECT m_1.id,
            m_1.buy,
            m_1.sell,
            m_1."sessionCurrencyId",
            c."currencyId",
            c."baseCurrencyId",
            m_1."userSessionId",
            us."userId",
            u.email,
            u.baned,
            u.created,
            u."lastLogin",
            c."currencyName",
            c."baseCurrencyName",
            u.fullname,
            us."sessionId"
           FROM ((("SpotRate" m_1
             JOIN "UserSession" us ON ((m_1."userSessionId" = us.id)))
             JOIN "User" u ON ((us."userId" = u.id)))
             JOIN "SessionCurrencyView" c ON ((m_1."sessionCurrencyId" = c.id)))
          WHERE (m_1.id IN ( SELECT max(m_1_1.id) AS max
                   FROM "SpotRate" m_1_1
                  GROUP BY m_1_1."userSessionId", m_1_1."sessionCurrencyId"))) m
     JOIN "SocketToken" st ON ((m."userSessionId" = st."userId")));
    
CREATE OR REPLACE VIEW public."SpotBestRateHistory" AS  SELECT (bf.id)::bigint AS id,
    fr.id AS "rateId",
    fr.sell,
    fr.buy,
    fr."sessionCurrencyId",
    fr."currencyId",
    fr."baseCurrencyId",
    fr."currencyName",
    fr."baseCurrencyName",
    fr."userSessionId",
    bf.type,
    fr."sessionId"
   FROM ("SpotMarketRate" fr
     RIGHT JOIN "BestSpotRate" bf ON ((fr.id = bf."spotRateId")));;



CREATE OR REPLACE VIEW public."SpotBestMarketRate" AS  SELECT bfr."rateId" AS id,
    (bfr.id)::integer AS "bestSpotId",
    bfr.sell,
    bfr.buy,
    bfr.type,
    bfr."userSessionId",
    us."userId",
    u.email,
    u.baned,
    u.created,
    u."lastLogin",
    bfr."sessionCurrencyId",
    bfr."currencyId",
    bfr."baseCurrencyId",
    us."sessionId",
    bfr."currencyName",
    bfr."baseCurrencyName",
    u.fullname
   FROM ((("SpotBestRateHistory" bfr
     JOIN "UserSession" us ON ((bfr."userSessionId" = us.id)))
     JOIN "User" u ON ((us."userId" = u.id))))
  WHERE (bfr.id IN ( SELECT max("SpotBestRateHistory".id) AS max
           FROM ("SpotBestRateHistory"
             JOIN "SocketToken" st ON (("SpotBestRateHistory"."userSessionId" = st."userId")))
          GROUP BY "SpotBestRateHistory".type, "SpotBestRateHistory"."sessionId", "SpotBestRateHistory"."currencyId"));


CREATE OR REPLACE VIEW public."SpotTransactionRate" AS  SELECT t.id,
        CASE
            WHEN (t."bestSpotRateAskId" IS NULL) THEN s.rate
            ELSE ((ra.buy + rb.sell) / (2)::double precision)
        END AS "dynamicRate",
        CASE
            WHEN (t."bestSpotRateAskId" IS NULL) THEN s.rate
            ELSE ra.buy
        END AS ask,
        CASE
            WHEN (t."bestSpotRateBidId" IS NULL) THEN s.rate
            ELSE rb.sell
        END AS bid,
    t.type,
    t."time",
    t."sessionRateId",
    t."bestSpotRateAskId",
    t."bestSpotRateBidId"
   FROM ((((("SpotTransaction" t
     LEFT JOIN "BestSpotRate" ba ON ((t."bestSpotRateAskId" = ba.id)))
     LEFT JOIN "BestSpotRate" bb ON ((t."bestSpotRateBidId" = bb.id)))
     LEFT JOIN "SpotRate" ra ON ((ba."spotRateId" = ra.id)))
     LEFT JOIN "SpotRate" rb ON ((bb."spotRateId" = rb.id)))
     JOIN "SessionRate" s ON ((t."sessionRateId" = s.id)));


CREATE OR REPLACE VIEW public."SpotBestDealers" AS  SELECT a.id,
    a.amount,
    a.finished,
    a."transactionId",
    COALESCE(a.price, (0)::double precision) AS price,
    a."dynamicRate",
    COALESCE(a."dealerId", 0) AS "dealerId",
    a."time",
    a."sessionRateId",
    a.type,
    a."sessionId",
    a."sessionCurrencyId",
    a."currencyId",
    a."currencyName",
    a."baseCurrencyId",
    a."baseCurrencyName"
   FROM ( SELECT c.id,
            c.amount,
            c.finished,
            c."transactionId",
            cd.price,
            t."dynamicRate",
            cd."dealerId",
            t."time",
            t."sessionRateId",
            t.type,
            s."sessionId",
            s."sessionCurrencyId",
            sc."currencyId",
            sc."currencyName",
            sc."baseCurrencyId",
            sc."baseCurrencyName",
            cd.id AS "dealId"
           FROM ((("SpotCorporate" c
             LEFT JOIN ( SELECT "SpotCorporateDeal".id,
                    "SpotCorporateDeal".price,
                    "SpotCorporateDeal"."dealerId",
                    "SpotCorporateDeal"."corporateId"
                   FROM "SpotCorporateDeal"
                  WHERE ("SpotCorporateDeal".id IN ( SELECT min(a_1.id) AS id
                           FROM ("SpotCorporateDeal" a_1
                             JOIN ( SELECT min("SpotCorporateDeal_1".price) AS prices,
                                    "SpotCorporateDeal_1"."corporateId"
                                   FROM "SpotCorporateDeal" "SpotCorporateDeal_1"
                                  GROUP BY "SpotCorporateDeal_1"."corporateId") b_1 ON ((a_1.price = b_1.prices)))
                          GROUP BY a_1."corporateId"))) cd ON ((c.id = cd."corporateId")))
             JOIN "SpotTransactionRate" t ON ((t.id = c."transactionId")))
             JOIN "SessionRate" s ON ((t."sessionRateId" = s.id))
             JOIN "SessionCurrencyView" sc ON ((s."sessionCurrencyId"=sc.id)))
          WHERE (t.type = true)) a
UNION
 SELECT a.id,
    a.amount,
    a.finished,
    a."transactionId",
    COALESCE(a.price, (0)::double precision) AS price,
    a."dynamicRate",
    COALESCE(a."dealerId", 0) AS "dealerId",
    a."time",
    a."sessionRateId",
    a.type,
    a."sessionId",
    a."sessionCurrencyId",
    a."currencyId",
    a."currencyName",
    a."baseCurrencyId",
    a."baseCurrencyName"
   FROM ( SELECT c.id,
            c.amount,
            c.finished,
            c."transactionId",
            cd.price,
            t."dynamicRate",
            cd."dealerId",
            t."time",
            t."sessionRateId",
            t.type,
            s."sessionId",
            s."sessionCurrencyId",
            sc."currencyId",
            sc."currencyName",
            sc."baseCurrencyId",
            sc."baseCurrencyName",
            cd.id AS "dealId"
           FROM ((("SpotCorporate" c
             LEFT JOIN ( SELECT "SpotCorporateDeal".id,
                    "SpotCorporateDeal".price,
                    "SpotCorporateDeal"."dealerId",
                    "SpotCorporateDeal"."corporateId"
                   FROM "SpotCorporateDeal"
                  WHERE ("SpotCorporateDeal".id IN ( SELECT max(a_1.id) AS id
                           FROM ("SpotCorporateDeal" a_1
                             JOIN ( SELECT min("SpotCorporateDeal_1".price) AS prices,
                                    "SpotCorporateDeal_1"."corporateId"
                                   FROM "SpotCorporateDeal" "SpotCorporateDeal_1"
                                  GROUP BY "SpotCorporateDeal_1"."corporateId") b_1 ON ((a_1.price = b_1.prices)))
                          GROUP BY a_1."corporateId"))) cd ON ((c.id = cd."corporateId")))
             JOIN "SpotTransactionRate" t ON ((t.id = c."transactionId")))
             JOIN "SessionRate" s ON ((t."sessionRateId" = s.id))
             JOIN "SessionCurrencyView" sc ON ((s."sessionCurrencyId"=sc.id)))
          WHERE (t.type = false)) a;


CREATE OR REPLACE VIEW public."SpotBlotter" AS  SELECT t.id,
    'DIRECT'::text AS market,
    t.type AS action,
    r."userSessionId" AS "senderId",
    d."recipientId",
    u.fullname AS "fullnameSender",
    uu.fullname AS "fullnameRecipient",
    t."time",
    r.buy,
    r.sell,
    t."dynamicRate",
    sc."id" as "sessionCurrencyId",
    sc."currencyName" AS "currency",
    sc."baseCurrencyName" AS "baseCurrency",
    us."sessionId",
    se.direct AS amount,
    s.rate AS price,
    sc."currencyId",
    sc."baseCurrencyId"
   FROM ("SpotTransactionRate" t
     JOIN "DirectSpot" d ON (t.id = d."transactionId")
     JOIN "SpotRate" r ON (d."rateId" = r.id)
     JOIN "UserSession" us ON (r."userSessionId" = us.id)
     JOIN "User" u ON (us."userId" = u.id)
     JOIN "UserSession" uss ON (d."recipientId" = uss.id)
     JOIN "User" uu ON (uss."userId" = uu.id)
     JOIN "SessionRate" s ON (t."sessionRateId" = s.id)
     JOIN "Session" se ON (s."sessionId" = se.id)
     JOIN "SessionCurrencyView" sc ON (s."sessionCurrencyId" = sc.id))
    WHERE sc."baseCurrencyId" = se."defaultCurrencyId"
UNION
 SELECT t.id,
    'NIGOCIATE'::text AS market,
    t.type AS action,
    d."senderId",
    d."recipientId",
    u.fullname AS "fullnameSender",
    uu.fullname AS "fullnameRecipient",
    t."time",
    d.buy,
    d.sell,
    t."dynamicRate",
    sc."id" as "sessionCurrencyId",
    sc."currencyName" AS "currency",
    sc."baseCurrencyName" AS "baseCurrency",
    us."sessionId",
    d.amount,
    s.rate AS price,
    sc."currencyId",
    sc."baseCurrencyId"
   FROM (((((((("SpotTransactionRate" t
     JOIN "NegotiateSpot" d ON ((t.id = d."transactionId")))
     JOIN "UserSession" us ON ((d."senderId" = us.id)))
     JOIN "User" u ON ((us."userId" = u.id)))
     JOIN "UserSession" uss ON ((d."recipientId" = uss.id)))
     JOIN "User" uu ON ((uss."userId" = uu.id)))
     JOIN "SessionRate" s ON ((t."sessionRateId" = s.id)))
     JOIN "Session" se ON ((s."sessionId" = se.id)))
     JOIN "SessionCurrencyView" sc ON ((s."sessionCurrencyId" = sc.id)))
  WHERE (t.type IS NOT NULL AND sc."baseCurrencyId" = se."defaultCurrencyId")
UNION
 SELECT d."transactionId" AS id,
    'CORPORATE'::text AS market,
    d.type AS action,
    '-1'::integer AS "senderId",
    d."dealerId" AS "recipientId",
    'Corporate'::text AS "fullnameSender",
    u.fullname AS "fullnameRecipient",
    d."time",
    d.price AS buy,
    d.price AS sell,
    d."dynamicRate",
    sc."id" as "sessionCurrencyId",
    sc."currencyName" AS "currency",
    sc."baseCurrencyName" AS "baseCurrency",
    us."sessionId",
    d.amount,
    s.rate AS price,
    sc."currencyId",
    sc."baseCurrencyId"
   FROM ((((("SpotBestDealers" d
     JOIN "UserSession" us ON ((d."dealerId" = us.id)))
     JOIN "User" u ON ((us."userId" = u.id)))
     JOIN "SessionRate" s ON ((d."sessionRateId" = s.id)))
     JOIN "Session" se ON ((s."sessionId" = se.id)))
     JOIN "SessionCurrencyView" sc ON ((s."sessionCurrencyId" = sc.id)))
   WHERE (sc."baseCurrencyId" = se."defaultCurrencyId") 
UNION
 SELECT t.id,
    'HEDGED'::text AS market,
    t.type AS action,
        CASE
            WHEN (t.type IS TRUE) THEN uss.id
            ELSE usb.id
        END AS "senderId",
    h."userSessionId" AS "recipientId",
    'Corporate'::text AS "fullnameSender",
    u.fullname AS "fullnameRecipient",
    t."time",
    t.ask AS buy,
    t.bid AS sell,
    t."dynamicRate",
    sc."id" as "sessionCurrencyId",
    sc."currencyName" AS "currency",
    sc."baseCurrencyName" AS "baseCurrency",
    us."sessionId",
    se.direct AS amount,
    sr.rate AS price,
    sc."currencyId",
    sc."baseCurrencyId"
   FROM (((((((((((("SpotTransactionRate" t
     JOIN "Hedged" h ON ((h."spotTransactionId" = t.id)))
     LEFT JOIN "BestSpotRate" bsb ON ((t."bestSpotRateBidId" = bsb.id)))
     LEFT JOIN "SpotRate" srb ON ((bsb."spotRateId" = srb.id)))
     LEFT JOIN "UserSession" usb ON ((srb."userSessionId" = usb.id)))
     LEFT JOIN "BestSpotRate" bss ON ((t."bestSpotRateAskId" = bss.id)))
     LEFT JOIN "SpotRate" srs ON ((bss."spotRateId" = srs.id)))
     LEFT JOIN "UserSession" uss ON ((srs."userSessionId" = uss.id)))
     JOIN "UserSession" us ON ((h."userSessionId" = us.id)))
     JOIN "User" u ON ((us."userId" = u.id)))
     JOIN "Session" se ON ((us."sessionId" = se.id)))
     JOIN "SessionRate" sr ON ((sr.id = t."sessionRateId")))
     JOIN "SessionCurrencyView" sc ON ((sr."sessionCurrencyId" = sc.id)))
   WHERE (sc."baseCurrencyId" = se."defaultCurrencyId") 
-- BEGIN CHANGE --
UNION
 SELECT t.id,
    'DIRECT'::text AS market,
    t.type AS action,
    r."userSessionId" AS "senderId",
    d."recipientId",
    u.fullname AS "fullnameSender",
    uu.fullname AS "fullnameRecipient",
    t."time",
    sr.rate AS "buy",
    sr.rate AS "sell",
    t."dynamicRate",
    sc."id" as "sessionCurrencyId",
    sc."currencyName" AS "currency",
    sc."baseCurrencyName" AS "baseCurrency",
    us."sessionId",
    se.direct AS amount,
    s.rate AS price,
    sc."currencyId",
    sc."baseCurrencyId"
   FROM ("SpotTransactionRate" t
     JOIN "DirectSpot" d ON (t.id = d."transactionId")
     JOIN "SpotRate" r ON (d."rateId" = r.id))
     JOIN "UserSession" us ON (r."userSessionId" = us.id)
     JOIN "User" u ON (us."userId" = u.id)
     JOIN "UserSession" uss ON (d."recipientId" = uss.id)
     JOIN "User" uu ON (uss."userId" = uu.id)
     JOIN "SessionRate" s ON (t."sessionRateId" = s.id)
     JOIN "Session" se ON (s."sessionId" = se.id)
     JOIN "SessionCurrencyView" scv ON (s."sessionCurrencyId" = scv.id)
     JOIN "SessionCurrencyView" sc ON (se."defaultCurrencyId" = sc."baseCurrencyId" AND se.id = sc."sessionId" AND scv."currencyId" = sc."currencyId" )
     JOIN "SessionRate" sr ON (se.id = sr."sessionId" AND sc.id = sr."sessionCurrencyId")
UNION
 SELECT t.id,
    'DIRECT'::text AS market,
    t.type AS action,
    d."recipientId" AS "SenderId",
    r."userSessionId" AS "recipientId",
    u.fullname AS "fullnameRecipient",
    uu.fullname AS "fullnameSender",
    t."time",
    sr.rate AS "buy",
    sr.rate AS "sell",
    t."dynamicRate",
    sc."id" as "sessionCurrencyId",
    sc."currencyName" AS "currency",
    sc."baseCurrencyName" AS "baseCurrency",
    us."sessionId",
    se.direct AS amount,
    s.rate AS price,
    sc."currencyId",
    sc."baseCurrencyId"
   FROM ("SpotTransactionRate" t
     JOIN "DirectSpot" d ON (t.id = d."transactionId")
     JOIN "SpotRate" r ON (d."rateId" = r.id))
     JOIN "UserSession" us ON (r."userSessionId" = us.id)
     JOIN "User" u ON (us."userId" = u.id)
     JOIN "UserSession" uss ON (d."recipientId" = uss.id)
     JOIN "User" uu ON (uss."userId" = uu.id)
     JOIN "SessionRate" s ON (t."sessionRateId" = s.id)
     JOIN "Session" se ON (s."sessionId" = se.id)
     JOIN "SessionCurrencyView" scv ON (s."sessionCurrencyId" = scv.id)
     JOIN "SessionCurrencyView" sc ON (se."defaultCurrencyId" = sc."currencyId" AND se.id = sc."sessionId" AND scv."baseCurrencyId" = sc."baseCurrencyId" )
     JOIN "SessionRate" sr ON (se.id = sr."sessionId" AND sc.id = sr."sessionCurrencyId");
     -- END CHANGE --

CREATE OR REPLACE VIEW public."SpotLastSessionRate" AS  SELECT 
	s.id,
    s.rate,
    s.state,
    s."sessionId",
    sc."id" AS "sessionCurrencyId",
    sc."currencyName",
    sc."baseCurrencyName",
    sc."currencyId",
    sc."baseCurrencyId",
    date
   FROM "SessionRate" s
   JOIN "SessionCurrencyView" sc ON (s."sessionCurrencyId" = sc.id)
  WHERE (s.id IN ( SELECT max(s_1.id) AS max
           FROM "SessionRate" s_1
          GROUP BY s_1."sessionId", s_1."sessionCurrencyId"));
    

CREATE OR REPLACE VIEW public."SpotRealBestMarket" AS  
    SELECT 
        m.id,
        m.buy,
        m.sell,
        m."sessionCurrencyId",
        m."currencyId",
        m."baseCurrencyId",
        m."userSessionId",
        m."currencyName",
        m."baseCurrencyName",
        m."userId",
        m.email,
        m.baned,
        m.created,
        m."lastLogin",
        m.fullname,
        m."sessionId",
        false AS type
    FROM "SpotMarketRate" m
    WHERE m.id IN (
        SELECT max(m_1.id) AS id
        FROM "SpotMarketRate" m_1
        JOIN "SocketToken" s ON s."userId" = m_1."userSessionId"
        JOIN (
            SELECT min(m_2.buy) AS buy,
                   m_2."sessionId",
                   m_2."currencyId"
            FROM "SpotMarketRate" m_2
            JOIN "SocketToken" s_1 ON s_1."userId" = m_2."userSessionId"
            GROUP BY m_2."sessionId", m_2."currencyId"
        ) b ON m_1.buy = b.buy AND m_1."sessionId" = b."sessionId" AND m_1."currencyId" = b."currencyId"
        GROUP BY m_1."sessionId", m_1."currencyId"
    )
    UNION
    SELECT 
        m.id,
        m.buy,
        m.sell,
        m."sessionCurrencyId",
        m."currencyId",
        m."baseCurrencyId",
        m."userSessionId",
        m."currencyName",
        m."baseCurrencyName",
        m."userId",
        m.email,
        m.baned,
        m.created,
        m."lastLogin",
        m.fullname,
        m."sessionId",
        true AS type
    FROM "SpotMarketRate" m
    WHERE m.id IN (
        SELECT max(m_1.id) AS id
        FROM "SpotMarketRate" m_1
        JOIN "SocketToken" s ON s."userId" = m_1."userSessionId"
        JOIN (
            SELECT max(m_2.sell) AS sell,
                   m_2."sessionId",
                   m_2."currencyId"
            FROM "SpotMarketRate" m_2
            JOIN "SocketToken" s_1 ON s_1."userId" = m_2."userSessionId"
            GROUP BY m_2."sessionId", m_2."currencyId"
        ) b ON m_1.sell = b.sell AND m_1."sessionId" = b."sessionId" AND m_1."currencyId" = b."currencyId"
        GROUP BY m_1."sessionId", m_1."currencyId"
    );


CREATE OR REPLACE VIEW public."SpotUserBlotter" AS  SELECT fx.id,
    us.id AS "usId",
    fx.market,
    fx."senderId",
    fx."recipientId",
        CASE
            WHEN fx.action THEN fx.sell
            ELSE fx.buy
        END AS price,
        CASE
            WHEN (us.id = fx."senderId") THEN (NOT fx.action)
            ELSE fx.action
        END AS action,
    fx."dynamicRate",
    fx.amount,
    fx."sessionId",
    fx."sessionCurrencyId",
    fx."currencyId",
    fx."baseCurrencyId",
    fx."currency",
    fx."baseCurrency"
   FROM ("UserSession" us
     JOIN "SpotBlotter" fx ON (((us.id = fx."recipientId") OR (us.id = fx."senderId"))));

-- Begin change -> Create SpotUserScoreView
CREATE OR REPLACE VIEW public."SpotUserScoreView" AS  SELECT
    a."avgBuy",
    a."avgSell",
    a."staticPnl",
    a."buyCount",
    a."sellCount",
    a."amount",
    sc."currencyId",
    a."userSessionId"
   FROM ("SpotUserScore" a
     JOIN "SessionCurrency" sc ON (a."sessionCurrencyId" = sc."id")
     JOIN "Session" s ON (sc."sessionId" = s.id))
   WHERE (sc."baseCurrencyId" = s."defaultCurrencyId");

-- 
CREATE OR REPLACE VIEW public."SpotFullUserDynamicView" AS  SELECT a."userSessionId" AS "usId",
    (s."startedPos" + (a.amount)::double precision) AS amount,
    a."avgBuy",
    a."avgSell",
    s.id AS "sessionId",
    sc.id AS "sessionCurrencyId",
    a."userSessionId" AS "userSessionId",
    sc."currencyId",
    sc."baseCurrencyId",
    sc."currencyName",
    sc."baseCurrencyName"
   FROM (("SpotUserScoreView" a
     JOIN "UserSession" us ON ((us.id = a."userSessionId")))
     JOIN "Session" s ON ((us."sessionId" = s.id))
     JOIN "SessionCurrencyView" sc ON ((sc."currencyId" = a."currencyId") AND (sc."sessionId"=s.id)))
   WHERE (sc."baseCurrencyId" = s."defaultCurrencyId");


CREATE OR REPLACE VIEW public."SpotActiveMarketRate" AS  SELECT m.id,
    m.buy,
    m.sell,
    m."sessionCurrencyId",
    m."currencyId",
    m."baseCurrencyId",
    m."userSessionId",
    m."currencyName",
    m."baseCurrencyName",
    m."userId",
    m.email,
    m.baned,
    m.created,
    m."lastLogin",
    m.fullname,
    m."sessionId"
   FROM ("SpotMarketRate" m
     JOIN "SocketToken" s ON ((m."userSessionId" = s."userId")));


CREATE OR REPLACE VIEW public."SpotCentralRate"
 AS
 SELECT
        CASE
            WHEN sr.state = 2 THEN sr.rate
            WHEN bm.buy IS NULL THEN sr.rate
            ELSE bm.buy
        END AS buy,
        CASE
            WHEN sr.state = 2 THEN sr.rate
            WHEN bm.sell IS NULL THEN sr.rate
            ELSE bm.sell
        END AS sell,
    sr."sessionId",
	sr."sessionCurrencyId",
    sr."currencyId",
    sr.state
   FROM ( SELECT DISTINCT
                CASE
                    WHEN bm_1.type THEN bmn.buy
                    ELSE bm_1.buy
                END AS buy,
                CASE
                    WHEN bm_1.type THEN bm_1.sell
                    ELSE bmn.sell
                END AS sell,
            bm_1."sessionId",
		 	bm_1."sessionCurrencyId",
            bm_1."currencyId",
		 	bm_1."baseCurrencyId"
           FROM "SpotBestMarketRate" bm_1
             JOIN "SpotBestMarketRate" bmn ON bmn."sessionId" = bm_1."sessionId" AND bmn."sessionCurrencyId" = bm_1."sessionCurrencyId" AND bmn.type <> bm_1.type) bm
     JOIN "Session" s ON s.id = bm."sessionId"
     RIGHT JOIN ( SELECT sr_1.id,
            sr_1.rate,
            sr_1.state,
            sr_1."sessionId",
			sc."id" AS "sessionCurrencyId",
            sc."currencyId",
            sr_1.date
           FROM "SessionRate" sr_1
		   JOIN "SessionCurrencyView" sc ON (sr_1."sessionCurrencyId" = sc."id")
          WHERE (sr_1.id IN ( SELECT max(sr_2.id) AS id
                   FROM "SessionRate" sr_2
                  GROUP BY sr_2."sessionId", sr_2."sessionCurrencyId"))) sr ON sr."sessionId" = bm."sessionId" AND sr."sessionCurrencyId" = bm."sessionCurrencyId";

CREATE OR REPLACE VIEW public."SpotDynamicRate" AS  SELECT fd."usId",
        CASE
            WHEN ((fd.amount > (0)::double precision) AND (fd."avgBuy" > (0)::double precision)) THEN (fd.amount * (sc.sell - fd."avgBuy"))
            WHEN ((fd.amount < (0)::double precision) AND (fd."avgSell" > (0)::double precision)) THEN (fd.amount * (fd."avgSell" - sc.buy))
            ELSE (0)::double precision
        END AS "dynamicPnl",
    sc."sessionId",
    sc."currencyId",
    fd.amount
   FROM ("SpotFullUserDynamicView" fd
     JOIN "SpotCentralRate" sc ON (((fd."sessionId" = sc."sessionId") AND (fd."sessionCurrencyId" = sc."sessionCurrencyId"))));


CREATE OR REPLACE VIEW public."SpotPosition" AS  SELECT row_number() OVER () AS id,
    a."usId" AS "userSessionId",
    a."dynamicPnl",
    b."staticPnl",
    a."sessionId",
    b."sessionCurrencyId",
	b."currencyId",
	b."baseCurrencyId",
	b."currencyName",
	b."baseCurrencyName",
    a.amount AS "position",
    b."avgBuy",
    b."avgSell"
   FROM (( SELECT "SpotDynamicRate"."usId",
            "SpotDynamicRate"."dynamicPnl",
            "SpotDynamicRate"."currencyId",
            "SpotDynamicRate".amount,
            "SpotDynamicRate"."sessionId"
           FROM "SpotDynamicRate") a
     JOIN ( SELECT "SpotUserScoreView"."userSessionId" AS "usId",
            "SpotUserScoreView"."staticPnl",
            "sc".id AS "sessionCurrencyId",
			sc."currencyId",
			sc."baseCurrencyId",
			sc."currencyName",
			sc."baseCurrencyName",
            us."sessionId",
            "SpotUserScoreView"."avgBuy",
            "SpotUserScoreView"."avgSell"
           FROM "SpotUserScoreView"
             JOIN "UserSession" us ON ("SpotUserScoreView"."userSessionId" = us.id)
             JOIN "Session" s ON (s.id = us."sessionId" )
			 JOIN "SessionCurrencyView" sc ON ("SpotUserScoreView"."currencyId" = sc."currencyId" AND s."id"=sc."sessionId")
             where (s."defaultCurrencyId" = sc."baseCurrencyId")) b ON ((a."usId" = b."usId") AND (a."currencyId" = b."currencyId")));


CREATE OR REPLACE VIEW public."SpotRank" AS  SELECT row_number() OVER (PARTITION BY a."sessionId" ORDER BY (b."staticPnl" + a."dynamicPnl") DESC) AS rank,
    a."usId" AS "userSessionId",
    a."dynamicPnl",
    b."staticPnl",
    a."sessionId",
    (b."staticPnl" + a."dynamicPnl") AS "position"
   FROM (( SELECT "SpotDynamicRate"."usId",
            sum("SpotDynamicRate"."dynamicPnl") AS "dynamicPnl",
            "SpotDynamicRate"."sessionId"
           FROM "SpotDynamicRate"
          GROUP BY "SpotDynamicRate"."usId", "SpotDynamicRate"."sessionId") a
     JOIN ( SELECT "SpotUserScoreView"."userSessionId" AS "usId",
            sum("SpotUserScoreView"."staticPnl") AS "staticPnl",
            "UserSession"."sessionId"
           FROM ("SpotUserScoreView"
             JOIN "UserSession" ON (("SpotUserScoreView"."userSessionId" = "UserSession".id)))
          GROUP BY "SpotUserScoreView"."userSessionId", "UserSession"."sessionId") b ON ((a."usId" = b."usId")));
    

CREATE OR REPLACE VIEW public."FxSessionCurrency" AS  SELECT row_number() OVER () AS id,
    m."sessionId",
	m."sessionCurrencyId",
    m."currencyId",
	m."baseCurrencyId"
   FROM ( SELECT DISTINCT sr."sessionId",
            sr."sessionCurrencyId",
			sc."currencyId",
			sc."baseCurrencyId"
           FROM "SessionRate" sr
		   JOIN "SessionCurrencyView" sc ON (sr."sessionCurrencyId" = sc."id")) m;