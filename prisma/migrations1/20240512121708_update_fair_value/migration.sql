-- SQLBook: Code
CREATE OR REPLACE VIEW FairValue
AS
( SELECT row_number() OVER () AS id,
    ask."fairValue" AS ask,
    bid."fairValue" AS bid,
    ask."defaultDeposit" AS "vDeposit",
    ask."counterLoan" AS "cvLoan",
    bid."counterDeposit" AS "cvDeposit",
    bid."defaultLoan" AS "vLoan",
    ask."defDepoId" AS "vDepositId",
    ask."cvLoanId",
    bid."cvDepoId" AS "cvDepositId",
    bid."defLoanId" AS "vLoanId",
    ask.sell,
    bid.buy,
    ask."sessionId",
    ask."sessionCurrencyId",
    ask."baseCurrencyId",
    ask."currencyId",
    ask."tenorId",
    ask."bestSpotId" AS "spotAskId",
    bid."bestSpotId" AS "spotBidId"
   FROM (( SELECT mmkt.id,
            forward_formula(bmr.sell, mmkt.loan, mmkd.deposit, (t.tenor)::double precision) AS "fairValue",
            mmkd.deposit AS "defaultDeposit",
            mmkt.loan AS "counterLoan",
            mmkd."bestMmkId" AS "defDepoId",
            mmkt."bestMmkId" AS "cvLoanId",
            bmr.sell,
            bmr."sessionCurrencyId",
            bmr."baseCurrencyId",
            mmkt."sessionId",
            mmkt."currencyId",
            mmkt."tenorId",
            true AS type,
            bmr."bestSpotId"
           FROM (((("MmkBestMarketRate" mmkt
             JOIN "Tenor" t ON ((mmkt."tenorId" = t.id)))
             JOIN "Session" s ON ((s.id = mmkt."sessionId")))
             JOIN "MmkBestMarketRate" mmkd ON (((s."defaultCurrencyId" = mmkd."currencyId") AND (mmkt."sessionId" = mmkd."sessionId") AND (mmkt."tenorId" = mmkd."tenorId"))))
             JOIN "SpotBestMarketRate" bmr ON (((mmkt."currencyId" = bmr."currencyId") AND (mmkt."sessionId" = bmr."sessionId"))))
          WHERE ((bmr.type = true) AND (mmkd.type = true) AND (mmkt.type = false) AND (bmr."baseCurrencyId" = s."defaultCurrencyId"))) ask
            JOIN ( SELECT mmkt.id,
            forward_formula(bmr.buy, mmkt.deposit, mmkd.loan, (t.tenor)::double precision) AS "fairValue",
            mmkt.deposit AS "counterDeposit",
            mmkd.loan AS "defaultLoan",
            mmkt."bestMmkId" AS "cvDepoId",
            mmkd."bestMmkId" AS "defLoanId",
            bmr.buy,
            bmr."sessionCurrencyId",
            bmr."baseCurrencyId",
            mmkt."sessionId",
            mmkt."currencyId",
            mmkt."tenorId",
            false AS type,
            bmr."bestSpotId"
           FROM (((("MmkBestMarketRate" mmkt
             JOIN "Tenor" t ON ((mmkt."tenorId" = t.id)))
             JOIN "Session" s ON ((s.id = mmkt."sessionId")))
             JOIN "MmkBestMarketRate" mmkd ON (((s."defaultCurrencyId" = mmkd."currencyId") AND (mmkt."sessionId" = mmkd."sessionId") AND (mmkt."tenorId" = mmkd."tenorId"))))
             JOIN "SpotBestMarketRate" bmr ON (((mmkt."currencyId" = bmr."currencyId") AND (mmkt."sessionId" = bmr."sessionId"))))
          WHERE ((bmr.type = false) AND (bmr."baseCurrencyId" = s."defaultCurrencyId") AND (mmkd.type = false) AND (mmkt.type = true))) bid ON (((ask."sessionId" = bid."sessionId") AND (ask."currencyId" = bid."currencyId") AND (ask."tenorId" = bid."tenorId")))))
