-- SQLBook: Code
-- This is an empty migration.

-- FORWARD FORMULA FUNCTION --
CREATE OR REPLACE FUNCTION forward_formula(spot FLOAT, quota FLOAT, base FLOAT, tenor FLOAT) RETURNS FLOAT AS $$
BEGIN
    RETURN (spot * (((1.000 + (quota * (tenor / 360))) / (1 + (base * (tenor / 360))))))::NUMERIC(20, 3);
END;
$$ LANGUAGE plpgsql;

-- -- FWD VIEWS --

CREATE OR REPLACE VIEW public."FwdRateView" AS  SELECT fr.id,
    forward_formula(fr.buy, fr."vLoan", fr."cvDeposit", (t.tenor)::double precision) AS bid,
    forward_formula(fr.sell, fr."vDeposit", fr."cvLoan", (t.tenor)::double precision) AS ask,
    fr."vDeposit",
    fr."vLoan",
    fr."cvDeposit",
    fr."cvLoan",
    fr.buy,
    fr.sell,
    fr."tenorId",
    t.tenor,
    fr."userTeamId",
    us."teamId",
    us."name" AS "teamName",
    us."userId",
	c."id" AS "sessionCurrencyId",
    c."currencyId",
	c."baseCurrencyId",
	c."currencyName",
    c."baseCurrencyName",
    fr.date,
    us."sessionId"
   FROM ((("FwdRate" fr
     JOIN "UserTeamDetails" us ON ((us.id = fr."userTeamId")))
     JOIN "Tenor" t ON ((t.id = fr."tenorId")))
     JOIN "SessionCurrencyView" c ON ((c.id = fr."sessionCurrencyId")));

CREATE OR REPLACE VIEW public."FwdFirstQuotation" AS  SELECT fr.id,
    fr.bid,
    fr.ask,
    fr."vDeposit",
    fr."vLoan",
    fr."cvDeposit",
    fr."cvLoan",
    fr.buy,
    fr.sell,
	fr."sessionCurrencyId",
    fr."currencyId",
	fr."baseCurrencyId",
	fr."currencyName",
	fr."baseCurrencyName",
    fr."userTeamId",
    us."teamId",
    us."name" AS "teamName",
    us."userId",
    u.email,
    u.baned,
    u.created,
    u."lastLogin",
    u.fullname,
    us."sessionId",
    fr."tenorId",
    t.tenor
   FROM ((("FwdRateView" fr
     JOIN "UserTeamDetails" us ON ((fr."userTeamId" = us.id)))
     JOIN "User" u ON ((us."userId" = u.id)))
     JOIN "Tenor" t ON ((fr."tenorId" = t.id)))
  WHERE (fr.id IN ( SELECT min(fr_1.id) AS min
           FROM "FwdRateView" fr_1
           JOIN "UserTeam" us ON (fr_1."userTeamId" = us."id")
          GROUP BY us."teamId", fr_1."sessionCurrencyId", fr_1."tenorId"));

CREATE OR REPLACE VIEW public."FwdLastQuotation" AS  SELECT m.id,
    m.bid,
    m.ask,
    m."vDeposit",
    m."vLoan",
    m."cvDeposit",
    m."cvLoan",
    m.buy,
    m.sell,
	m."sessionCurrencyId",
    m."currencyId",
	m."baseCurrencyId",
	m."currencyName",
	m."baseCurrencyName",
    m."userTeamId",
    us."userId",
    u.email,
    u.baned,
    u.created,
    u."lastLogin",
    u.fullname,
    us."sessionId",
    m."tenorId",
    t.tenor
   FROM ("FwdRateView" m
     JOIN "UserTeamDetails" us ON ((m."userTeamId" = us.id)))
     JOIN "User" u ON ((us."userId" = u.id))
     JOIN "Tenor" t ON ((m."tenorId" = t.id))
  WHERE (m.id IN ( SELECT max(m_1.id) AS max
           FROM "FwdRateView" m_1
          GROUP BY m_1."userTeamId", m_1."sessionCurrencyId", m_1."tenorId"));

CREATE OR REPLACE VIEW public."FwdMarketRate" AS  SELECT m.id,
    m.bid,
    m.ask,
    m.buy,
    m.sell,
    m."vDeposit",
    m."vLoan",
    m."cvDeposit",
    m."cvLoan",
	m."sessionCurrencyId",
    m."currencyId",
	m."baseCurrencyId",
	m."currencyName",
	m."baseCurrencyName",
    m."userTeamId",
    us."userId",
    u.email,
    u.baned,
    u.created,
    u."lastLogin",
    u.fullname,
    us."sessionId",
    m."tenorId",
    t.tenor
   FROM "FwdRateView" m
     JOIN "UserTeamDetails" us ON (m."userTeamId" = us.id)
     JOIN "User" u ON (us."userId" = u.id)
     JOIN "Tenor" t ON (m."tenorId" = t.id)
     JOIN "SocketToken" st ON (us.id = st."userId")
  WHERE (m.id IN ( SELECT max(m_1.id) AS max
           FROM "FwdRateView" m_1
          GROUP BY m_1."userTeamId", m_1."sessionCurrencyId", m_1."tenorId"));

-- begin change
CREATE OR REPLACE VIEW public."FwdTeamMarketRate" AS  SELECT m.id,
    m.bid,
    m.ask,
    m.buy,
    m.sell,
    m."vDeposit",
    m."vLoan",
    m."cvDeposit",
    m."cvLoan",
	m."sessionCurrencyId",
    m."currencyId",
	m."baseCurrencyId",
	m."currencyName",
	m."baseCurrencyName",
    m."userTeamId",
    us."userId",
    us."teamId",
    us.name AS "teamName",
    u.email,
    u.baned,
    u.created,
    u."lastLogin",
    u.fullname,
    us."sessionId",
    m."tenorId",
    t.tenor
   FROM "FwdRateView" m
     JOIN "UserTeamDetails" us ON (m."userTeamId" = us.id)
     JOIN "User" u ON (us."userId" = u.id)
     JOIN "Tenor" t ON (m."tenorId" = t.id)
     JOIN "SocketToken" st ON (us.id = st."userId")
  WHERE (m.id IN ( SELECT max(m_1.id) AS max
           FROM "FwdRateView" m_1
           JOIN "UserTeam" us_1 ON ((m_1."userTeamId" = us_1.id))
          GROUP BY us_1."teamId", m_1."sessionCurrencyId", m_1."tenorId"));
-- end change
  

CREATE OR REPLACE VIEW public."FwdBestRateHistory" AS  SELECT bf.id,
    fr.id AS "fwdRateId",
    fr.bid,
    fr.ask,
    fr."tenorId",
	fr."sessionCurrencyId",
    fr."currencyId",
	fr."baseCurrencyId",
	fr."currencyName",
	fr."baseCurrencyName",
    fr."userTeamId",
    us."teamId",
    us."name" AS "teamName",
    us."userId",
    bf.type,
    us."sessionId"
   FROM (("FwdMarketRate" fr
     RIGHT JOIN "BestFwdRate" bf ON ((fr.id = bf."fwdRateId")))
     JOIN "UserTeamDetails" us ON ((fr."userTeamId" = us.id)));

-- begin change
CREATE OR REPLACE VIEW public."FwdTeamBestRateHistory" AS  SELECT bf.id,
    fr.id AS "fwdRateId",
    fr.bid,
    fr.ask,
    fr."tenorId",
	fr."sessionCurrencyId",
    fr."currencyId",
	fr."baseCurrencyId",
	fr."currencyName",
	fr."baseCurrencyName",
    fr."userTeamId",
    us."teamId",
    us."name" AS "teamName",
    us."userId",
    bf.type,
    us."sessionId"
   FROM (("FwdTeamMarketRate" fr
     RIGHT JOIN "BestFwdRate" bf ON ((fr.id = bf."fwdRateId")))
     JOIN "UserTeamDetails" us ON ((fr."userTeamId" = us.id)));
-- end change


