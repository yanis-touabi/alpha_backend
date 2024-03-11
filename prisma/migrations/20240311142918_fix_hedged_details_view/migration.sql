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
    LEFT JOIN "BestMmkRate" bmd ON (mtd."bestMmkRateDepositId" = bmd.id)
    LEFT JOIN "MmkRate" mrd ON (bmd."mmkRateId" = mrd.id)
    LEFT JOIN "MmkTransaction" mtl ON (h."mmkTransactionLoanId" = mtl.id)
    LEFT JOIN "BestMmkRate" bml ON (mtl."bestMmkRateDepositId" = bml.id)
    LEFT JOIN "MmkRate" mrl ON (bml."mmkRateId" = mrl.id)
    LEFT JOIN "SpotTransaction" st ON (h."spotTransactionId" = st.id)
    LEFT JOIN "BestSpotRate" bsb ON (st."bestSpotRateBidId" = bsb.id)
    LEFT JOIN "SpotRate" srb ON (bsb."spotRateId" = srb.id)
    LEFT JOIN "BestSpotRate" bss ON (st."bestSpotRateAskId" = bss.id)
    LEFT JOIN "SpotRate" srs ON (bss."spotRateId" = srs.id);