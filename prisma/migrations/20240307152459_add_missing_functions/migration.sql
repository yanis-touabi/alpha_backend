-- SQLBook: Code
-- This is an empty migration.

DROP VIEW public."FwdLastSessionRate";
CREATE VIEW public."FwdLastSessionRate" AS
SELECT 
    row_number() OVER () AS id,
    forward_formula(sp.rate, mc1.rate, mc2.rate, t.tenor) AS "rate",
     mc2.rate as "vRate",
     mc1.rate as "cvRate",
    sp.state,
    mc1."sessionId",
    mc1."currencyId",
    mc1."tenorId",
    NOW() as date
FROM "MmkLastSessionRate" mc1 
JOIN "Session" s 
ON s."id" = mc1."sessionId"
JOIN "Tenor" t 
ON (mc1."tenorId" = t.id)
JOIN "MmkLastSessionRate" mc2 
ON (mc2."currencyId" = s."defaultCurrencyId" and mc1."sessionId" = mc2."sessionId" and mc1."tenorId" = mc2."tenorId")
JOIN "SpotLastSessionRate" sp ON (mc1."currencyId" = sp."currencyId" and mc1."sessionId" = sp."sessionId");

-- This is an empty migration.

CREATE OR REPLACE VIEW public."FwdBlotterHedge"
 AS