CREATE OR REPLACE VIEW public."FwdBestMarketRate" AS  SELECT bmr."fwdRateId" AS id,
    bmr.id AS "bestFwdId",
    bmr.bid,
    bmr.ask,
    bmr.type,
    us."teamId",
    us."name" AS "teamName",
    us."userId",
    u.email,
    u.baned,
    u.created,
    u."lastLogin",
    bmr."userTeamId",
    us."sessionId",
	bmr."sessionCurrencyId",
    bmr."currencyId",
	bmr."baseCurrencyId",
	bmr."currencyName",
	bmr."baseCurrencyName",
    bmr."tenorId",
    t.tenor,
    u.fullname
   FROM (((("FwdBestRateHistory" bmr
     LEFT JOIN "Tenor" t ON (bmr."tenorId" = t.id))
     LEFT JOIN "UserTeamDetails" us ON (bmr."userTeamId" = us.id))
     JOIN "User" u ON (us."userId" = u.id)))
  WHERE (bmr.id IN ( SELECT max("FwdBestRateHistory".id) AS max
           FROM ("FwdBestRateHistory"
             JOIN "SocketToken" st ON (("FwdBestRateHistory"."userTeamId" = st."userId")))
          GROUP BY "FwdBestRateHistory".type, "FwdBestRateHistory"."sessionId", "FwdBestRateHistory"."sessionCurrencyId", "FwdBestRateHistory"."tenorId"));

-- begin change
CREATE OR REPLACE VIEW public."FwdTeamBestMarketRate" AS  SELECT bmr."fwdRateId" AS id,
    bmr.id AS "bestFwdId",
    bmr.bid,
    bmr.ask,
    bmr.type,
    us."teamId",
    us."name" AS "teamName",
    us."userId",
    u.email,
    u.baned,
    u.created,
    u."lastLogin",
    bmr."userTeamId",
    us."sessionId",
	bmr."sessionCurrencyId",
    bmr."currencyId",
	bmr."baseCurrencyId",
	bmr."currencyName",
	bmr."baseCurrencyName",
    bmr."tenorId",
    t.tenor,
    u.fullname
   FROM (((("FwdTeamBestRateHistory" bmr
     LEFT JOIN "Tenor" t ON (bmr."tenorId" = t.id))
     LEFT JOIN "UserTeamDetails" us ON (bmr."userTeamId" = us.id))
     JOIN "User" u ON (us."userId" = u.id)))
  WHERE (bmr.id IN ( SELECT max("FwdTeamBestRateHistory".id) AS max
           FROM ("FwdTeamBestRateHistory"
             JOIN "SocketToken" st ON (("FwdTeamBestRateHistory"."userTeamId" = st."userId")))
          GROUP BY "FwdTeamBestRateHistory".type, "FwdTeamBestRateHistory"."sessionId", "FwdTeamBestRateHistory"."sessionCurrencyId", "FwdTeamBestRateHistory"."tenorId"));
-- end change

CREATE OR REPLACE VIEW public."ForwardCorporateDealView" AS  SELECT fcd.id,
    fcd.spot,
    fcd.deposit,
    fcd.loan,
    forward_formula(fcd.spot, fcd.deposit, fcd.loan, (t.tenor)::double precision) AS price,
    fcd."dealerId",
    us."teamId",
    us."name" AS "teamName",
    fcd."corporateId"
   FROM (("ForwardCorporateDeal" fcd
     JOIN "UserTeamDetails" us ON ((fcd."dealerId" = us.id))
     JOIN "ForwardCorporate" fc ON ((fcd."corporateId" = fc.id)))
     JOIN "Tenor" t ON ((fc."tenorId" = t.id)));

-- begin change  
CREATE OR REPLACE VIEW public."TeamNegotiateFwd" AS  SELECT
    nf.id,
    nf.amount,
    nf.buy,
    nf.sell,
    nf."vDeposit",
    nf."vLoan",
    nf."cvDeposit",
    nf."cvLoan",
    nf.notify,
    nf.finished,
    nf."sessionCurrencyId",
    nf."recipientId",
    us."teamId" AS "recipientTeamId",
    t1.name AS "recipientTeamName",
    nf."senderId",
    uss."teamId" AS "senderTeamId",
    t2.name AS "senderTeamName",
    sc."sessionId",
    sc."currencyId",
    scv."currencyName",
    sc."baseCurrencyId",
    scv."baseCurrencyName",
    nf."transactionId",
    nf."tenorId",
    t.tenor
   FROM "NegotiateForward" nf
    JOIN "UserTeam" us ON (nf."recipientId" = us."id")
    JOIN "SessionCurrency" sc ON (nf."sessionCurrencyId" = sc.id)
    JOIN "SessionCurrencyView" scv ON (sc.id=scv.id)
    JOIN "Team" t1 ON (us."teamId" = t1.id)
    JOIN "UserTeam" uss ON (nf."senderId" = uss."id")
    JOIN "Team" t2 ON (uss."teamId" = t2.id)
    JOIN "Tenor" t ON (nf."tenorId" = t.id);
-- end change

-- begin change
CREATE OR REPLACE VIEW public."FwdTeamLastQuotation" AS  SELECT m.id,
    m.bid,
    m.ask,
    m."vDeposit",
    m."vLoan",
    m."cvDeposit",
    m."cvLoan",
    m.buy,
    m.sell,
	m."sessionCurrencyId",
    m."currencyId",
	m."baseCurrencyId",
	m."currencyName",
	m."baseCurrencyName",
    m."userTeamId",
    us."userId",
    us."teamId",
    us."name" AS "teamName",
    u.fullname,
    us."sessionId",
    m."tenorId",
    t.tenor
   FROM ("FwdRateView" m
     JOIN "UserTeamDetails" us ON ((m."userTeamId" = us.id)))
     JOIN "User" u ON ((us."userId" = u.id))
     JOIN "Tenor" t ON ((m."tenorId" = t.id))
  WHERE (m.id IN ( SELECT max(m_1.id) AS max
           FROM "FwdRateView" m_1
           JOIN "UserTeam" us_1 on ((m_1."userTeamId" = us_1.id))
          GROUP BY us_1."teamId", m_1."sessionCurrencyId", m_1."tenorId"));

-- end change


-- begin change
CREATE OR REPLACE VIEW public."GeneralFwdQuotation" AS
    SELECT m.id,
    m.buy,
    m.sell,
    m."vDeposit",
    m."vLoan",
    m."cvDeposit",
    m."cvLoan",
    m."userTeamId",
    m."tenorId",
    ut."userId",
    ut."teamId",
    t.name,
    u.email,
    u.baned,
    u.created,
    u.fullname,
    u."lastLogin",
    m."sessionCurrencyId",
    sc."currencyId",
    sc."baseCurrencyId",
    sc."currencyName",
    sc."baseCurrencyName",
    t."sessionId",
    m.date 
FROM "FwdRate" m
JOIN "UserTeam" ut ON (m."userTeamId" = ut.id)    
JOIN "Team" t ON (ut."teamId" = t.id)   
JOIN "User" u ON (ut."userId" = u.id)
JOIN "SessionCurrencyView" sc ON (m."sessionCurrencyId" = sc.id);   
-- end change

CREATE OR REPLACE VIEW public."FwdFullMarketRate" AS  SELECT m.id,
    m.bid,
    m.ask,
	m."sessionCurrencyId",
    m."currencyId",
	m."baseCurrencyId",
	m."currencyName",
	m."baseCurrencyName",
    m."userTeamId",
    us."teamId",
    us."name" AS "teamName",
    us."userId",
    u.email,
    u.baned,
    u.created,
    u."lastLogin",
    u.fullname,
    us."sessionId",
    m."tenorId",
    t.tenor
   FROM ((("FwdRateView" m
     JOIN "UserTeamDetails" us ON ((m."userTeamId" = us.id)))
     JOIN "User" u ON ((us."userId" = u.id)))
     JOIN "Tenor" t ON ((m."tenorId" = t.id)));


