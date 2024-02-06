-- This is an empty migration.


CREATE OR REPLACE VIEW public."SpotFirstQuotation"
 AS
 SELECT m.id,
    m.buy,
    m.sell,
    m."currencyId",
    m."userSessionId",
    us."userId",
    u.email,
    u.baned,
    u.created,
    u."lastLogin",
    c.name AS "currencyName",
    u.fullname,
    us."sessionId"
   FROM "Rate" m
     JOIN "UserSession" us ON m."userSessionId" = us.id
     JOIN "User" u ON us."userId" = u.id
     JOIN "Currency" c ON m."currencyId" = c.id
  WHERE (m.id IN ( SELECT min(m_1.id) AS min
           FROM "Rate" m_1
          GROUP BY m_1."userSessionId", m_1."currencyId"));

ALTER TABLE public."SpotFirstQuotation"
    OWNER TO postgres;

CREATE OR REPLACE VIEW public."SpotLastQuotation"
 AS
 SELECT m.id,
    m.buy,
    m.sell,
    m."currencyId",
    m."userSessionId",
    us."userId",
    u.email,
    u.baned,
    u.created,
    u."lastLogin",
    c.name AS "currencyName",
    u.fullname,
    us."sessionId"
   FROM "Rate" m
     JOIN "UserSession" us ON m."userSessionId" = us.id
     JOIN "User" u ON us."userId" = u.id
     JOIN "Currency" c ON m."currencyId" = c.id
  WHERE (m.id IN ( SELECT max(m_1.id) AS max
           FROM "Rate" m_1
          GROUP BY m_1."userSessionId", m_1."currencyId"));

ALTER TABLE public."SpotLastQuotation"
    OWNER TO postgres;


CREATE OR REPLACE VIEW public."SpotMarketRate"
 AS
 SELECT "SpotLastQuotation".id,
    "SpotLastQuotation".buy,
    "SpotLastQuotation".sell,
    "SpotLastQuotation"."currencyId",
    "SpotLastQuotation"."userSessionId",
    "SpotLastQuotation"."userId",
    "SpotLastQuotation".email,
    "SpotLastQuotation".baned,
    "SpotLastQuotation".created,
    "SpotLastQuotation"."lastLogin",
    "SpotLastQuotation"."currencyName",
    "SpotLastQuotation".fullname,
    "SpotLastQuotation"."sessionId"
   FROM "SpotLastQuotation"
EXCEPT
 SELECT "SpotFirstQuotation".id,
    "SpotFirstQuotation".buy,
    "SpotFirstQuotation".sell,
    "SpotFirstQuotation"."currencyId",
    "SpotFirstQuotation"."userSessionId",
    "SpotFirstQuotation"."userId",
    "SpotFirstQuotation".email,
    "SpotFirstQuotation".baned,
    "SpotFirstQuotation".created,
    "SpotFirstQuotation"."lastLogin",
    "SpotFirstQuotation"."currencyName",
    "SpotFirstQuotation".fullname,
    "SpotFirstQuotation"."sessionId"
   FROM "SpotFirstQuotation";

ALTER TABLE public."SpotMarketRate"
    OWNER TO postgres;
CREATE OR REPLACE VIEW public."BestSpotRatesHistory"
 AS
 SELECT bf.id::bigint AS id,
    fr.id AS "rateId",
    fr.sell,
    fr.buy,
    fr."currencyId",
    fr."userSessionId",
    bf.type,
    fr."sessionId"
   FROM "SpotMarketRate" fr
     RIGHT JOIN "BestSpotRates" bf ON fr.id = bf."spotRateId";

ALTER TABLE public."BestSpotRatesHistory"
    OWNER TO postgres;



CREATE OR REPLACE VIEW public."BestMarketRate"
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
   FROM "BestSpotRatesHistory" bfr
     JOIN "Currency" c ON bfr."currencyId" = c.id
     JOIN "UserSession" us ON bfr."userSessionId" = us.id
     JOIN "User" u ON us."userId" = u.id
  WHERE (bfr.id IN ( SELECT max("BestSpotRatesHistory".id) AS max
           FROM "BestSpotRatesHistory"
             JOIN "SocketToken" st ON "BestSpotRatesHistory"."userSessionId" = st."userId"
          GROUP BY "BestSpotRatesHistory".type, "BestSpotRatesHistory"."sessionId", "BestSpotRatesHistory"."currencyId"));

ALTER TABLE public."BestMarketRate"
    OWNER TO postgres;