( SELECT
    t.id,
    t.type AS "action",
    fr.bid,
    fr.ask,
    s.direct AS amount,
    df."recipientId",
    u1.fullname AS "fullnameRecipient",
    fr."userSessionId" AS "senderId",
    u2.fullname AS "fullnameSender",
    fr."tenorId",
    tn.tenor,
    true AS finished,
    'DIRECT'::text AS market,
    fr."currencyId",
    c.name AS currency,
    t."time",
    fr."sessionId",
    CASE
        WHEN h."mmkTransactionDepositId" IS NULL OR h."mmkTransactionLoanId" IS NULL OR  h."spotTransactionId" IS NULL THEN false
        ELSE true
    END AS "isHedged",
    CASE
        WHEN h."mmkTransactionDepositId" IS NULL THEN false
        ELSE true
    END AS "isDeposit",
    CASE
        WHEN h."mmkTransactionLoanId" IS NULL THEN false
        ELSE true
    END AS "isLoan",
    CASE
        WHEN h."spotTransactionId" IS NULL THEN false
        ELSE true
    END AS "isSpot",
    h.id as "hedgedId",
    h."userSessionId" AS "userSessionId"
FROM "DirectForward" df
    JOIN "FwdTransaction" t ON df."transactionId" = t.id
    JOIN "FwdRateView" fr ON df."fwdRateId" = fr.id
    JOIN "Tenor" tn ON fr."tenorId" = tn.id
    JOIN "Currency" c ON fr."currencyId" = c.id
    JOIN "UserSession" us ON df."recipientId" = us.id
    JOIN "Session" s ON us."sessionId" = s.id
    JOIN "User" u1 ON us."userId" = u1.id
    JOIN "UserSession" uus ON fr."userSessionId" = uus.id
    JOIN "User" u2 ON uus."userId" = u2.id
    LEFT JOIN "Hedged" h ON t.id = h."transactionId" AND h."userSessionId" = us.id

UNION
 SELECT 
 	t.id,
    t.type AS "action",
    nf.bid,
    nf.ask,
    nf.amount,
    nf."recipientId",
    u1.fullname AS "fullnameRecipient",
    nf."senderId",
    u2.fullname AS "fullnameSender",
    nf."tenorId",
    tn.tenor,
    nf.finished,
    'NEGOTIATE'::text AS market,
    nf."currencyId",
    c.name AS currency,
    t."time",
    us."sessionId",
    CASE
        WHEN h."mmkTransactionDepositId" IS NULL OR h."mmkTransactionLoanId" IS NULL OR  h."spotTransactionId" IS NULL THEN false
        ELSE true
    END AS "isHedged",
    CASE
        WHEN h."mmkTransactionDepositId" IS NULL THEN false
        ELSE true
    END AS "isDeposit",
    CASE
        WHEN h."mmkTransactionLoanId" IS NULL THEN false
        ELSE true
    END AS "isLoan",
    CASE
        WHEN h."spotTransactionId" IS NULL THEN false
        ELSE true
    END AS "isSpot",
    h.id as "hedgedId",
    h."userSessionId" AS "userSessionId"
   FROM "FwdTransaction" t
     JOIN "NegotiateForward" nf ON t.id = nf."transactionId"
     JOIN "Tenor" tn ON nf."tenorId" = tn.id
     JOIN "Currency" c ON nf."currencyId" = c.id
     JOIN "UserSession" us ON nf."recipientId" = us.id
     JOIN "User" u1 ON us."userId" = u1.id
     JOIN "UserSession" uus ON nf."senderId" = uus.id
     JOIN "User" u2 ON uus."userId" = u2.id
     LEFT JOIN "Hedged" h ON t.id = h."transactionId" AND h."userSessionId" = us.id
  WHERE (t.type IS NOT NULL)
UNION
 SELECT
    t.id,
    t.type AS "action",
    fcb.price AS bid,
    '-1'::integer AS ask,
    fcb.amount,
    fcb."dealerId" AS "recipientId",
    u1.fullname AS "fullnameRecipient",
    '-1'::integer AS "senderId",
    'Corporate'::text AS "fullnameSender",
    fcb."tenorId",
    tn.tenor,
    fcb.finished,
    'CORPORATE'::text AS market,
    fcb."currencyId",
    c.name AS currency,
    t."time",
    us."sessionId",
    CASE
        WHEN h."mmkTransactionDepositId" IS NULL OR h."mmkTransactionLoanId" IS NULL OR  h."spotTransactionId" IS NULL THEN false
        ELSE true
    END AS "isHedged",
    CASE
        WHEN h."mmkTransactionDepositId" IS NULL THEN false
        ELSE true
    END AS "isDeposit",
    CASE
        WHEN h."mmkTransactionLoanId" IS NULL THEN false
        ELSE true
    END AS "isLoan",
    CASE
        WHEN h."spotTransactionId" IS NULL THEN false
        ELSE true
    END AS "isSpot",
    h.id as "hedgedId",
    h."userSessionId" AS "userSessionId"
   FROM "FwdTransaction" t
     JOIN "FwdBestDealers" fcb ON t.id = fcb."transactionId"
     JOIN "Tenor" tn ON fcb."tenorId" = tn.id
     JOIN "Currency" c ON fcb."currencyId" = c.id
     JOIN "UserSession" us ON fcb."dealerId" = us.id
     JOIN "User" u1 ON us."userId" = u1.id
     LEFT JOIN "Hedged" h ON t.id = h."transactionId" AND h."userSessionId" = us.id
)
UNION
(
SELECT
 	t.id,
    t.type AS "action",
    fr.bid,
    fr.ask,
    s.direct AS amount,
    df."recipientId",
    u1.fullname AS "fullnameRecipient",
    fr."userSessionId" AS "senderId",
    u2.fullname AS "fullnameSender",
    fr."tenorId",
    tn.tenor,
    true AS finished,
    'DIRECT'::text AS market,
    fr."currencyId",
    c.name AS currency,
    t."time",
    fr."sessionId",
    CASE
        WHEN h."mmkTransactionDepositId" IS NULL OR h."mmkTransactionLoanId" IS NULL OR  h."spotTransactionId" IS NULL THEN false
        ELSE true
    END AS "isHedged",
    CASE
        WHEN h."mmkTransactionDepositId" IS NULL THEN false
        ELSE true
    END AS "isDeposit",
    CASE
        WHEN h."mmkTransactionLoanId" IS NULL THEN false
        ELSE true
    END AS "isLoan",
    CASE
        WHEN h."spotTransactionId" IS NULL THEN false
        ELSE true
    END AS "isSpot",
    h.id as "hedgedId",
    h."userSessionId" AS "userSessionId"
   FROM "DirectForward" df
     JOIN "FwdTransaction" t ON df."transactionId" = t.id
     JOIN "FwdRateView" fr ON df."fwdRateId" = fr.id
     JOIN "Tenor" tn ON fr."tenorId" = tn.id
     JOIN "Currency" c ON fr."currencyId" = c.id
     JOIN "UserSession" us ON df."recipientId" = us.id
     JOIN "Session" s ON us."sessionId" = s.id
     JOIN "User" u1 ON us."userId" = u1.id
     JOIN "UserSession" uus ON fr."userSessionId" = uus.id
     JOIN "User" u2 ON uus."userId" = u2.id
     LEFT JOIN "Hedged" h ON t.id = h."transactionId" AND h."userSessionId" = uus.id
UNION
 SELECT 
 	t.id,
    t.type AS "action",
    nf.bid,
    nf.ask,
    nf.amount,
    nf."recipientId",
    u1.fullname AS "fullnameRecipient",
    nf."senderId",
    u2.fullname AS "fullnameSender",
    nf."tenorId",
    tn.tenor,
    nf.finished,
    'NEGOTIATE'::text AS market,
    nf."currencyId",
    c.name AS currency,
    t."time",
    us."sessionId",
    CASE
        WHEN h."mmkTransactionDepositId" IS NULL OR h."mmkTransactionLoanId" IS NULL OR  h."spotTransactionId" IS NULL THEN false
        ELSE true
    END AS "isHedged",
    CASE
        WHEN h."mmkTransactionDepositId" IS NULL THEN false
        ELSE true
    END AS "isDeposit",
    CASE
        WHEN h."mmkTransactionLoanId" IS NULL THEN false
        ELSE true
    END AS "isLoan",
    CASE
        WHEN h."spotTransactionId" IS NULL THEN false
        ELSE true
    END AS "isSpot",
    h.id as "hedgedId",
    h."userSessionId" AS "userSessionId"
   FROM "FwdTransaction" t
     JOIN "NegotiateForward" nf ON t.id = nf."transactionId"
     JOIN "Tenor" tn ON nf."tenorId" = tn.id
     JOIN "Currency" c ON nf."currencyId" = c.id
     JOIN "UserSession" us ON nf."recipientId" = us.id
     JOIN "User" u1 ON us."userId" = u1.id
     JOIN "UserSession" uus ON nf."senderId" = uus.id
     JOIN "User" u2 ON uus."userId" = u2.id
     LEFT JOIN "Hedged" h ON t.id = h."transactionId" AND h."userSessionId" = uus.id
  WHERE (t.type IS NOT NULL)
);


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
    '-1'::integer AS "senderId",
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
    JOIN "UserSession" us ON h."userSessionId" = us.id
    JOIN "User" u ON us."userId" = u.id
    JOIN "Session" se ON us."sessionId" = se.id
	JOIN "SessionRate" sr ON sr.id = t."sessionRateId"
    JOIN "Currency" c ON sr."currencyId" = c.id;