CREATE OR REPLACE VIEW public."FwdBestDealers" AS  SELECT a.id,
    a.amount,
    a.finished,
    a."transactionId",
    a.spot,
    a.deposit,
    a.loan,
    COALESCE(a.price, (0)::double precision) AS price,
    COALESCE(a."dealerId", 0) AS "dealerId",
    COALESCE(a."teamId", 0) AS "teamId",
    COALESCE(a."teamName", '') AS "teamName",
    a."time",
    a.type,
    a."tenorId",
	a."sessionCurrencyId",
	a."currencyId",
	a."baseCurrencyId",
	a."currencyName",
	a."baseCurrencyName",
    a."sessionId", 
    a."pnlStatic"
   FROM ( SELECT c.id,
            c.amount,
            c.finished,
            c."transactionId",
            c."pnlStatic",
            c."tenorId",
            c."sessionId",
		  	c."sessionCurrencyId",
            sc."currencyId",
		 	sc."baseCurrencyId",
		 	sc."currencyName",
		 	sc."baseCurrencyName",
            cd.price,
            cd.spot,
            cd.deposit,
            cd.loan,
            cd."dealerId",
            cd."teamId",
            cd."teamName",
            t."time",
            t.type,
            cd.id AS "dealId"
           FROM "ForwardCorporate" c
             LEFT JOIN ( SELECT "ForwardCorporateDealView".id,
                    "ForwardCorporateDealView".spot,
                    "ForwardCorporateDealView".deposit,
                    "ForwardCorporateDealView".loan,
                    "ForwardCorporateDealView".price,
                    "ForwardCorporateDealView"."dealerId",
                    u."teamId" AS "teamId",
                    u."name" AS "teamName",
                    "ForwardCorporateDealView"."corporateId"
                   FROM "ForwardCorporateDealView"
                   JOIN "UserTeamDetails" u ON ("ForwardCorporateDealView"."dealerId" = u.id)
                  WHERE ("ForwardCorporateDealView".id IN ( SELECT max(a_1.id) AS id
                           FROM ("ForwardCorporateDealView" a_1
                             JOIN ( SELECT min("ForwardCorporateDealView_1".price) AS prices,
                                    "ForwardCorporateDealView_1"."corporateId"
                                   FROM "ForwardCorporateDealView" "ForwardCorporateDealView_1"
                                  GROUP BY "ForwardCorporateDealView_1"."corporateId") b_1 ON ((a_1.price = b_1.prices)))
                          GROUP BY a_1."corporateId"))) cd ON ((c.id = cd."corporateId"))
             JOIN "FwdTransaction" t ON (t.id = c."transactionId")
		 	 JOIN "SessionCurrencyView" sc ON (c."sessionCurrencyId" = sc.id) 
          WHERE (t.type = true)) a
UNION
 SELECT a.id,
    a.amount,
    a.finished,
    a."transactionId",
    a.spot,
    a.deposit,
    a.loan,
    COALESCE(a.price, (0)::double precision) AS price,
    COALESCE(a."dealerId", 0) AS "dealerId",
    COALESCE(a."teamId", 0) AS "teamId",
    COALESCE(a."teamName", '') AS "teamName",
    a."time",
    a.type,
    a."tenorId",
	a."sessionCurrencyId",
	a."currencyId",
	a."baseCurrencyId",
	a."currencyName",
	a."baseCurrencyName",
    a."sessionId",
    a."pnlStatic"
   FROM ( SELECT c.id,
            c.amount,
            c.finished,
            c."transactionId",
            c."pnlStatic",
            c."tenorId",
            c."sessionId",
		  	c."sessionCurrencyId",
            sc."currencyId",
		 	sc."baseCurrencyId",
		 	sc."currencyName",
		 	sc."baseCurrencyName",
            cd.price,
            cd.spot,
            cd.deposit,
            cd.loan,
            cd."dealerId",
            cd."teamId",
            cd."teamName",
            t."time",
            t.type,
            cd.id AS "dealId"
           FROM ("ForwardCorporate" c
             LEFT JOIN ( SELECT "ForwardCorporateDealView".id,
                    "ForwardCorporateDealView".spot,
                    "ForwardCorporateDealView".deposit,
                    "ForwardCorporateDealView".loan,
                    "ForwardCorporateDealView".price,
                    "ForwardCorporateDealView"."dealerId",
                    u."teamId" AS "teamId",
                    u."name" AS "teamName",
                    "ForwardCorporateDealView"."corporateId"
                   FROM "ForwardCorporateDealView"
                   JOIN "UserTeamDetails" u ON ("ForwardCorporateDealView"."dealerId" = u.id)
                  WHERE ("ForwardCorporateDealView".id IN ( SELECT max(a_1.id) AS id
                           FROM ("ForwardCorporateDealView" a_1
                             JOIN ( SELECT max("ForwardCorporateDealView_1".price) AS prices,
                                    "ForwardCorporateDealView_1"."corporateId"
                                   FROM "ForwardCorporateDealView" "ForwardCorporateDealView_1"
                                  GROUP BY "ForwardCorporateDealView_1"."corporateId") b_1 ON ((a_1.price = b_1.prices)))
                          GROUP BY a_1."corporateId"))) cd ON ((c.id = cd."corporateId")))
             JOIN "FwdTransaction" t ON (t.id = c."transactionId")
		 	 JOIN "SessionCurrencyView" sc ON (c."sessionCurrencyId" = sc.id) 
          WHERE (t.type = false)) a;

-- begin change
CREATE OR REPLACE VIEW "FairValue"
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
             JOIN "SpotBestMarketRate" bmr ON (((mmkt."currencyId" = bmr."currencyId") AND (mmkt."sessionId" = bmr."sessionId"))))
             JOIN "MmkBestMarketRate" mmkd ON (((bmr."baseCurrencyId" = mmkd."currencyId") AND (mmkt."sessionId" = mmkd."sessionId") AND (mmkt."tenorId" = mmkd."tenorId"))))
          WHERE ((bmr.type = true) AND (mmkd.type = true) AND (mmkt.type = false))) ask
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
             JOIN "SpotBestMarketRate" bmr ON (((mmkt."currencyId" = bmr."currencyId") AND (mmkt."sessionId" = bmr."sessionId"))))
             JOIN "MmkBestMarketRate" mmkd ON (((bmr."baseCurrencyId" = mmkd."currencyId") AND (mmkt."sessionId" = mmkd."sessionId") AND (mmkt."tenorId" = mmkd."tenorId"))))
          WHERE ((bmr.type = false) AND (mmkd.type = false) AND (mmkt.type = true))) bid ON (((ask."sessionId" = bid."sessionId") AND (ask."sessionCurrencyId" = bid."sessionCurrencyId") AND (ask."tenorId" = bid."tenorId")))));
-- end change

CREATE OR REPLACE VIEW "FwdBlotter" AS 
    SELECT t.id,
    t.type AS action,
    fr.buy,
    fr.sell,
    fr."vDeposit",
    fr."vLoan",
    fr."cvDeposit",
    fr."cvLoan",
    fr.bid,
    fr.ask,
    s.direct AS amount,
    df."recipientId",
    us."teamId" AS "recipientTeamId",
    us."name" AS "recipientTeamName",
    u1.fullname AS "fullnameRecipient",
    fr."userTeamId" AS "senderId",
    uus."teamId" AS "senderTeamId",
    uus."name" AS "senderTeamName",
    u2.fullname AS "fullnameSender",
    fr."tenorId",
    tn.tenor,
    true AS finished,
    'DIRECT'::text AS market,
	fr."sessionCurrencyId",
	fr."currencyId",
	fr."baseCurrencyId",
	fr."currencyName",
	fr."baseCurrencyName",
    t."time",
    fr."sessionId",
        CASE
            WHEN ((h."mmkTransactionDepositId" IS NULL) OR (h."mmkTransactionLoanId" IS NULL) OR (h."spotTransactionId" IS NULL)) THEN false
            ELSE true
        END AS "isHedged",
        CASE
            WHEN (h."mmkTransactionDepositId" IS NULL) THEN false
            ELSE true
        END AS "isDeposit",
        CASE
            WHEN (h."mmkTransactionLoanId" IS NULL) THEN false
            ELSE true
        END AS "isLoan",
        CASE
            WHEN (h."spotTransactionId" IS NULL) THEN false
            ELSE true
        END AS "isSpot",
    h.id AS "hedgedId",
    df."pnlStatic"
   FROM "DirectForward" df
     JOIN "FwdTransaction" t ON (df."transactionId" = t.id)
     JOIN "FwdRateView" fr ON (df."fwdRateId" = fr.id)
     JOIN "Tenor" tn ON (fr."tenorId" = tn.id)
     JOIN "UserTeamDetails" us ON (df."recipientId" = us.id)
     JOIN "Session" s ON (us."sessionId" = s.id)
     JOIN "User" u1 ON (us."userId" = u1.id)
     JOIN "UserTeamDetails" uus ON (fr."userTeamId" = uus.id)
     JOIN "User" u2 ON (uus."userId" = u2.id)
     LEFT JOIN "Hedged" h ON (t.id = h."transactionId")
