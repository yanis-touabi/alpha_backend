-- This is an empty migration.
-- This is an empty migration.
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
   FROM "SpotRate" m
     JOIN "UserSession" us ON m."userSessionId" = us.id
     JOIN "User" u ON us."userId" = u.id
     JOIN "Currency" c ON m."currencyId" = c.id
  WHERE (m.id IN ( SELECT min(m_1.id) AS min
           FROM "SpotRate" m_1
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
   FROM "SpotRate" m
     JOIN "UserSession" us ON m."userSessionId" = us.id
     JOIN "User" u ON us."userId" = u.id
     JOIN "Currency" c ON m."currencyId" = c.id
  WHERE (m.id IN ( SELECT max(m_1.id) AS max
           FROM "SpotRate" m_1
          GROUP BY m_1."userSessionId", m_1."currencyId"));

ALTER TABLE public."SpotLastQuotation"
    OWNER TO postgres;


CREATE OR REPLACE VIEW public."SpotMarketRate"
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
   FROM "SpotRate" m
     JOIN "UserSession" us ON m."userSessionId" = us.id
     JOIN "User" u ON us."userId" = u.id
     JOIN "Currency" c ON m."currencyId" = c.id
  WHERE (m.id IN ( SELECT max(m_1.id) AS max
           FROM "SpotRate" m_1
          GROUP BY m_1."userSessionId", m_1."currencyId"));

ALTER TABLE public."SpotMarketRate"
    OWNER TO postgres;

CREATE OR REPLACE VIEW public."SpotBestRateHistory"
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
     RIGHT JOIN "BestSpotRate" bf ON fr.id = bf."spotRateId";

ALTER TABLE public."SpotBestRateHistory"
    OWNER TO postgres;



CREATE OR REPLACE VIEW public."SpotBestMarketRate"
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
   FROM "SpotBestRateHistory" bfr
     JOIN "Currency" c ON bfr."currencyId" = c.id
     JOIN "UserSession" us ON bfr."userSessionId" = us.id
     JOIN "User" u ON us."userId" = u.id
  WHERE (bfr.id IN ( SELECT max("SpotBestRateHistory".id) AS max
           FROM "SpotBestRateHistory"
             JOIN "SocketToken" st ON "SpotBestRateHistory"."userSessionId" = st."userId"
          GROUP BY "SpotBestRateHistory".type, "SpotBestRateHistory"."sessionId", "SpotBestRateHistory"."currencyId"));

ALTER TABLE public."SpotBestMarketRate"
    OWNER TO postgres;

CREATE OR REPLACE VIEW public."SpotTransactionRate"
 AS
 SELECT t.id,
        CASE
            WHEN t."bestSpotRateAskId" IS NULL THEN s.rate
            ELSE (ra.buy + rb.sell) / 2::double precision
        END AS "dynamicRate",
        CASE
            WHEN t."bestSpotRateAskId" IS NULL THEN s.rate
            ELSE ra.buy
        END AS ask,
        CASE
            WHEN t."bestSpotRateBidId" IS NULL THEN s.rate
            ELSE rb.sell
        END AS bid,
    t.type,
    t."time",
    t."sessionRateId",
    t."bestSpotRateAskId",
    t."bestSpotRateBidId"
   FROM "SpotTransaction" t
     LEFT JOIN "BestSpotRate" ba ON t."bestSpotRateAskId" = ba.id
     LEFT JOIN "BestSpotRate" bb ON t."bestSpotRateBidId" = bb.id
     LEFT JOIN "SpotRate" ra ON ba."spotRateId" = ra.id
     LEFT JOIN "SpotRate" rb ON bb."spotRateId" = rb.id
     JOIN "SessionRate" s ON t."sessionRateId" = s.id;

ALTER TABLE public."SpotTransactionRate"
    OWNER TO postgres;


CREATE OR REPLACE VIEW public."SpotBestDealers"
 AS
 SELECT a.id,
    a.amount,
    a.finished,
    a."transactionId",
    COALESCE(a.price, (0)::double precision) AS price,
    a."dynamicRate",
    COALESCE(a."dealerId", (0)::double precision) AS "dealerId",
    a."time",
    a."sessionRateId",
    a.type,
    a."sessionId",
    a."currencyId"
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
            s."currencyId"
           FROM "SpotCorporate" c
             LEFT JOIN "SpotCorporateDeal" cd ON c.id = cd."corporateId"
             JOIN "SpotTransactionRate" t ON t.id = c."transactionId"
             JOIN "SessionRate" s ON t."sessionRateId" = s.id
          WHERE t.type = true) a
     LEFT JOIN ( SELECT min("SpotCorporateDeal".price) AS prices,
            "SpotCorporateDeal"."corporateId"
           FROM "SpotCorporateDeal"
          GROUP BY "SpotCorporateDeal"."corporateId") b ON a.price = b.prices AND a.id = b."corporateId"
UNION
 SELECT a.id,
    a.amount,
    a.finished,
    a."transactionId",
    COALESCE(a.price, (0)::double precision) AS price,
    a."dynamicRate",
    COALESCE(a."dealerId", (0)::double precision) AS "dealerId",
    a."time",
    a."sessionRateId",
    a.type,
    a."sessionId",
    a."currencyId"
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
            s."currencyId"
           FROM "SpotCorporate" c
            LEFT JOIN "SpotCorporateDeal" cd ON c.id = cd."corporateId"
            JOIN "SpotTransactionRate" t ON t.id = c."transactionId"
             JOIN "SessionRate" s ON t."sessionRateId" = s.id
          WHERE t.type = false) a
    LEFT JOIN ( SELECT max("SpotCorporateDeal".price) AS prices,
            "SpotCorporateDeal"."corporateId"
           FROM "SpotCorporateDeal"
          GROUP BY "SpotCorporateDeal"."corporateId") b ON a.price = b.prices AND a.id = b."corporateId";

