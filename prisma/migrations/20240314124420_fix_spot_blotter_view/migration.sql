-- SQLBook: Code
CREATE OR REPLACE VIEW public."SpotBlotter"
 AS
 SELECT t.id,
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
     JOIN "Currency" c ON s."currencyId" = c.id
UNION
 SELECT
    t.id AS id,
    'HEDGED'::text AS "market",
    t."type" AS "action",
    CASE
        WHEN t."type" IS TRUE THEN uss.id
        ELSE usb.id
    END AS "senderId",
    h."userSessionId" AS "recipientId",
    'Corporate'::text AS "fullnameSender",
    u.fullname AS "fullnameRecipient",
    t."time",
    t.ask as buy,
    t.bid as sell,
    t."dynamicRate",
    c.name AS "currency",
    us."sessionId",
    se.direct AS "amount",
    sr.rate AS "price",
    c.id AS "currencyId"
 FROM "SpotTransactionRate" t
    JOIN "Hedged" h ON h."spotTransactionId" = t.id
    LEFT JOIN "BestSpotRate" bsb ON (t."bestSpotRateBidId" = bsb.id)
    LEFT JOIN "SpotRate" srb ON (bsb."spotRateId" = srb.id)
    LEFT JOIN "UserSession" usb ON (srb."userSessionId" = usb.id)
    LEFT JOIN "BestSpotRate" bss ON (t."bestSpotRateAskId" = bss.id)
    LEFT JOIN "SpotRate" srs ON (bss."spotRateId" = srs.id)
    LEFT JOIN "UserSession" uss ON (srs."userSessionId" = uss.id)
    JOIN "UserSession" us ON h."userSessionId" = us.id
    JOIN "User" u ON us."userId" = u.id
    JOIN "Session" se ON us."sessionId" = se.id
	JOIN "SessionRate" sr ON sr.id = t."sessionRateId"
    JOIN "Currency" c ON sr."currencyId" = c.id;