UNION
 SELECT t.id,
    t.type AS action,
    nf.buy,
    nf.sell,
    nf."vDeposit",
    nf."vLoan",
    nf."cvDeposit",
    nf."cvLoan",
    forward_formula(nf.buy, nf."vLoan", nf."cvDeposit", (tn.tenor)::double precision) AS bid,
    forward_formula(nf.sell, nf."vDeposit", nf."cvLoan", (tn.tenor)::double precision) AS ask,
    nf.amount,
    nf."recipientId",
    us."teamId" AS "recipientTeamId",
    us."name" AS "recipientTeamName",
    u1.fullname AS "fullnameRecipient",
    nf."senderId",
    uus."teamId" AS "senderTeamId",
    uus."name" AS "senderTeamName",
    u2.fullname AS "fullnameSender",
    nf."tenorId",
    tn.tenor,
    nf.finished,
    'NEGOTIATE'::text AS market,
	nf."sessionCurrencyId",
	sc."currencyId",
	sc."baseCurrencyId",
	sc."currencyName",
	sc."baseCurrencyName",
    t."time",
    us."sessionId",
        CASE
            WHEN ((h."mmkTransactionDepositId" IS NULL) OR (h."mmkTransactionLoanId" IS NULL) OR (h."spotTransactionId" IS NULL)) THEN false
            ELSE true
        END AS "isHedged",
        CASE
            WHEN (h."mmkTransactionDepositId" IS NULL) THEN false
            ELSE true
        END AS "isDeposit",
        CASE
            WHEN (h."mmkTransactionLoanId" IS NULL) THEN false
            ELSE true
        END AS "isLoan",
        CASE
            WHEN (h."spotTransactionId" IS NULL) THEN false
            ELSE true
        END AS "isSpot",
    h.id AS "hedgedId",
    nf."pnlStatic"
   FROM "FwdTransaction" t
     JOIN "NegotiateForward" nf ON (t.id = nf."transactionId")
     JOIN "Tenor" tn ON (nf."tenorId" = tn.id)
     JOIN "SessionCurrencyView" sc ON (nf."sessionCurrencyId" = sc.id)
     JOIN "UserTeamDetails" us ON (nf."recipientId" = us.id)
     JOIN "User" u1 ON (us."userId" = u1.id)
     JOIN "UserTeamDetails" uus ON (nf."senderId" = uus.id)
     JOIN "User" u2 ON (uus."userId" = u2.id)
     LEFT JOIN "Hedged" h ON (t.id = h."transactionId")
  WHERE (t.type IS NOT NULL)
UNION
 SELECT t.id,
    t.type AS action,
        CASE
            WHEN (t.type IS FALSE) THEN fcb.price
            ELSE NULL::double precision
        END AS buy,
        CASE
            WHEN (t.type IS TRUE) THEN fcb.price
            ELSE NULL::double precision
        END AS sell,
        CASE
            WHEN (t.type IS FALSE) THEN fcb.deposit
            ELSE NULL::double precision
        END AS "vDeposit",
        CASE
            WHEN (t.type IS TRUE) THEN fcb.deposit
            ELSE NULL::double precision
        END AS "vLoan",
        CASE
            WHEN (t.type IS TRUE) THEN fcb.loan
            ELSE NULL::double precision
        END AS "cvDeposit",
        CASE
            WHEN (t.type IS FALSE) THEN fcb.loan
            ELSE NULL::double precision
        END AS "cvLoan",
        CASE
            WHEN (t.type IS TRUE) THEN fcb.price
            ELSE NULL::double precision
        END AS bid,
        CASE
            WHEN (t.type IS FALSE) THEN fcb.price
            ELSE NULL::double precision
        END AS ask,
    fcb.amount,
    fcb."dealerId" AS "recipientId",
    us."teamId" AS "recipientTeamId",
    us."name" AS "recipientTeamName",
    u1.fullname AS "fullnameRecipient",
    '-1'::integer AS "senderId",
    '-1'::integer AS "senderTeamId",
    '-1'::text AS "senderTeamName",
    'Corporate'::text AS "fullnameSender",
    fcb."tenorId",
    tn.tenor,
    fcb.finished,
    'CORPORATE'::text AS market,
	fcb."sessionCurrencyId",
	fcb."currencyId",
	fcb."baseCurrencyId",
	fcb."currencyName",
	fcb."baseCurrencyName",
    t."time",
    us."sessionId",
        CASE
            WHEN ((h."mmkTransactionDepositId" IS NULL) OR (h."mmkTransactionLoanId" IS NULL) OR (h."spotTransactionId" IS NULL)) THEN false
            ELSE true
        END AS "isHedged",
        CASE
            WHEN (h."mmkTransactionDepositId" IS NULL) THEN false
            ELSE true
        END AS "isDeposit",
        CASE
            WHEN (h."mmkTransactionLoanId" IS NULL) THEN false
            ELSE true
        END AS "isLoan",
        CASE
            WHEN (h."spotTransactionId" IS NULL) THEN false
            ELSE true
        END AS "isSpot",
    h.id AS "hedgedId",
    fcb."pnlStatic"
   FROM "FwdTransaction" t
     JOIN "FwdBestDealers" fcb ON (t.id = fcb."transactionId")
     JOIN "Tenor" tn ON (fcb."tenorId" = tn.id)
     JOIN "UserTeamDetails" us ON (fcb."dealerId" = us.id)
     JOIN "User" u1 ON (us."userId" = u1.id)
     LEFT JOIN "Hedged" h ON (t.id = h."transactionId");

CREATE OR REPLACE VIEW public."FwdUserBlotter" AS  SELECT mb.id,
    us.id AS "usId",
    mb.market,
    mb."senderId",
    mb."senderTeamId",
    mb."senderTeamName",
    mb."recipientId",
    mb."recipientTeamId",
    mb."recipientTeamName",
    CASE
        WHEN mb.action THEN mb.ask
        ELSE mb.bid
    END AS price,
    CASE
        WHEN (us.id = mb."senderId") THEN (NOT mb.action)
        ELSE mb.action
    END AS action,
    mb.amount,
	mb."sessionCurrencyId",
	mb."currencyId",
	mb."baseCurrencyId",
	mb."currencyName",
	mb."baseCurrencyName",
    mb."tenorId"
   FROM ("UserTeamDetails" us
     JOIN "FwdBlotter" mb ON (((us.id = mb."recipientId") OR (us.id = mb."senderId"))));

CREATE OR REPLACE VIEW public."FwdLastSessionRate" AS  SELECT row_number() OVER () AS id,
    forward_formula(sp.rate, mc1.rate, mc2.rate, (t.tenor)::double precision) AS rate,
    mc2.rate AS "vRate",
    mc1.rate AS "cvRate",
    sp.state,
    mc1."sessionId",
    sp."sessionCurrencyId",
    sp."baseCurrencyId",
    mc1."currencyId",
    mc1."tenorId",
    now() AS date
   FROM ("MmkLastSessionRate" mc1
     JOIN "Session" s ON (s.id = mc1."sessionId")
     JOIN "Tenor" t ON (mc1."tenorId" = t.id))
     JOIN "SpotLastSessionRate" sp ON ((mc1."currencyId" = sp."currencyId") AND (mc1."sessionId" = sp."sessionId"))
     JOIN "MmkLastSessionRate" mc2 ON ((mc2."currencyId" = sp."baseCurrencyId") AND (mc1."sessionId" = mc2."sessionId") AND (mc1."tenorId" = mc2."tenorId"));