ALTER TABLE public."SpotBestDealers"
    OWNER TO postgres;

CREATE OR REPLACE VIEW public."SpotBlotter"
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
   FROM "SpotTransactionRate" t
     JOIN "DirectSpot" d ON t.id = d."transactionId"
     JOIN "SpotRate" r ON d."rateId" = r.id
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
   FROM "SpotTransactionRate" t
     JOIN "NegotiateSpot" d ON t.id = d."transactionId"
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
   FROM "SpotBestDealers" d
     JOIN "UserSession" us ON d."dealerId" = us.id
     JOIN "User" u ON us."userId" = u.id
     JOIN "SessionRate" s ON d."sessionRateId" = s.id
     JOIN "Session" se ON s."sessionId" = se.id
     JOIN "Currency" c ON s."currencyId" = c.id;

ALTER TABLE public."SpotBlotter"
    OWNER TO postgres;



CREATE OR REPLACE VIEW public."SpotLastSessionRate"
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

ALTER TABLE public."SpotLastSessionRate"
    OWNER TO postgres;






-- View: public.RealBestMarket

-- DROP VIEW public."SpotRealBestMarket";

CREATE OR REPLACE VIEW public."SpotRealBestMarket"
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

ALTER TABLE public."SpotRealBestMarket"
    OWNER TO postgres;



CREATE OR REPLACE VIEW public."SpotUserBlotter"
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
     JOIN "SpotBlotter" fx ON us.id = fx."recipientId" OR us.id = fx."senderId";

ALTER TABLE public."SpotUserBlotter"
    OWNER TO postgres;



