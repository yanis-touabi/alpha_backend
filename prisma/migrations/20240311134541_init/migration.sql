-- SQLBook: Code
-- This is an empty migration.

CREATE OR REPLACE VIEW MmkTransactionRate
AS
( SELECT t.id,
    COALESCE(((ra.loan + rb.deposit) / (2)::double precision),s.rate)AS "dynamicRate",
    COALESCE(t."bestMmkRateLoanId" ,s.rate)AS "loan",
    COALESCE(t."bestMmkRateDepositId" ,s.rate)AS "deposit",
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
     LEFT JOIN "SessionMmkRate" s ON ((t."sessionMmkRateId" = s.id))))
    