CREATE OR REPLACE VIEW public."FwdCentralRate" AS  
    SELECT forward_formula(sp.buy, mc1.deposit, mc2.loan, (t.tenor)::double precision) AS bid,
    forward_formula(sp.sell, mc1.loan, mc2.deposit, (t.tenor)::double precision) AS ask,
    mc1."sessionId",
	sp."sessionCurrencyId",
    mc1."currencyId",
    mc1."tenorId"
   FROM "MmkCentralRate" mc1
     JOIN "Session" s ON (s.id = mc1."sessionId")
     JOIN "Tenor" t ON (mc1."tenorId" = t.id)
     JOIN "SpotCentralRate" sp ON ((mc1."currencyId" = sp."currencyId") AND (mc1."sessionId" = sp."sessionId"))
     JOIN "MmkCentralRate" mc2 ON ((mc2."currencyId" = sp."baseCurrencyId") AND (mc1."sessionId" = mc2."sessionId") AND (mc1."tenorId" = mc2."tenorId"));

-- Begin change -> Add FwdUserScoreView
-- CREATE OR REPLACE VIEW public."FwdUserScoreView" AS  
-- WITH cte1 AS (
--     SELECT
--         a."avgAsk",
--         a."avgBid",
--         a."staticPnl",
--         a."askCount",
--         a."bidCount",
--         a."amount",
--         sc."currencyId",
--         a."userTeamId",
--         utd."teamId",
--         utd."name" AS "teamName",
--         sc."baseCurrencyId",
--         s."defaultCurrencyId"
--     FROM "FwdUserScore" a
--     JOIN "UserTeamDetails" utd ON a."userTeamId" = utd.id
--     JOIN "SessionCurrency" sc ON a."sessionCurrencyId" = sc."id"
--     JOIN "Session" s ON sc."sessionId" = s.id
--     WHERE sc."baseCurrencyId" <> s."defaultCurrencyId"
-- ),
-- cte2 AS (
--     SELECT
--         (a."avgAsk" *  scr."ask") AS "avgAsk",
--         (a."avgBid" *  scr."bid") AS "avgBid",
--         (a."staticPnl" *  ((scr."ask" + scr."bid")/2)) AS "staticPnl",
--         a."askCount",
--         a."bidCount",
--         a."amount",
--         ct."currencyId",
--         a."userTeamId",
--         ct."teamId",
--         ct."teamName"
--     FROM "FwdUserScore" a
--     JOIN "SessionCurrency" sc ON a."sessionCurrencyId" = sc."id"
--     JOIN "Session" s ON sc."sessionId" = s.id
--     JOIN "cte1" ct ON a."userTeamId" = ct."userTeamId"
--     JOIN "FwdCentralRate" scr ON (ct."currencyId"=scr."currencyId")
--     WHERE (sc."baseCurrencyId" = s."defaultCurrencyId" AND sc."currencyId" = ct."baseCurrencyId")
-- )
-- SELECT
--     AVG((a."avgAsk" + COALESCE(cte2."avgAsk", 0)) / (1 + CASE WHEN cte2."avgAsk" IS NOT NULL THEN 1 ELSE 0 END)) AS "avgAsk",
--     AVG((a."avgBid" + COALESCE(cte2."avgBid", 0)) / (1 + CASE WHEN cte2."avgBid" IS NOT NULL THEN 1 ELSE 0 END)) AS "avgBid",
--     SUM(a."staticPnl" + COALESCE(cte2."staticPnl", 0)) AS "staticPnl",
--     SUM(a."askCount" + COALESCE(cte2."askCount", 0)) AS "askCount",
--     SUM(a."bidCount" + COALESCE(cte2."bidCount", 0)) AS "bidCount",
--     SUM(a."amount" + COALESCE(cte2."amount", 0))::INT AS "amount",
--     sc."currencyId",
--     cte2."teamId",
--     cte2."teamName",
--     a."userTeamId"
-- FROM "FwdUserScore" a
-- JOIN "SessionCurrency" sc ON a."sessionCurrencyId" = sc."id"
-- JOIN "Session" s ON sc."sessionId" = s.id
-- LEFT JOIN cte2 ON a."userTeamId" = cte2."userTeamId" AND sc."currencyId" = cte2."currencyId"
-- GROUP BY cte2."teamId", cte2."teamName",sc."currencyId", a."userTeamId";
-- End Change

-- Begin Change
CREATE VIEW "FwdUserScoreView" AS
    SELECT
        a."id",
        a."avgAsk",
        a."avgBid",
        a."staticPnl",
        a."askCount",
        a."bidCount",
        a."amount",
        a."tenorId",
        sc."id" AS "sessionCurrencyId",
        sc."currencyId",
        a."userTeamId",
        utd."teamId",
        s.id AS "sessionId",
        utd."name" AS "teamName",
        sc."baseCurrencyId",
        s."defaultCurrencyId"
    FROM "FwdUserScore" a
    JOIN "UserTeamDetails" utd ON a."userTeamId" = utd.id
    JOIN "SessionCurrency" sc ON a."sessionCurrencyId" = sc."id"
    JOIN "Session" s ON sc."sessionId" = s.id
    WHERE sc."baseCurrencyId" = s."defaultCurrencyId"
UNION
SELECT 
    sus."id",
    (sus2."avgAsk" / sus1."avgBid") AS "avgAsk",
    (sus2."avgBid" / sus1."avgAsk") AS "avgBid",
	sus."staticPnl",
	sus."askCount",
	sus."bidCount",
	sus.amount,
    sus."tenorId",
    sus."id" AS "sessionCurrencyId",
    sc."currencyId",
    sus."userTeamId",
    utd."teamId",
    s.id AS "sessionId",
    utd."name" AS "teamName",
    sc."baseCurrencyId",
    s."defaultCurrencyId"
FROM "FwdUserScore" sus
JOIN "UserTeamDetails" utd ON (sus."userTeamId"=utd."id")
JOIN "SessionCurrency" sc ON (sus."sessionCurrencyId"=sc.id)
JOIN "Session" s ON (sc."sessionId"=s.id)
JOIN "SessionCurrency" sc1 ON (sc1."currencyId" = sc."baseCurrencyId" AND sc1."baseCurrencyId" = s."defaultCurrencyId" AND sc1."sessionId" = sc."sessionId")
JOIN "FwdUserScore" sus1 ON sus1."sessionCurrencyId" = sc1.id AND sus1."userTeamId" = sus."userTeamId" AND sus1."tenorId" = sus."tenorId"
JOIN "SessionCurrency" sc2 ON (sc2."currencyId" = sc."currencyId" AND sc2."baseCurrencyId" = s."defaultCurrencyId" AND sc2."sessionId" = sc."sessionId")
JOIN "FwdUserScore" sus2 ON sus2."sessionCurrencyId" = sc2.id AND sus2."userTeamId" = sus."userTeamId" AND sus2."tenorId" = sus."tenorId"
WHERE sc."baseCurrencyId" != s."defaultCurrencyId";
-- End Change

CREATE OR REPLACE VIEW public."FwdFullUserDynamicView" AS  SELECT a."userTeamId" AS "usId",
    (s."startedPos" + (a.amount)::double precision) AS amount,
    a."avgBid",
    a."avgAsk",
    s.id AS "sessionId",
    us."teamId",
    us."name" AS "teamName",
	sc.id AS "sessionCurrencyId",
    sc."currencyId",
	sc."baseCurrencyId",
	sc."currencyName",
	sc."baseCurrencyName",
    a."tenorId"
   FROM ("FwdUserScore" a
     JOIN "UserTeamDetails" us ON (us.id = a."userTeamId")
     JOIN "Session" s ON (us."sessionId" = s.id)
     JOIN "SessionCurrencyView" sc ON (a."sessionCurrencyId" = sc.id) AND (sc."sessionId"=s.id));

CREATE OR REPLACE VIEW public."FwdDynamicRate" AS  SELECT fd."usId",
    CASE
        WHEN ((fd.amount > (0)::double precision) AND (fd."avgAsk" > (0)::double precision)) THEN (fd.amount * (sc.bid - fd."avgAsk"))
        WHEN ((fd.amount < (0)::double precision) AND (fd."avgBid" > (0)::double precision)) THEN (fd.amount * (fd."avgBid" - sc.ask))
        ELSE (0)::double precision
    END AS "dynamicPnl",
    sc."sessionId",
    sc."sessionCurrencyId",
    sc."tenorId",
    fd."teamId",
    fd."teamName",
    fd.amount
   FROM ("FwdFullUserDynamicView" fd
     JOIN "FwdCentralRate" sc ON ((fd."sessionId" = sc."sessionId") AND (fd."sessionCurrencyId" = sc."sessionCurrencyId") AND (fd."tenorId" = sc."tenorId"))
     JOIN "SessionCurrencyView" scv ON (sc."sessionCurrencyId"=scv.id)
	 JOIN "Session" s ON (scv."sessionId"=s.id));


