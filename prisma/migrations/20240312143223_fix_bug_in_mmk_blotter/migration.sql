-- SQLBook: Code
CREATE OR REPLACE VIEW public."MmkBlotter"
 AS
 SELECT t.id,
    'DIRECT'::text AS market,
    t.type AS action,
    r."userSessionId" AS "senderId",
    d."recipientId",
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
   FROM "MmkTransactionRate" t
     JOIN "DirectMmk" d ON t.id = d."transactionId"
     JOIN "MmkRate" r ON d."mmkRateId" = r.id
     JOIN "UserSession" us ON r."userSessionId" = us.id
     JOIN "User" u ON us."userId" = u.id
     JOIN "UserSession" uss ON d."recipientId" = uss.id
     JOIN "User" uu ON uss."userId" = uu.id
     JOIN "SessionMmkRate" s ON t."sessionMmkRateId" = s.id
     JOIN "Session" se ON s."sessionId" = se.id
     JOIN "Currency" c ON s."currencyId" = c.id
     JOIN "Tenor" tr ON s."tenorId" = tr.id
UNION
 SELECT t.id,
    'NIGOCIATE'::text AS market,
    t.type AS action,
    d."senderId",
    d."recipientId",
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
   FROM "MmkTransactionRate" t
     JOIN "NegotiateMmk" d ON t.id = d."transactionId"
     JOIN "UserSession" us ON d."senderId" = us.id
     JOIN "User" u ON us."userId" = u.id
     JOIN "UserSession" uss ON d."recipientId" = uss.id
     JOIN "User" uu ON uss."userId" = uu.id
     JOIN "SessionMmkRate" s ON t."sessionMmkRateId" = s.id
     JOIN "Session" se ON s."sessionId" = se.id
     JOIN "Currency" c ON s."currencyId" = c.id
     JOIN "Tenor" tr ON s."tenorId" = tr.id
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
   FROM "MmkBestDealers" d
     JOIN "UserSession" us ON d."dealerId" = us.id
     JOIN "User" u ON us."userId" = u.id
     JOIN "SessionMmkRate" s ON d."sessionMmkRateId" = s.id
     JOIN "Session" se ON s."sessionId" = se.id
     JOIN "Currency" c ON s."currencyId" = c.id
     JOIN "Tenor" tr ON s."tenorId" = tr.id;
ALTER TABLE public."MmkBlotter"
    OWNER TO postgres;