CREATE OR REPLACE VIEW public."MmkBlotter"
 AS
 SELECT t.id,
    'SPOT'::text AS market,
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
    t.id AS id,
    'HEDGED_DEPOSIT'::text AS "market",
    t."type" AS "action",
    '-1'::integer AS "senderId",
    h."userSessionId" AS "recipientId",
    'Corporate'::text AS "fullnameSender",
    u.fullname AS "fullnameRecipient",
    t."time",
    t."loan",
    t."deposit",
    t."dynamicRate",
    c.name AS "currency",
    us."sessionId",
    se.direct AS "amount",
    sr.rate AS "price",
    c.id AS "currencyId",
	sr."tenorId",
    tn.tenor
 FROM "MmkTransactionRate" t
    JOIN "Hedged" h ON h."mmkTransactionDepositId" = t.id
    JOIN "UserSession" us ON h."userSessionId" = us.id
    JOIN "User" u ON us."userId" = u.id
    JOIN "Session" se ON us."sessionId" = se.id
	JOIN "SessionMmkRate" sr ON sr.id = t."sessionMmkRateId"
	JOIN "Tenor" tn ON sr."tenorId" = tn.id 
    JOIN "Currency" c ON sr."currencyId" = c.id
UNION
 SELECT
    t.id AS id,
    'HEDGED_LOAN'::text AS "market",
    t."type" AS "action",
    '-1'::integer AS "senderId",
    h."userSessionId" AS "recipientId",
    'Corporate'::text AS "fullnameSender",
    u.fullname AS "fullnameRecipient",
    t."time",
    t.loan,
    t.deposit,
    t."dynamicRate",
    c.name AS "currency",
    us."sessionId",
    se.direct AS "amount",
    sr.rate AS "price",
    c.id AS "currencyId",
	sr."tenorId",
    tn.tenor
 FROM "MmkTransactionRate" t
    JOIN "Hedged" h ON h."mmkTransactionLoanId" = t.id
    JOIN "UserSession" us ON h."userSessionId" = us.id
    JOIN "User" u ON us."userId" = u.id
    JOIN "Session" se ON us."sessionId" = se.id
	JOIN "SessionMmkRate" sr ON sr.id = t."sessionMmkRateId"
	JOIN "Tenor" tn ON sr."tenorId" = tn.id 
    JOIN "Currency" c ON sr."currencyId" = c.id;