CREATE OR REPLACE VIEW public."FwdActiveMarketRate" AS  SELECT m.id,
    m.ask,
    m.bid,
	m."sessionCurrencyId",
    m."currencyId",
	m."baseCurrencyId",
	m."currencyName",
	m."baseCurrencyName",
    m."userTeamId",
    m."userId",
    m.email,
    m.baned,
    m.created,
    m."lastLogin",
    m.fullname,
    m."sessionId",
    m."tenorId"
   FROM ("FwdMarketRate" m
     JOIN "SocketToken" s ON ((m."userTeamId" = s."userId")));

-- begin change
CREATE OR REPLACE VIEW public."FwdTeamActiveMarketRate" AS  SELECT m.id,
    m.ask,
    m.bid,
	m."sessionCurrencyId",
    m."currencyId",
	m."baseCurrencyId",
	m."currencyName",
	m."baseCurrencyName",
    m."userTeamId",
    m."userId",
    m."teamId",
    m."teamName",
    m.email,
    m.baned,
    m.created,
    m."lastLogin",
    m.fullname,
    m."sessionId",
    m."tenorId"
   FROM ("FwdTeamMarketRate" m
     JOIN "SocketToken" s ON ((m."userTeamId" = s."userId")));
-- end change

CREATE OR REPLACE VIEW public."FwdPosition" AS  SELECT row_number() OVER () AS id,
    a."usId" AS "userTeamId",
    a."dynamicPnl",
    b."staticPnl",
    a."sessionId",
    b."sessionCurrencyId",
	b."currencyId",
	b."baseCurrencyId",
	b."currencyName",
	b."baseCurrencyName",
    a."teamId",
    a."teamName",
    a."tenorId",
    a.amount AS "position",
    b."avgAsk",
    b."avgBid"
   FROM (( SELECT "FwdDynamicRate"."usId",
            "FwdDynamicRate"."dynamicPnl",
            "FwdDynamicRate"."sessionCurrencyId",
            "FwdDynamicRate"."tenorId",
            "FwdDynamicRate".amount,
            "FwdDynamicRate"."teamId",
            "FwdDynamicRate"."teamName",
            "FwdDynamicRate"."sessionId"
           FROM "FwdDynamicRate") a
     JOIN ( SELECT "FwdUserScore"."userTeamId" AS "usId",
            "FwdUserScore"."staticPnl",
		    sc.id AS "sessionCurrencyId",
			sc."currencyId",
			sc."baseCurrencyId",
			sc."currencyName",
			sc."baseCurrencyName",
            "FwdUserScore"."tenorId",
            "UserTeamDetails"."sessionId",
            "FwdUserScore"."avgAsk",
            "FwdUserScore"."avgBid"
           FROM ("FwdUserScore"
             JOIN "UserTeamDetails" ON (("FwdUserScore"."userTeamId" = "UserTeamDetails".id)))
		  	 JOIN "Session" s ON (s.id="UserTeamDetails"."sessionId")
		  	 JOIN "SessionCurrencyView" sc ON ("FwdUserScore"."sessionCurrencyId" = sc."id" AND (sc."sessionId"=s.id))) b ON (((a."usId" = b."usId") AND (a."sessionCurrencyId" = b."sessionCurrencyId") AND (a."tenorId" = b."tenorId"))))
      JOIN "LastUserTeamPrivilege" lup ON (a."usId"=lup."userTeamId") AND (lup."marketId"=2)
      WHERE(lup."isPlayer"=TRUE);
	  
-- begin change
CREATE OR REPLACE VIEW public."FwdPositionByTeam" AS 
SELECT 
    row_number() OVER () AS id,
    AVG(mp."dynamicPnl") AS "dynamicPnl",
    AVG(mp."staticPnl") AS "staticPnl",
    mp."sessionId",
    mp."teamId",
    mp."teamName",
    mp."sessionCurrencyId",
    mp."currencyId",
    mp."baseCurrencyId",
    mp."currencyName",
    mp."baseCurrencyName",
    mp."tenorId",
    SUM(mp.position) AS "position",
    AVG(mp."avgAsk") AS "avgAsk",
    AVG(mp."avgBid") AS "avgBid"
FROM 
    "FwdPosition" mp
GROUP BY 
    mp."sessionId",
    mp."teamId",
    mp."tenorId",
    mp."teamName",
    mp."sessionCurrencyId",
    mp."currencyId",
    mp."baseCurrencyId",
    mp."currencyName",
    mp."baseCurrencyName";

-- end change

-- rank by userTeam id
CREATE OR REPLACE VIEW public."FwdRank" AS  SELECT row_number() OVER (PARTITION BY a."sessionId" ORDER BY (b."staticPnl" + a."dynamicPnl") DESC) AS rank,
    a."usId" AS "userTeamId",
    a."dynamicPnl",
    b."staticPnl",
    a."sessionId",
    (b."staticPnl" + a."dynamicPnl") AS "position"
   FROM (( SELECT "FwdDynamicRate"."usId",
            sum("FwdDynamicRate"."dynamicPnl") AS "dynamicPnl",
            "FwdDynamicRate"."sessionId"
           FROM "FwdDynamicRate"
          GROUP BY "FwdDynamicRate"."usId", "FwdDynamicRate"."sessionId") a
     JOIN ( SELECT "FwdUserScoreView"."userTeamId" AS "usId",
            sum("FwdUserScoreView"."staticPnl") AS "staticPnl",
            "UserTeamDetails"."sessionId"
           FROM ("FwdUserScoreView"
             JOIN "UserTeamDetails" ON (("FwdUserScoreView"."userTeamId" = "UserTeamDetails".id)))
          GROUP BY "FwdUserScoreView"."userTeamId", "UserTeamDetails"."sessionId") b ON ((a."usId" = b."usId")));

-- rank by team id
CREATE OR REPLACE VIEW public."FwdTeamRank" AS  SELECT row_number() OVER (PARTITION BY a."sessionId" ORDER BY (b."staticPnl" + a."dynamicPnl") DESC) AS rank,
    a."teamId" AS "teamId",
    a."dynamicPnl",
    b."staticPnl",
    a."sessionId",
    (b."staticPnl" + a."dynamicPnl") AS "position"
   FROM ( SELECT "FwdDynamicRate"."teamId",
            sum("FwdDynamicRate"."dynamicPnl") AS "dynamicPnl",
            "FwdDynamicRate"."sessionId"
           FROM "FwdDynamicRate"
          GROUP BY "FwdDynamicRate"."teamId", "FwdDynamicRate"."sessionId") a
     JOIN ( SELECT "FwdUserScoreView"."teamId" AS "teamId",
            sum("FwdUserScoreView"."staticPnl") AS "staticPnl",
            "FwdUserScoreView"."sessionId"
           FROM "FwdUserScoreView"
        GROUP BY "FwdUserScoreView"."teamId", "FwdUserScoreView"."sessionId") b ON ((a."teamId" = b."teamId"));

CREATE OR REPLACE VIEW public."FwdRealBestMarket" AS  SELECT m.id,
    m.bid,
    m.ask,
    m."sessionCurrencyId",
	m."currencyId",
	m."baseCurrencyId",
	m."currencyName",
	m."baseCurrencyName",
    m."userTeamId",
    m."userId",
    m.email,
    m.baned,
    m.created,
    m."lastLogin",
    m.fullname,
    m."sessionId",
    m."tenorId",
    false AS type
   FROM "FwdMarketRate" m
  WHERE (m.id IN ( SELECT max(m_1.id) AS id
           FROM (("FwdMarketRate" m_1
             JOIN "SocketToken" s ON ((s."userId" = m_1."userTeamId")))
             JOIN ( SELECT min(m_2.ask) AS ask,
                    m_2."sessionId",
                    m_2."sessionCurrencyId",
                    m_2."tenorId"
                   FROM ("FwdMarketRate" m_2
                     JOIN "SocketToken" s_1 ON ((s_1."userId" = m_2."userTeamId")))
                  GROUP BY m_2."sessionId", m_2."sessionCurrencyId", m_2."tenorId") b ON (((m_1.ask = b.ask) AND (m_1."sessionId" = b."sessionId") AND (m_1."sessionCurrencyId" = b."sessionCurrencyId") AND (m_1."tenorId" = b."tenorId"))))
          GROUP BY m_1."sessionId", m_1."sessionCurrencyId", m_1."tenorId"))
