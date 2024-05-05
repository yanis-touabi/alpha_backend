-- SQLBook: Code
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

------------------------------------------------------------------------------------------------------------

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
     JOIN "Tenor" tr ON s."tenorId" = tr.id
UNION
 SELECT
    t.id,
    'HEDGED_DEPOSIT'::text AS market,
    t.type AS action,
    usd.id AS "senderId",
    us.id AS "recipientId",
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
 FROM "MmkTransactionRate" t
    JOIN "Hedged" h ON h."mmkTransactionDepositId" = t.id
    LEFT JOIN "MmkTransaction" mtd ON (h."mmkTransactionDepositId" = mtd.id)
    LEFT JOIN "BestMmkRate" bmd ON (mtd."bestMmkRateDepositId" = bmd.id)
    LEFT JOIN "MmkRate" mrd ON (bmd."mmkRateId" = mrd.id)
    LEFT JOIN "UserSession" usd ON (mrd."userSessionId" = usd.id)
    LEFT JOIN "User" ud ON (usd."userId" = ud.id)
    JOIN "UserSession" us ON h."userSessionId" = us.id
    JOIN "User" u ON us."userId" = u.id
    JOIN "Session" se ON us."sessionId" = se.id
	JOIN "SessionMmkRate" smr ON smr.id = t."sessionMmkRateId"
    JOIN "Currency" c ON smr."currencyId" = c.id
    JOIN "Tenor" tr ON smr."tenorId" = tr.id
UNION
 SELECT
    t.id,
    'HEDGED_LOAN'::text AS market,
    t.type AS action,
    usl.id AS "senderId",
    us.id AS "recipientId",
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
 FROM "MmkTransactionRate" t
    JOIN "Hedged" h ON h."mmkTransactionLoanId" = t.id
    LEFT JOIN "MmkTransaction" mtl ON (h."mmkTransactionLoanId" = mtl.id)
    JOIN "BestMmkRate" bml ON (mtl."bestMmkRateLoanId" = bml.id)
    JOIN "MmkRate" mrl ON (bml."mmkRateId" = mrl.id)
    LEFT JOIN "UserSession" usl ON (mrl."userSessionId" = usl.id)
    LEFT JOIN "User" ul ON (usl."userId" = ul.id)
    JOIN "UserSession" us ON h."userSessionId" = us.id
    JOIN "User" u ON us."userId" = u.id
    JOIN "Session" se ON us."sessionId" = se.id
	 JOIN "SessionMmkRate" smr ON smr.id = t."sessionMmkRateId"
    JOIN "Currency" c ON smr."currencyId" = c.id
    JOIN "Tenor" tr ON smr."tenorId" = tr.id;

ALTER TABLE public."MmkBlotter"
    OWNER TO postgres;
