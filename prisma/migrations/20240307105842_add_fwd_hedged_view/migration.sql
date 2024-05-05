-- SQLBook: Code

CREATE OR REPLACE VIEW "HedgedDetails" AS 
    SELECT 
        h.id,
        h."mmkTransactionDepositId",
        mrd."deposit",
        h."mmkTransactionLoanId",
        mrl."loan",
        h."spotTransactionId",
        srb."buy",
        srs."sell",
        h."transactionId",
        h."userSessionId"
    FROM "Hedged" h 
    LEFT JOIN "MmkTransaction" mtd ON (h."mmkTransactionDepositId" = mtd.id)
    JOIN "BestMmkRate" bmd ON (mtd."bestMmkRateDepositId" = bmd.id)
    JOIN "MmkRate" mrd ON (bmd."mmkRateId" = mrd.id)
    LEFT JOIN "MmkTransaction" mtl ON (h."mmkTransactionLoanId" = mtl.id)
    JOIN "BestMmkRate" bml ON (mtl."bestMmkRateDepositId" = bml.id)
    JOIN "MmkRate" mrl ON (bml."mmkRateId" = mrl.id)
    LEFT JOIN "SpotTransaction" st ON (h."spotTransactionId" = st.id)
    JOIN "BestSpotRate" bsb ON (st."bestSpotRateBidId" = bsb.id)
    JOIN "SpotRate" srb ON (bsb."spotRateId" = srb.id)
    JOIN "BestSpotRate" bss ON (st."bestSpotRateAskId" = bss.id)
    JOIN "SpotRate" srs ON (bss."spotRateId" = srs.id);



-- Active: 1696237860377@@127.0.0.1@5432@alfa3@public

CREATE OR REPlACE VIEW FwdHedged
AS
( SELECT 
    t.id,
    t.type AS action,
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
        WHEN hd."mmkTransactionDepositId" IS NULL OR hd."mmkTransactionLoanId" IS NULL OR hd."spotTransactionId" IS NULL THEN false
        ELSE true
    END AS "isHedged",
    hd."mmkTransactionDepositId" IS NOT NULL AS "isDeposit",
    CASE
        WHEN hd."mmkTransactionDepositId" IS NOT NULL THEN hd."deposit"
        ELSE null
    END AS "deposit",
    hd."mmkTransactionLoanId" IS NOT NULL AS "isLoan",
    CASE
        WHEN hd."mmkTransactionLoanId" IS NOT NULL THEN hd."loan"
        ELSE NULL
    END AS "loan",
    hd."spotTransactionId" IS NOT NULL AS "isSpot",
    CASE
        WHEN hd."spotTransactionId" IS NOT NULL THEN
            CASE
                WHEN t.type THEN hd."sell"
                ELSE hd."buy"
            END
        ELSE NULL
    END AS "spotValue",
    hd.id AS "hedgedId"
FROM
    "DirectForward" df
    JOIN "FwdTransaction" t ON df."transactionId" = t.id
    JOIN "FwdRateView" fr ON df."fwdRateId" = fr.id
    JOIN "Tenor" tn ON fr."tenorId" = tn.id
    JOIN "Currency" c ON fr."currencyId" = c.id
    JOIN "UserSession" us ON df."recipientId" = us.id
    JOIN "Session" s ON us."sessionId" = s.id
    JOIN "User" u1 ON us."userId" = u1.id
    JOIN "UserSession" uus ON fr."userSessionId" = uus.id
    JOIN "User" u2 ON uus."userId" = u2.id
    LEFT JOIN "HedgedDetails" hd ON t.id = hd."transactionId"
UNION
 SELECT t.id,
    t.type AS action,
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
        WHEN hd."mmkTransactionDepositId" IS NULL OR hd."mmkTransactionLoanId" IS NULL OR hd."spotTransactionId" IS NULL THEN false
        ELSE true
    END AS "isHedged",
    hd."mmkTransactionDepositId" IS NOT NULL AS "isDeposit",
    CASE
        WHEN hd."mmkTransactionDepositId" IS NOT NULL THEN hd."deposit"
        ELSE null
    END AS "deposit",
    hd."mmkTransactionLoanId" IS NOT NULL AS "isLoan",
    CASE
        WHEN hd."mmkTransactionLoanId" IS NOT NULL THEN hd."loan"
        ELSE NULL
    END AS "loan",
    hd."spotTransactionId" IS NOT NULL AS "isSpot",
    CASE
        WHEN hd."spotTransactionId" IS NOT NULL THEN
            CASE
                WHEN t.type THEN hd."sell"
                ELSE hd."buy"
            END
        ELSE NULL
    END AS "spotValue",
    hd.id AS "hedgedId"
   FROM (((((((("FwdTransaction" t
     JOIN "NegotiateForward" nf ON ((t.id = nf."transactionId")))
     JOIN "Tenor" tn ON ((nf."tenorId" = tn.id)))
     JOIN "Currency" c ON ((nf."currencyId" = c.id)))
     JOIN "UserSession" us ON ((nf."recipientId" = us.id)))
     JOIN "User" u1 ON ((us."userId" = u1.id)))
     JOIN "UserSession" uus ON ((nf."senderId" = uus.id)))
     JOIN "User" u2 ON ((uus."userId" = u2.id)))
     LEFT JOIN "HedgedDetails" hd ON ((t.id = hd."transactionId")))
  WHERE (t.type IS NOT NULL)
UNION
 SELECT t.id,
    t.type AS action,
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
        WHEN hd."mmkTransactionDepositId" IS NULL OR hd."mmkTransactionLoanId" IS NULL OR hd."spotTransactionId" IS NULL THEN false
        ELSE true
    END AS "isHedged",
    hd."mmkTransactionDepositId" IS NOT NULL AS "isDeposit",
    CASE
        WHEN hd."mmkTransactionDepositId" IS NOT NULL THEN hd."deposit"
        ELSE null
    END AS "deposit",
    hd."mmkTransactionLoanId" IS NOT NULL AS "isLoan",
    CASE
        WHEN hd."mmkTransactionLoanId" IS NOT NULL THEN hd."loan"
        ELSE NULL
    END AS "loan",
    hd."spotTransactionId" IS NOT NULL AS "isSpot",
    CASE
        WHEN hd."spotTransactionId" IS NOT NULL THEN
            CASE
                WHEN t.type THEN hd."sell"
                ELSE hd."buy"
            END
        ELSE NULL
    END AS "spot",
    hd.id AS "hedgedId"
   FROM (((((("FwdTransaction" t
     JOIN "FwdBestDealers" fcb ON ((t.id = fcb."transactionId")))
     JOIN "Tenor" tn ON ((fcb."tenorId" = tn.id)))
     JOIN "Currency" c ON ((fcb."currencyId" = c.id)))
     JOIN "UserSession" us ON ((fcb."dealerId" = us.id)))
     JOIN "User" u1 ON ((us."userId" = u1.id)))
     LEFT JOIN "HedgedDetails" hd ON ((t.id = hd."transactionId"))));