CREATE OR REPLACE VIEW public."TransactionRate"
 AS
 SELECT t.id,
        CASE
            WHEN t."bestSpotRatesAskId" IS NULL THEN s.rate
            ELSE (ra.buy + rb.sell) / 2::double precision
        END AS "dynamicRate",
        CASE
            WHEN t."bestSpotRatesAskId" IS NULL THEN s.rate
            ELSE ra.buy
        END AS ask,
        CASE
            WHEN t."bestSpotRatesBidId" IS NULL THEN s.rate
            ELSE rb.sell
        END AS bid,
    t.type,
    t."time",
    t."sessionRateId",
    t."bestSpotRatesAskId",
    t."bestSpotRatesBidId"
   FROM "Transaction" t
     LEFT JOIN "BestSpotRates" ba ON t."bestSpotRatesAskId" = ba.id
     LEFT JOIN "BestSpotRates" bb ON t."bestSpotRatesBidId" = bb.id
     LEFT JOIN "Rate" ra ON ba."spotRateId" = ra.id
     LEFT JOIN "Rate" rb ON bb."spotRateId" = rb.id
     JOIN "SessionRate" s ON t."sessionRateId" = s.id;

ALTER TABLE public."TransactionRate"
    OWNER TO postgres;


CREATE OR REPLACE VIEW public."BestDealers"
 AS
 SELECT a.id,
    a.amount,
    a.finished,
    a."transactionId",
    a.price,
    a."dynamicRate",
    a."dealerId",
    a."time",
    a."sessionRateId",
    a.type
   FROM ( SELECT c.id,
            c.amount,
            c.finished,
            c."transactionId",
            cd.price,
            t."dynamicRate",
            cd."dealerId",
            t."time",
            t."sessionRateId",
            t.type
           FROM "Corporate" c
             JOIN "CorporateDeal" cd ON c.id = cd."corporateId"
             JOIN "TransactionRate" t ON t.id = c."transactionId"
          WHERE t.type = true) a
     JOIN ( SELECT min("CorporateDeal".price) AS prices,
            "CorporateDeal"."corporateId"
           FROM "CorporateDeal"
          GROUP BY "CorporateDeal"."corporateId") b ON a.price = b.prices AND a.id = b."corporateId"
UNION
 SELECT a.id,
    a.amount,
    a.finished,
    a."transactionId",
    a.price,
    a."dynamicRate",
    a."dealerId",
    a."time",
    a."sessionRateId",
    a.type
   FROM ( SELECT c.id,
            c.amount,
            c.finished,
            c."transactionId",
            cd.price,
            t."dynamicRate",
            cd."dealerId",
            t."time",
            t."sessionRateId",
            t.type
           FROM "Corporate" c
             JOIN "CorporateDeal" cd ON c.id = cd."corporateId"
             JOIN "TransactionRate" t ON t.id = c."transactionId"
          WHERE t.type = false) a
     JOIN ( SELECT max("CorporateDeal".price) AS prices,
            "CorporateDeal"."corporateId"
           FROM "CorporateDeal"
          GROUP BY "CorporateDeal"."corporateId") b ON a.price = b.prices AND a.id = b."corporateId";

ALTER TABLE public."BestDealers"
    OWNER TO postgres;
CREATE OR REPLACE VIEW public."FxBlotterDirectSpot"
 AS
 SELECT t.id,
    'SPOT'::text AS market,
    t.type AS action,
    r."userSessionId" AS "senderId",
    d."recipientId",
    u.fullname AS "fullnameSender",
    uu.fullname AS "fullnameRecipient",
    t."time",
    r.buy,
    r.sell,
    t."dynamicRate",
    c.name AS currency,
    us."sessionId",
    se.direct AS amount,
    s.rate AS price,
    c.id AS "currencyId"
   FROM "TransactionRate" t
     JOIN "DirectSpot" d ON t.id = d."transactionId"
     JOIN "Rate" r ON d."rateId" = r.id
     JOIN "UserSession" us ON r."userSessionId" = us.id
     JOIN "User" u ON us."userId" = u.id
     JOIN "UserSession" uss ON d."recipientId" = uss.id
     JOIN "User" uu ON uss."userId" = uu.id
     JOIN "SessionRate" s ON t."sessionRateId" = s.id
     JOIN "Session" se ON s."sessionId" = se.id
     JOIN "Currency" c ON s."currencyId" = c.id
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
    c.name AS currency,
    us."sessionId",
    d.amount,
    s.rate AS price,
    c.id AS "currencyId"
   FROM "TransactionRate" t
     JOIN "NegociateSpot" d ON t.id = d."transactionId"
     JOIN "UserSession" us ON d."senderId" = us.id
     JOIN "User" u ON us."userId" = u.id
     JOIN "UserSession" uss ON d."recipientId" = uss.id
     JOIN "User" uu ON uss."userId" = uu.id
     JOIN "SessionRate" s ON t."sessionRateId" = s.id
     JOIN "Session" se ON s."sessionId" = se.id
     JOIN "Currency" c ON s."currencyId" = c.id
  WHERE t.type IS NOT NULL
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
    c.name AS currency,
    us."sessionId",
    d.amount,
    s.rate AS price,
    c.id AS "currencyId"
   FROM "BestDealers" d
     JOIN "UserSession" us ON d."dealerId" = us.id
     JOIN "User" u ON us."userId" = u.id
     JOIN "SessionRate" s ON d."sessionRateId" = s.id
     JOIN "Session" se ON s."sessionId" = se.id
     JOIN "Currency" c ON s."currencyId" = c.id;

