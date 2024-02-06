
CREATE OR REPLACE VIEW public."SpotTransactionRate"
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
   FROM "SpotTransaction" t
     LEFT JOIN "BestSpotRates" ba ON t."bestSpotRatesAskId" = ba.id
     LEFT JOIN "BestSpotRates" bb ON t."bestSpotRatesBidId" = bb.id
     LEFT JOIN "SpotRate" ra ON ba."spotRateId" = ra.id
     LEFT JOIN "SpotRate" rb ON bb."spotRateId" = rb.id
     JOIN "SessionRate" s ON t."sessionRateId" = s.id;


CREATE OR REPLACE VIEW public."SpotBestDealers"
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
           FROM "SpotCorporate" c
             JOIN "SpotCorporateDeal" cd ON c.id = cd."corporateId"
             JOIN "SpotTransactionRate" t ON t.id = c."transactionId"
          WHERE t.type = true) a
     JOIN ( SELECT min("SpotCorporateDeal".price) AS prices,
            "SpotCorporateDeal"."corporateId"
           FROM "SpotCorporateDeal"
          GROUP BY "SpotCorporateDeal"."corporateId") b ON a.price = b.prices AND a.id = b."corporateId"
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
           FROM "SpotCorporate" c
             JOIN "SpotCorporateDeal" cd ON c.id = cd."corporateId"
             JOIN "SpotTransactionRate" t ON t.id = c."transactionId"
          WHERE t.type = false) a
     JOIN ( SELECT max("SpotCorporateDeal".price) AS prices,
            "SpotCorporateDeal"."corporateId"
           FROM "SpotCorporateDeal"
          GROUP BY "SpotCorporateDeal"."corporateId") b ON a.price = b.prices AND a.id = b."corporateId";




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
    "SpotCorporate"::text AS "fullnameSender",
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


CREATE OR REPLACE VIEW public."SpotBestRatesHistory"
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

ALTER TABLE public."SpotBestRatesHistory"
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
   FROM "SpotBestRatesHistory" bfr
     JOIN "Currency" c ON bfr."currencyId" = c.id
     JOIN "UserSession" us ON bfr."userSessionId" = us.id
     JOIN "User" u ON us."userId" = u.id
  WHERE (bfr.id IN ( SELECT max("SpotBestRatesHistory".id) AS max
           FROM "SpotBestRatesHistory"
             JOIN "SocketToken" st ON "SpotBestRatesHistory"."userSessionId" = st."userId"
          GROUP BY "SpotBestRatesHistory".type, "SpotBestRatesHistory"."sessionId", "SpotBestRatesHistory"."currencyId"))
UNION
 SELECT q.id,
    q.id AS "bestSpotId",
    q.sell,
    q.buy,
    q.type,
    q."userSessionId",
    q."userId",
    q.email,
    q.baned,
    q.created,
    q."lastLogin",
    q."currencyId",
    q."sessionId",
    q."currencyName",
    q.fullname
   FROM ( SELECT m.id,
            m.sell,
            m.buy,
            true AS type,
            m."userSessionId",
            m."userId",
            m.email,
            m.baned,
            m.created,
            m."lastLogin",
            m."currencyId",
            m."sessionId",
            m."currencyName",
            m.fullname
           FROM "SpotMarketRate" m
             JOIN ( SELECT max(m_1.id) AS id
                   FROM ( SELECT mr."currencyId",
                            mr."sessionId",
                            max(mr.sell) AS sell
                           FROM "SpotMarketRate" mr
                             JOIN "SocketToken" st_1 ON st_1."userId" = mr."userSessionId"
                          GROUP BY mr."currencyId", mr."sessionId") p_1
                     JOIN "SpotMarketRate" m_1 ON m_1.sell = p_1.sell AND m_1."currencyId" = p_1."currencyId" AND m_1."sessionId" = p_1."sessionId"
                  GROUP BY m_1."currencyId", m_1."sessionId") p ON p.id = m.id
             JOIN "SocketToken" st ON st."userId" = m."userSessionId"
        UNION
         SELECT m.id,
            m.sell,
            m.buy,
            false AS type,
            m."userSessionId",
            m."userId",
            m.email,
            m.baned,
            m.created,
            m."lastLogin",
            m."currencyId",
            m."sessionId",
            m."currencyName",
            m.fullname
           FROM "SpotMarketRate" m
             JOIN ( SELECT max(m_1.id) AS id
                   FROM ( SELECT mr."currencyId",
                            mr."sessionId",
                            min(mr.buy) AS buy
                           FROM "SpotMarketRate" mr
                             JOIN "SocketToken" st_1 ON st_1."userId" = mr."userSessionId"
                          GROUP BY mr."currencyId", mr."sessionId") p_1
                     JOIN "SpotMarketRate" m_1 ON m_1.buy = p_1.buy AND m_1."currencyId" = p_1."currencyId" AND m_1."sessionId" = p_1."sessionId"
                  GROUP BY m_1."currencyId", m_1."sessionId") p ON p.id = m.id
             JOIN "SocketToken" st ON st."userId" = m."userSessionId") q
  WHERE NOT (EXISTS ( SELECT bfr.id,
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
           FROM "SpotBestRatesHistory" bfr
             JOIN "Currency" c ON bfr."currencyId" = c.id
             JOIN "UserSession" us ON bfr."userSessionId" = us.id
             JOIN "User" u ON us."userId" = u.id
          WHERE (bfr.id IN ( SELECT max("SpotBestRatesHistory".id) AS max
                   FROM "SpotBestRatesHistory"
                     JOIN "SocketToken" st ON "SpotBestRatesHistory"."userSessionId" = st."userId"
                  GROUP BY "SpotBestRatesHistory".type, "SpotBestRatesHistory"."sessionId", "SpotBestRatesHistory"."currencyId")) AND q.type = bfr.type AND q."currencyId" = bfr."currencyId" AND q."sessionId" = bfr."sessionId"));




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



CREATE OR REPLACE VIEW public."SpotFullUserDynamicView"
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
           FROM "SpotUserBlotter" um
          GROUP BY um."usId", um."sessionId", um."currencyId") a
     JOIN "Session" s ON a."sessionId" = s.id;


CREATE OR REPLACE VIEW public."SpotLastSessionRate"
 AS
 SELECT s.id,
    s.rate,
    s.state,
    s."sessionId",
    s."currencyId",
    s.date
   FROM "SessionRate" s
  WHERE (s.id IN ( SELECT max(s_1.id) AS max
           FROM "SessionRate" s_1
          GROUP BY s_1."sessionId", s_1."currencyId"));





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



CREATE OR REPLACE VIEW public."SpotDynamicRate"
 AS
 SELECT fd."usId",
        CASE
            WHEN fd.amount > 0::double precision AND fd."avgBuy" > 0::double precision THEN fd.amount * (sc.sell - fd."avgBuy")
            WHEN fd.amount > 0::double precision AND fd."avgSell" > 0::double precision THEN fd.amount * (fd."avgSell" - sc.buy)
            ELSE 0::double precision
        END AS "dynamicPnl",
    sc."sessionId",
    sc."currencyId",
    fd.amount
   FROM "SpotFullUserDynamicView" fd
     JOIN "SpotCentralRates" sc ON fd."sessionId" = sc."sessionId" AND fd."currencyId" = sc."currencyId";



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