UNION
 SELECT m.id,
    m.bid,
    m.ask,
    m."sessionCurrencyId",
	m."currencyId",
	m."baseCurrencyId",
	m."currencyName",
	m."baseCurrencyName",
    m."userTeamId",
    m."userId",
    m.email,
    m.baned,
    m.created,
    m."lastLogin",
    m.fullname,
    m."sessionId",
    m."tenorId",
    true AS type
   FROM "FwdMarketRate" m
  WHERE (m.id IN ( SELECT max(m_1.id) AS id
           FROM (("FwdMarketRate" m_1
             JOIN "SocketToken" s ON ((s."userId" = m_1."userTeamId")))
             JOIN ( SELECT max(m_2.bid) AS bid,
                    m_2."sessionId",
                    m_2."sessionCurrencyId",
                    m_2."tenorId"
                   FROM ("FwdMarketRate" m_2
                     JOIN "SocketToken" s_1 ON ((s_1."userId" = m_2."userTeamId")))
                  GROUP BY m_2."sessionId", m_2."sessionCurrencyId", m_2."tenorId") b ON (((m_1.bid = b.bid) AND (m_1."sessionId" = b."sessionId") AND (m_1."sessionCurrencyId" = b."sessionCurrencyId") AND (m_1."tenorId" = b."tenorId"))))
          GROUP BY m_1."sessionId", m_1."sessionCurrencyId", m_1."tenorId"));


CREATE OR REPLACE VIEW public."FwdTeamRealBestMarket" AS  SELECT m.id,
    m.bid,
    m.ask,
    m."sessionCurrencyId",
	m."currencyId",
	m."baseCurrencyId",
	m."currencyName",
	m."baseCurrencyName",
    m."userTeamId",
    m."teamId",
    m."teamName",
    m."userId",
    m.email,
    m.baned,
    m.created,
    m."lastLogin",
    m.fullname,
    m."sessionId",
    m."tenorId",
    false AS type
   FROM "FwdTeamMarketRate" m
  WHERE (m.id IN ( SELECT max(m_1.id) AS id
           FROM (("FwdTeamMarketRate" m_1
             JOIN "SocketToken" s ON ((s."userId" = m_1."userTeamId")))
             JOIN ( SELECT min(m_2.ask) AS ask,
                    m_2."sessionId",
                    m_2."sessionCurrencyId",
                    m_2."tenorId"
                   FROM ("FwdTeamMarketRate" m_2
                     JOIN "SocketToken" s_1 ON ((s_1."userId" = m_2."userTeamId")))
                  GROUP BY m_2."sessionId", m_2."sessionCurrencyId", m_2."tenorId") b ON (((m_1.ask = b.ask) AND (m_1."sessionId" = b."sessionId") AND (m_1."sessionCurrencyId" = b."sessionCurrencyId") AND (m_1."tenorId" = b."tenorId"))))
          GROUP BY m_1."sessionId", m_1."sessionCurrencyId", m_1."tenorId"))
UNION
 SELECT m.id,
    m.bid,
    m.ask,
    m."sessionCurrencyId",
	m."currencyId",
	m."baseCurrencyId",
	m."currencyName",
	m."baseCurrencyName",
    m."userTeamId",
    m."teamId",
    m."teamName",
    m."userId",
    m.email,
    m.baned,
    m.created,
    m."lastLogin",
    m.fullname,
    m."sessionId",
    m."tenorId",
    true AS type
   FROM "FwdTeamMarketRate" m
  WHERE (m.id IN ( SELECT max(m_1.id) AS id
           FROM (("FwdTeamMarketRate" m_1
             JOIN "SocketToken" s ON ((s."userId" = m_1."userTeamId")))
             JOIN ( SELECT max(m_2.bid) AS bid,
                    m_2."sessionId",
                    m_2."sessionCurrencyId",
                    m_2."tenorId"
                   FROM ("FwdTeamMarketRate" m_2
                     JOIN "SocketToken" s_1 ON ((s_1."userId" = m_2."userTeamId")))
                  GROUP BY m_2."sessionId", m_2."sessionCurrencyId", m_2."tenorId") b ON (((m_1.bid = b.bid) AND (m_1."sessionId" = b."sessionId") AND (m_1."sessionCurrencyId" = b."sessionCurrencyId") AND (m_1."tenorId" = b."tenorId"))))
          GROUP BY m_1."sessionId", m_1."sessionCurrencyId", m_1."tenorId"));



CREATE OR REPLACE VIEW public."RealForwardRate" AS  SELECT row_number() OVER () AS id,
    dl.id AS "mmkUserRateValueId",
    l.id AS "mmkUserRateCvId",
    m.id AS "rateId",
    m."userTeamId"
   FROM (("SpotMarketRate" m
     JOIN "MmkMarketRate" l ON (((m."currencyId" = l."currencyId") AND (m."userTeamId" = l."userTeamId"))))
     JOIN "MmkMarketRate" dl ON (((m."baseCurrencyId" = dl."currencyId") AND (l."tenorId" = dl."tenorId") AND (l."userTeamId" = dl."userTeamId"))));

CREATE OR REPLACE VIEW public."HedgedDetails" AS  SELECT h.id,
    h."mmkTransactionDepositId",
    mrd.deposit,
    h."mmkTransactionLoanId",
    mrl.loan,
    h."spotTransactionId",
    srb.buy,
    srs.sell,
    h."transactionId",
    h."userTeamId",
    utd."teamId",
    utd."name" AS "teamName"
   FROM (((((((((((("Hedged" h
     LEFT JOIN "UserTeamDetails" utd ON ((h."userTeamId" = utd.id)))
     LEFT JOIN "MmkTransaction" mtd ON ((h."mmkTransactionDepositId" = mtd.id)))
     LEFT JOIN "BestMmkRate" bmd ON ((mtd."bestMmkRateDepositId" = bmd.id)))
     LEFT JOIN "MmkRate" mrd ON ((bmd."mmkRateId" = mrd.id)))
     LEFT JOIN "MmkTransaction" mtl ON ((h."mmkTransactionLoanId" = mtl.id)))
     LEFT JOIN "BestMmkRate" bml ON ((mtl."bestMmkRateDepositId" = bml.id)))
     LEFT JOIN "MmkRate" mrl ON ((bml."mmkRateId" = mrl.id)))
     LEFT JOIN "SpotTransaction" st ON ((h."spotTransactionId" = st.id)))
     LEFT JOIN "BestSpotRate" bsb ON ((st."bestSpotRateBidId" = bsb.id)))
     LEFT JOIN "SpotRate" srb ON ((bsb."spotRateId" = srb.id)))
     LEFT JOIN "BestSpotRate" bss ON ((st."bestSpotRateAskId" = bss.id)))
     LEFT JOIN "SpotRate" srs ON ((bss."spotRateId" = srs.id)));