ALTER TABLE public."FxBlotterDirectSpot"
    OWNER TO postgres;



CREATE OR REPLACE VIEW public."LastSessionRate"
 AS
 SELECT id,
    rate,
    state,
    "sessionId",
    "currencyId",
    date
   FROM "SessionRate" s
  WHERE (id IN ( SELECT max(s_1.id) AS max
           FROM "SessionRate" s_1
          GROUP BY s_1."sessionId", s_1."currencyId"));

ALTER TABLE public."LastSessionRate"
    OWNER TO postgres;






-- View: public.RealBestMarket

-- DROP VIEW public."RealBestMarket";

CREATE OR REPLACE VIEW public."RealBestMarket"
 AS
 SELECT m.id,
    m.buy,
    m.sell,
    m."currencyId",
    m."userSessionId",
    m."userId",
    m.email,
    m.baned,
    m.created,
    m."lastLogin",
    m."currencyName",
    m.fullname,
    m."sessionId",
    false AS type
   FROM "SpotMarketRate" m
  WHERE (m.id IN ( SELECT max(m_1.id) AS id
           FROM "SpotMarketRate" m_1
             JOIN "SocketToken" s ON s."userId" = m_1."userSessionId"
             JOIN ( SELECT min(m_2.buy) AS buy,
                    m_2."sessionId",
                    m_2."currencyId"
                   FROM "SpotMarketRate" m_2
                     JOIN "SocketToken" s_1 ON s_1."userId" = m_2."userSessionId"
                  GROUP BY m_2."sessionId", m_2."currencyId") b ON m_1.buy = b.buy AND m_1."sessionId" = b."sessionId" AND m_1."currencyId" = b."currencyId"
          GROUP BY m_1."sessionId", m_1."currencyId"))
UNION
 SELECT m.id,
    m.buy,
    m.sell,
    m."currencyId",
    m."userSessionId",
    m."userId",
    m.email,
    m.baned,
    m.created,
    m."lastLogin",
    m."currencyName",
    m.fullname,
    m."sessionId",
    true AS type
   FROM "SpotMarketRate" m
  WHERE (m.id IN ( SELECT max(m_1.id) AS id
           FROM "SpotMarketRate" m_1
             JOIN "SocketToken" s ON s."userId" = m_1."userSessionId"
             JOIN ( SELECT max(m_2.sell) AS sell,
                    m_2."sessionId",
                    m_2."currencyId"
                   FROM "SpotMarketRate" m_2
                     JOIN "SocketToken" s_1 ON s_1."userId" = m_2."userSessionId"
                  GROUP BY m_2."sessionId", m_2."currencyId") b ON m_1.sell = b.sell AND m_1."sessionId" = b."sessionId" AND m_1."currencyId" = b."currencyId"
          GROUP BY m_1."sessionId", m_1."currencyId"));

ALTER TABLE public."RealBestMarket"
    OWNER TO postgres;



CREATE OR REPLACE VIEW public."UserBlotterSpot"
 AS
 SELECT fx.id,
    us.id AS "usId",
    fx.market,
    fx."senderId",
    fx."recipientId",
        CASE
            WHEN fx.action THEN fx.sell
            ELSE fx.buy
        END AS price,
        CASE
            WHEN us.id = fx."senderId" THEN NOT fx.action
            ELSE fx.action
        END AS action,
    fx."dynamicRate",
    fx.amount,
    fx."sessionId",
    fx."currencyId"
   FROM "UserSession" us
     JOIN "FxBlotterDirectSpot" fx ON us.id = fx."recipientId" OR us.id = fx."senderId";