CREATE OR REPLACE VIEW public."SpotFullUserDynamicView"
 AS
 SELECT 
	DISTINCT COALESCE(a."usId", us."id") AS "usId",
    (s."startedPos" + COALESCE(a.amount, (0)::double precision)) AS amount,
    COALESCE(a."avgBuy", (0)::double precision) AS "avgBuy",
    COALESCE(a."avgSell", (0)::double precision) AS "avgSell",
	COALESCE(a."sessionId", sr."sessionId") AS "sessionId",
	COALESCE(a."currencyId", sr."currencyId") AS "currencyId"
   FROM (( SELECT um."usId",
            sum(
                CASE
                    WHEN um.action THEN (- um.amount)
                    ELSE um.amount
                END) AS amount,
            avg(
                CASE
                    WHEN um.action THEN um.price
                    ELSE NULL::double precision
                END) AS "avgSell",
            avg(
                CASE
                    WHEN (NOT um.action) THEN um.price
                    ELSE NULL::double precision
                END) AS "avgBuy",
            um."sessionId",
            um."currencyId"
           FROM "SpotUserBlotter" um
          GROUP BY um."usId", um."sessionId", um."currencyId") a
     RIGHT JOIN "Session" s ON ((a."sessionId" = s.id)))
	 RIGHT JOIN "UserSession" us ON us."sessionId" = s.id
	 RIGHT JOIN "SpotLastSessionRate" sr ON sr."sessionId" =  s.id;
     
ALTER TABLE public."SpotFullUserDynamicView"
    OWNER TO postgres;

CREATE OR REPLACE VIEW public."SpotActiveMarketRate"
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

ALTER TABLE public."SpotActiveMarketRate"
    OWNER TO postgres;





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
           FROM "SpotBestMarketRate" bm_1
             JOIN "SpotBestMarketRate" bmn ON bmn."sessionId" = bm_1."sessionId" AND bmn."currencyId" = bm_1."currencyId" AND bmn.type <> bm_1.type) bm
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

ALTER TABLE public."SpotCentralRate"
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
   FROM "SpotFullUserDynamicView" fd
     JOIN "SpotCentralRate" sc ON fd."sessionId" = sc."sessionId" AND fd."currencyId" = sc."currencyId";

ALTER TABLE public."SpotDynamicRate"
    OWNER TO postgres;


CREATE OR REPLACE VIEW public."SpotPosition"
 AS
 SELECT row_number() OVER () AS id,
    a."usId" AS "userSessionId",
    a."dynamicPnl",
    b."staticPnl",
    a."sessionId",
    a."currencyId",
    a."amount" as "position",
    b."avgBuy",
    b."avgSell"
   FROM ( SELECT "SpotDynamicRate"."usId",
            "SpotDynamicRate"."dynamicPnl" AS "dynamicPnl",
            "SpotDynamicRate"."currencyId" AS "currencyId",
            "SpotDynamicRate"."amount",
            "SpotDynamicRate"."sessionId"
           FROM "SpotDynamicRate"
        ) a
     JOIN ( SELECT "SpotUserScore"."userSessionId" AS "usId",
            "SpotUserScore"."staticPnl" AS "staticPnl",
            "SpotUserScore"."currencyId" AS "currencyId",
            "UserSession"."sessionId",
            "SpotUserScore"."avgBuy",
            "SpotUserScore"."avgSell"
           FROM "SpotUserScore"
             JOIN "UserSession" ON "SpotUserScore"."userSessionId" = "UserSession".id
          ) b ON a."usId" = b."usId" AND a."currencyId" = b."currencyId";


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
     JOIN ( SELECT "SpotUserScore"."userSessionId" AS "usId",
            sum("SpotUserScore"."staticPnl") AS "staticPnl",
            "UserSession"."sessionId"
           FROM "SpotUserScore"
             JOIN "UserSession" ON "SpotUserScore"."userSessionId" = "UserSession".id
          GROUP BY "SpotUserScore"."userSessionId", "UserSession"."sessionId") b ON a."usId" = b."usId";

ALTER TABLE public."SpotRank"
    OWNER TO postgres;