CREATE OR REPLACE VIEW public."FwdHedged" AS  SELECT t.id,
    t.type AS action,
    fr.buy,
    fr.sell,
    fr."vDeposit",
    fr."vLoan",
    fr."cvDeposit",
    fr."cvLoan",
    fr.bid,
    fr.ask,
    s.direct AS amount,
    df."recipientId",
    us."teamId" AS "recipientTeamId",
    us."name" AS "recipientTeamName",
    u1.fullname AS "fullnameRecipient",
    fr."userTeamId" AS "senderId",
    uus."teamId" AS "senderTeamId",
    uus."name" AS "senderTeamName",
    u2.fullname AS "fullnameSender",
    fr."tenorId",
    tn.tenor,
    true AS finished,
    'DIRECT'::text AS market,
    fr."sessionCurrencyId",
	fr."currencyId",
	fr."baseCurrencyId",
	fr."currencyName",
	fr."baseCurrencyName",
    t."time",
    fr."sessionId",
        CASE
            WHEN ((hd."mmkTransactionDepositId" IS NULL) OR (hd."mmkTransactionLoanId" IS NULL) OR (hd."spotTransactionId" IS NULL)) THEN false
            ELSE true
        END AS "isHedged",
    (hd."mmkTransactionDepositId" IS NOT NULL) AS "isDeposit",
        CASE
            WHEN (hd."mmkTransactionDepositId" IS NOT NULL) THEN hd.deposit
            ELSE (0)::double precision
        END AS deposit,
    (hd."mmkTransactionLoanId" IS NOT NULL) AS "isLoan",
        CASE
            WHEN (hd."mmkTransactionLoanId" IS NOT NULL) THEN hd.loan
            ELSE (0)::double precision
        END AS loan,
    (hd."spotTransactionId" IS NOT NULL) AS "isSpot",
        CASE
            WHEN (hd."spotTransactionId" IS NOT NULL) THEN
            CASE
                WHEN t.type THEN hd.sell
                ELSE hd.buy
            END
            ELSE (0)::double precision
        END AS spot,
    hd.id AS "hedgedId"
   FROM ((((((((("DirectForward" df
     JOIN "FwdTransaction" t ON ((df."transactionId" = t.id)))
     JOIN "FwdRateView" fr ON ((df."fwdRateId" = fr.id)))
     JOIN "Tenor" tn ON ((fr."tenorId" = tn.id)))
     JOIN "UserTeamDetails" us ON ((df."recipientId" = us.id)))
     JOIN "Session" s ON ((us."sessionId" = s.id)))
     JOIN "User" u1 ON ((us."userId" = u1.id)))
     JOIN "UserTeamDetails" uus ON ((fr."userTeamId" = uus.id)))
     JOIN "User" u2 ON ((uus."userId" = u2.id)))
     LEFT JOIN "HedgedDetails" hd ON ((t.id = hd."transactionId")))
UNION
 SELECT t.id,
    t.type AS action,
    nf.buy,
    nf.sell,
    nf."vDeposit",
    nf."vLoan",
    nf."cvDeposit",
    nf."cvLoan",
    forward_formula(nf.buy, nf."vLoan", nf."cvDeposit", (tn.tenor)::double precision) AS bid,
    forward_formula(nf.sell, nf."vDeposit", nf."cvLoan", (tn.tenor)::double precision) AS ask,
    nf.amount,
    nf."recipientId",
    us."teamId" AS "recipientTeamId",
    us."name" AS "recipientTeamName",
    u1.fullname AS "fullnameRecipient",
    nf."senderId",
    uus."teamId" AS "senderTeamId",
    uus."name" AS "senderTeamName",
    u2.fullname AS "fullnameSender",
    nf."tenorId",
    tn.tenor,
    nf.finished,
    'NEGOTIATE'::text AS market,
    nf."sessionCurrencyId",
	sc."currencyId",
	sc."baseCurrencyId",
	sc."currencyName",
	sc."baseCurrencyName",
    t."time",
    us."sessionId",
        CASE
            WHEN ((hd."mmkTransactionDepositId" IS NULL) OR (hd."mmkTransactionLoanId" IS NULL) OR (hd."spotTransactionId" IS NULL)) THEN false
            ELSE true
        END AS "isHedged",
    (hd."mmkTransactionDepositId" IS NOT NULL) AS "isDeposit",
        CASE
            WHEN (hd."mmkTransactionDepositId" IS NOT NULL) THEN hd.deposit
            ELSE NULL::double precision
        END AS deposit,
    (hd."mmkTransactionLoanId" IS NOT NULL) AS "isLoan",
        CASE
            WHEN (hd."mmkTransactionLoanId" IS NOT NULL) THEN hd.loan
            ELSE NULL::double precision
        END AS loan,
    (hd."spotTransactionId" IS NOT NULL) AS "isSpot",
        CASE
            WHEN (hd."spotTransactionId" IS NOT NULL) THEN
            CASE
                WHEN t.type THEN hd.sell
                ELSE hd.buy
            END
            ELSE NULL::double precision
        END AS spot,
    hd.id AS "hedgedId"
   FROM (((((((("FwdTransaction" t
     JOIN "NegotiateForward" nf ON ((t.id = nf."transactionId")))
     JOIN "Tenor" tn ON ((nf."tenorId" = tn.id)))
     JOIN "SessionCurrencyView" sc ON ((nf."sessionCurrencyId" = sc.id)))
     JOIN "UserTeamDetails" us ON ((nf."recipientId" = us.id)))
     JOIN "User" u1 ON ((us."userId" = u1.id)))
     JOIN "UserTeamDetails" uus ON ((nf."senderId" = uus.id)))
     JOIN "User" u2 ON ((uus."userId" = u2.id)))
     LEFT JOIN "HedgedDetails" hd ON ((t.id = hd."transactionId")))
  WHERE (t.type IS NOT NULL)
UNION
 SELECT t.id,
    t.type AS action,
        CASE
            WHEN (t.type IS FALSE) THEN fcb.price
            ELSE NULL::double precision
        END AS buy,
        CASE
            WHEN (t.type IS TRUE) THEN fcb.price
            ELSE NULL::double precision
        END AS sell,
        CASE
            WHEN (t.type IS FALSE) THEN fcb.deposit
            ELSE NULL::double precision
        END AS "vDeposit",
        CASE
            WHEN (t.type IS TRUE) THEN fcb.deposit
            ELSE NULL::double precision
        END AS "vLoan",
        CASE
            WHEN (t.type IS TRUE) THEN fcb.loan
            ELSE NULL::double precision
        END AS "cvDeposit",
        CASE
            WHEN (t.type IS FALSE) THEN fcb.loan
            ELSE NULL::double precision
        END AS "cvLoan",
        CASE
            WHEN (t.type IS TRUE) THEN fcb.price
            ELSE NULL::double precision
        END AS bid,
        CASE
            WHEN (t.type IS FALSE) THEN fcb.price
            ELSE NULL::double precision
        END AS ask,
    fcb.amount,
    fcb."dealerId" AS "recipientId",
    us."teamId" AS "recipientTeamId",
    us."name" AS "recipientTeamName",
    u1.fullname AS "fullnameRecipient",
    '-1'::integer AS "senderId",
    '-1'::integer AS "senderTeamId",
    '-1'::text AS "senderTeamName",
    'Corporate'::text AS "fullnameSender",
    fcb."tenorId",
    tn.tenor,
    fcb.finished,
    'CORPORATE'::text AS market,
    fcb."sessionCurrencyId",
	fcb."currencyId",
	fcb."baseCurrencyId",
	fcb."currencyName",
	fcb."baseCurrencyName",
    t."time",
    us."sessionId",
        CASE
            WHEN ((hd."mmkTransactionDepositId" IS NULL) OR (hd."mmkTransactionLoanId" IS NULL) OR (hd."spotTransactionId" IS NULL)) THEN false
            ELSE true
        END AS "isHedged",
    (hd."mmkTransactionDepositId" IS NOT NULL) AS "isDeposit",
        CASE
            WHEN (hd."mmkTransactionDepositId" IS NOT NULL) THEN hd.deposit
            ELSE NULL::double precision
        END AS deposit,
    (hd."mmkTransactionLoanId" IS NOT NULL) AS "isLoan",
        CASE
            WHEN (hd."mmkTransactionLoanId" IS NOT NULL) THEN hd.loan
            ELSE NULL::double precision
        END AS loan,
    (hd."spotTransactionId" IS NOT NULL) AS "isSpot",
        CASE
            WHEN (hd."spotTransactionId" IS NOT NULL) THEN
            CASE
                WHEN t.type THEN hd.sell
                ELSE hd.buy
            END
            ELSE NULL::double precision
        END AS spot,
    hd.id AS "hedgedId"
   FROM (((((("FwdTransaction" t
     JOIN "FwdBestDealers" fcb ON ((t.id = fcb."transactionId")))
     JOIN "Tenor" tn ON ((fcb."tenorId" = tn.id)))
     JOIN "Currency" c ON ((fcb."currencyId" = c.id)))
     JOIN "UserTeamDetails" us ON ((fcb."dealerId" = us.id)))
     JOIN "User" u1 ON ((us."userId" = u1.id)))
     LEFT JOIN "HedgedDetails" hd ON ((t.id = hd."transactionId")));