ALTER TABLE public."UserBlotterSpot"
    OWNER TO postgres;



CREATE OR REPLACE VIEW public."FullUserDynamicSpotView"
 AS
 SELECT a."usId",
    s."startedPos" + a.amount AS amount,
    COALESCE(a."avgBuy", 0::double precision) AS "avgBuy",
    COALESCE(a."avgSell", 0::double precision) AS "avgSell",
    a."sessionId",
    a."currencyId"
   FROM ( SELECT um."usId",
            sum(
                CASE
                    WHEN um.action THEN - um.amount
                    ELSE um.amount
                END) AS amount,
            avg(
                CASE
                    WHEN um.action THEN um.price
                    ELSE NULL::double precision
                END) AS "avgSell",
            avg(
                CASE
                    WHEN NOT um.action THEN um.price
                    ELSE NULL::double precision
                END) AS "avgBuy",
            um."sessionId",
            um."currencyId"
           FROM "UserBlotterSpot" um
          GROUP BY um."usId", um."sessionId", um."currencyId") a
     JOIN "Session" s ON a."sessionId" = s.id;

ALTER TABLE public."FullUserDynamicSpotView"
    OWNER TO postgres;

CREATE OR REPLACE VIEW public."ActiveMarketRate"
 AS
 SELECT m.id,
    m.buy,
    m.sell,
    m."currencyId",
    m."userSessionId",
    m."userId",
    m.email,
    m.baned,
    m.created,
    m."lastLogin",
    m."currencyName",
    m.fullname,
    m."sessionId"
   FROM "SpotMarketRate" m
     JOIN "SocketToken" s ON m."userSessionId" = s."userId";

ALTER TABLE public."ActiveMarketRate"
    OWNER TO postgres;





CREATE OR REPLACE VIEW public."SpotCentralRates"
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
            bm_1."currencyId"
           FROM "BestMarketRate" bm_1
             JOIN "BestMarketRate" bmn ON bmn."sessionId" = bm_1."sessionId" AND bmn."currencyId" = bm_1."currencyId" AND bmn.type <> bm_1.type) bm
     JOIN "Session" s ON s.id = bm."sessionId"
     RIGHT JOIN ( SELECT sr_1.id,
            sr_1.rate,
            sr_1.state,
            sr_1."sessionId",
            sr_1."currencyId",
            sr_1.date
           FROM "SessionRate" sr_1
          WHERE (sr_1.id IN ( SELECT max(sr_2.id) AS id
                   FROM "SessionRate" sr_2
                  GROUP BY sr_2."sessionId", sr_2."currencyId"))) sr ON sr."sessionId" = bm."sessionId" AND sr."currencyId" = bm."currencyId";

ALTER TABLE public."SpotCentralRates"
    OWNER TO postgres;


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
   FROM "FullUserDynamicSpotView" fd
     JOIN "SpotCentralRates" sc ON fd."sessionId" = sc."sessionId" AND fd."currencyId" = sc."currencyId";

ALTER TABLE public."SpotDynamicRate"
    OWNER TO postgres;

CREATE OR REPLACE VIEW public."SpotRank"
 AS
 SELECT row_number() OVER (PARTITION BY a."sessionId" ORDER BY (b."staticPnl" + a."dynamicPnl") DESC) AS rank,
    a."usId" AS "userSessionId",
    a."dynamicPnl",
    b."staticPnl",
    a."sessionId",
    b."staticPnl" + a."dynamicPnl" AS "position"
   FROM ( SELECT "SpotDynamicRate"."usId",
            sum("SpotDynamicRate"."dynamicPnl") AS "dynamicPnl",
            "SpotDynamicRate"."sessionId"
           FROM "SpotDynamicRate"
          GROUP BY "SpotDynamicRate"."usId", "SpotDynamicRate"."sessionId") a
     JOIN ( SELECT "UserScore"."userSessionId" AS "usId",
            sum("UserScore"."staticPnl") AS "staticPnl",
            "UserSession"."sessionId"
           FROM "UserScore"
             JOIN "UserSession" ON "UserScore"."userSessionId" = "UserSession".id
          GROUP BY "UserScore"."userSessionId", "UserSession"."sessionId") b ON a."usId" = b."usId";

ALTER TABLE public."SpotRank"
    OWNER TO postgres;
