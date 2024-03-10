-- SQLBook: Code
-- This is an empty migration.
DROP VIEW "FairValue";
DROP VIEW "FwdHedged";
DROP VIEW "HedgedDetails";
DROP VIEW "FwdRank";
DROP VIEW "FwdActiveMarketRate";
DROP VIEW "FwdPosition";
DROP VIEW "FwdDynamicRate";
DROP VIEW "FwdFullUserDynamicView";
DROP VIEW "FwdUserBlotter";

DROP VIEW "FwdBlotter";
DROP VIEW "FwdCentralRate";

DROP VIEW "FwdBlotterHedge";
DROP VIEW "FwdBestDealers";
DROP VIEW "FwdLastSessionRate";
DROP VIEW "FwdFullMarketRate";
DROP VIEW "FwdFirstQuotation";
DROP VIEW "RealForwardRate";

DROP VIEW "FwdLastQuotation";
DROP VIEW "FwdRealBestMarket";

DROP VIEW "FwdBestMarketRate";
DROP VIEW "FwdBestRateHistory";
DROP VIEW "FwdMarketRate";

DROP VIEW "FwdRateView";

/*
  Warnings:

  - You are about to drop the column `price` on the `ForwardCorporateDeal` table. All the data in the column will be lost.
  - You are about to drop the column `ask` on the `NegotiateForward` table. All the data in the column will be lost.
  - You are about to drop the column `bid` on the `NegotiateForward` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "ForwardCorporateDeal" DROP COLUMN "price",
ADD COLUMN     "deposit" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "loan" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "spot" DOUBLE PRECISION NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "NegotiateForward" DROP COLUMN "ask",
DROP COLUMN "bid",
ADD COLUMN     "buy" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "cvDeposit" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "cvLoan" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "sell" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "vDeposit" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "vLoan" DOUBLE PRECISION NOT NULL DEFAULT 0;


--- Brgin Forward
CREATE OR REPLACE VIEW public."FwdRateView"
 AS
 SELECT 
    fr.id,
    forward_formula(fr."buy",fr."vLoan", fr."cvDeposit",t.tenor ) AS "bid",
    forward_formula(fr."sell",fr."vDeposit", fr."cvLoan",t.tenor ) AS "ask",
    fr."vDeposit" AS "vDeposit",
    fr."vLoan" AS "vLoan",
    fr."cvDeposit" AS "cvDeposit",
    fr."cvLoan" AS "cvLoan",
    fr.buy,
    fr.sell,
    fr."tenorId",
    t.tenor,
    fr."userSessionId",
    fr."currencyId",
    c."name" AS "currencyName",
    fr.date,
    us."sessionId"
   FROM "FwdRate" fr
   JOIN "UserSession" us ON us.id = fr."userSessionId"
   JOIN "Tenor" t ON t.id = fr."tenorId"
   JOIN "Currency" c ON c.id = fr."currencyId";

-- END CHANGE

-- This is an empty migration.

--
-- TOC entry 331 (class 1259 OID 1552905)
-- Name: FwdBestRateHistory; Type: VIEW; Schema: public; Owner: -
--

CREATE OR REPLACE VIEW "FwdBestRateHistory" AS (
    SELECT
        bf.id AS "id",
        fr.id AS "fwdRateId",
        fr.bid,
        fr.ask,
        fr."tenorId",
        fr."currencyId",
        fr."userSessionId",
        bf.type,
        us."sessionId"
    FROM
        "FwdRateView" fr
        RIGHT JOIN "BestFwdRate" bf ON fr.id = bf."fwdRateId"
        JOIN "UserSession" us on fr."userSessionId" = us.id
);

--
-- TOC entry 332 (class 1259 OID 1552910)
-- Name: FwdBestMarketRate; Type: VIEW; Schema: public; Owner: -
--

CREATE OR REPLACE VIEW "FwdBestMarketRate" AS
(
  SELECT
    bfr."fwdRateId" AS id,
    bfr.id::integer AS "bestFwdId",
    bfr.bid,
    bfr.ask,
    bfr.type,
    us."userId",
    u.email,
    u.baned,
    u.created,
    u."lastLogin",
    bfr."userSessionId",
    bfr."currencyId",
    bfr."tenorId",
    us."sessionId",
    c.name AS "currencyName",
    t.tenor,
    u.fullname

   FROM "FwdBestRateHistory" bfr
     JOIN "Currency" c ON bfr."currencyId" = c.id
     JOIN "Tenor" t ON bfr."tenorId" = t.id
     JOIN "UserSession" us ON bfr."userSessionId" = us.id 
     JOIN "User" u on (us."userId" = u.id)
  WHERE (bfr."fwdRateId" IN ( SELECT max("FwdBestRateHistory"."fwdRateId") AS max
           FROM "FwdBestRateHistory"
          GROUP BY "FwdBestRateHistory".type, us."sessionId", "FwdBestRateHistory"."currencyId", "FwdBestRateHistory"."tenorId"))
);

--
-- TOC entry 334 (class 1259 OID 1552920)
-- Name: FwdFirstQuotation; Type: VIEW; Schema: public; Owner: -
--

-- BEGIN CHANGE
CREATE OR REPLACE VIEW public."FwdFirstQuotation" AS
 SELECT
 	fr.id,
    fr."bid",
    fr."ask",
    fr."vDeposit",
    fr."vLoan",
    fr."cvDeposit",
    fr."cvLoan",
    fr."buy",
    fr."sell",
    fr."currencyId",
    fr."userSessionId",
    us."userId",
    u.email,
    u.baned,
    u.created,
    u."lastLogin",
    c.name AS "currencyName",
    u.fullname,
    us."sessionId",
    fr."tenorId",
    t.tenor
   FROM (((public."FwdRateView" fr
     JOIN public."UserSession" us ON ((fr."userSessionId" = us.id)))
     JOIN public."User" u ON ((us."userId" = u.id)))
     JOIN public."Currency" c ON ((fr."currencyId" = c.id)))
     JOIN public."Tenor" t ON ((fr."tenorId" = t.id))
  WHERE (fr.id IN ( SELECT min(fr_1.id) AS min
           FROM public."FwdRateView" fr_1
          GROUP BY fr_1."userSessionId", fr_1."currencyId", fr_1."tenorId"));
-- END CHANGE

-- view that calculate the price of the forward corporate deal
CREATE OR REPLACE VIEW "ForwardCorporateDealView" AS
SELECT
    fcd.id,
    fcd.spot,
    fcd.deposit,
    fcd.loan,
    forward_formula(fcd.spot, fcd.deposit, fcd.loan, t.tenor) AS "price",
    fcd."dealerId",
    fcd."corporateId"
FROM "ForwardCorporateDeal" fcd 
JOIN "ForwardCorporate" fc ON (fcd."corporateId" = fc.id)
JOIN "Tenor" t ON (fc."tenorId" = t.id);

--
-- TOC entry 338 (class 1259 OID 1566069)
-- Name: FwdBestDealers; Type: VIEW; Schema: public; Owner: -
--
CREATE OR REPLACE VIEW public."FwdBestDealers" AS
 SELECT a.id,
    a.amount,
    a.finished,
    a."transactionId",
    a.spot,
    a.deposit,
    a.loan,
    COALESCE(a."price", (0)::double precision) AS "price",
    COALESCE(a."dealerId", 0) AS "dealerId",
    a."time",
    a.type,
    a."tenorId",
	a."currencyId",
	a."sessionId"
   FROM ( SELECT c.id,
            c.amount,
            c.finished,
            c."transactionId",
		  	c."tenorId",
		  	c."currencyId",
		  	c."sessionId",
		 	cd.price,
            cd.spot,
            cd.deposit,
            cd.loan,
            cd."dealerId",
            t."time",
            t.type,
            cd.id as "dealId"
           FROM ((public."ForwardCorporate" c
             LEFT JOIN (
			 SELECT * FROM public."ForwardCorporateDealView" where id IN (SELECT min(a_1.id) AS id
				   FROM "ForwardCorporateDealView" a_1 
					 JOIN ( SELECT min("ForwardCorporateDealView".price) AS prices,
							"ForwardCorporateDealView"."corporateId"
						   FROM "ForwardCorporateDealView"
						  GROUP BY "ForwardCorporateDealView"."corporateId") b_1 ON a_1.price = b_1.prices
				  GROUP BY a_1."corporateId")
			 ) cd ON ((c.id = cd."corporateId")))
             JOIN public."FwdTransaction" t ON ((t.id = c."transactionId")))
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
    a."time",
    a.type,
    a."tenorId",
	a."currencyId",
	a."sessionId"
   FROM ( SELECT c.id,
            c.amount,
            c.finished,
            c."transactionId",
		  	c."tenorId",
            c."sessionId",
	        c."currencyId",
            cd.price,
            cd.spot,
            cd.deposit,
            cd.loan,
            cd."dealerId",
            t."time",
            t.type,
            cd.id as "dealId"
           FROM ((public."ForwardCorporate" c
             LEFT JOIN (
			 SELECT * FROM public."ForwardCorporateDealView" where id IN (SELECT min(a_1.id) AS id
				   FROM "ForwardCorporateDealView" a_1 
					 JOIN ( SELECT max("ForwardCorporateDealView".price) AS prices,
							"ForwardCorporateDealView"."corporateId"
						   FROM "ForwardCorporateDealView"
						  GROUP BY "ForwardCorporateDealView"."corporateId") b_1 ON a_1.price = b_1.prices
				  GROUP BY a_1."corporateId")
			 
			 ) cd ON ((c.id = cd."corporateId")))
             JOIN public."FwdTransaction" t ON ((t.id = c."transactionId")))
          WHERE (t.type = false)) a;



CREATE OR REPLACE VIEW public."FwdBlotter"
 AS
 SELECT
 	t.id,
    t.type AS "action",
    fr.buy,
    fr.sell,
    fr."vDeposit" AS "vDeposit",
    fr."vLoan" AS "vLoan",
    fr."cvDeposit" AS "cvDeposit",
    fr."cvLoan" AS "cvLoan",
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
    h.id as "hedgedId"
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
     LEFT JOIN "Hedged" h ON t.id = h."transactionId"
UNION
 SELECT 
 	t.id,
    t.type AS "action",
    nf.buy,
    nf.sell,
    nf."vDeposit" AS "vDeposit",
    nf."vLoan" AS "vLoan",
    nf."cvDeposit" AS "cvDeposit",
    nf."cvLoan" AS "cvLoan",
    forward_formula(nf."buy",nf."vLoan", nf."cvDeposit",tn.tenor ) AS "bid",
    forward_formula(nf."sell",nf."vDeposit", nf."cvLoan",tn.tenor ) AS "ask",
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
    h.id as "hedgedId"
   FROM "FwdTransaction" t
     JOIN "NegotiateForward" nf ON t.id = nf."transactionId"
     JOIN "Tenor" tn ON nf."tenorId" = tn.id
     JOIN "Currency" c ON nf."currencyId" = c.id
     JOIN "UserSession" us ON nf."recipientId" = us.id
     JOIN "User" u1 ON us."userId" = u1.id
     JOIN "UserSession" uus ON nf."senderId" = uus.id
     JOIN "User" u2 ON uus."userId" = u2.id
     LEFT JOIN "Hedged" h ON t.id = h."transactionId"
  WHERE (t.type IS NOT NULL)
UNION
 SELECT
    t.id,
    t.type AS "action",
    CASE
        WHEN t.type IS FALSE THEN fcb."price"
        ELSE NULL
    END AS "buy",
    CASE
        WHEN t.type IS TRUE THEN fcb."price"
        ELSE NULL
    END AS "sell",
    CASE
        WHEN t.type IS FALSE THEN fcb."deposit"
        ELSE NULL
    END AS "vDeposit",
    CASE
        WHEN t.type IS TRUE THEN fcb."deposit"
        ELSE NULL
    END AS "cvDeposit",
    CASE
        WHEN t.type IS TRUE THEN fcb."loan"
        ELSE NULL
    END AS "vLoan",
    CASE
        WHEN t.type IS FALSE THEN fcb."loan"
        ELSE NULL
    END AS "cvLoan",
    CASE
        WHEN t.type IS TRUE THEN fcb."price"
        ELSE NULL
    END AS "bid",
    CASE
        WHEN t.type IS FALSE THEN fcb."price"
        ELSE NULL
    END AS "ask",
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
    h.id as "hedgedId"
   FROM "FwdTransaction" t
     JOIN "FwdBestDealers" fcb ON t.id = fcb."transactionId"
     JOIN "Tenor" tn ON fcb."tenorId" = tn.id
     JOIN "Currency" c ON fcb."currencyId" = c.id
     JOIN "UserSession" us ON fcb."dealerId" = us.id
     JOIN "User" u1 ON us."userId" = u1.id
     LEFT JOIN "Hedged" h ON t.id = h."transactionId";

--
-- TOC entry 340 (class 1259 OID 1566079)
-- Name: FwdUserBlotter; Type: VIEW; Schema: public; Owner: -
--

CREATE OR REPLACE VIEW public."FwdUserBlotter" AS
 SELECT 
    mb.id,
    us.id AS "usId",
    mb.market,
    mb."senderId",
    mb."recipientId",
    CASE
        WHEN mb.action THEN mb.ask
        ELSE mb.bid
    END AS price,
    CASE
        WHEN (us.id = mb."senderId") THEN (NOT mb.action)
        ELSE mb.action
    END AS action,
    mb.amount,
    mb."sessionId",
    mb."currencyId",
    mb."tenorId"
   FROM (public."UserSession" us
     JOIN public."FwdBlotter" mb ON (((us.id = mb."recipientId") OR (us.id = mb."senderId"))));


--
-- TOC entry 342 (class 1259 OID 1566089)
-- Name: FwdFullUserDynamicView; Type: VIEW; Schema: public; Owner: -
--

CREATE OR REPLACE VIEW public."FwdLastSessionRate" AS
SELECT 
    forward_formula(sp.rate, mc1.rate, mc2.rate, t.tenor) AS "rate",
    mc1."sessionId",
    mc1."currencyId",
    mc1."tenorId",
    mc1.date,
    mc1.state
FROM "MmkLastSessionRate" mc1 
JOIN "Session" s 
ON s."id" = mc1."sessionId"
JOIN "Tenor" t 
ON (mc1."tenorId" = t.id)
JOIN "MmkLastSessionRate" mc2 
ON (mc2."currencyId" = s."defaultCurrencyId" and mc1."sessionId" = mc2."sessionId" and mc1."tenorId" = mc2."tenorId")
JOIN "SpotLastSessionRate" sp ON (mc1."currencyId" = sp."currencyId" and mc1."sessionId" = sp."sessionId");



CREATE OR REPLACE VIEW public."FwdFullUserDynamicView"
 AS
 SELECT a."userSessionId" AS "usId",
    s."startedPos" + a.amount AS amount,
    a."avgBid",
    a."avgAsk",
    s.id as "sessionId",
    a."currencyId",
    a."tenorId"
   FROM 
	public."FwdUserScore" a 
	JOIN "UserSession" us ON us."id" = a."userSessionId"
	JOIN "Session" s ON us."sessionId" = s.id;
-- TOC entry 333 (class 1259 OID 1552915)
-- Name: FwdLastQuotation; Type: VIEW; Schema: public; Owner: -
--

-- BEGIN CHANGE
CREATE OR REPLACE VIEW public."FwdLastQuotation" AS
 SELECT 
    m.id,
    m.bid,
    m.ask,
    m."vDeposit",
    m."vLoan",
    m."cvDeposit",
    m."cvLoan",
    m."buy",
    m."sell",
    m."currencyId",
    m."userSessionId",
    us."userId",
    u.email,
    u.baned,
    u.created,
    u."lastLogin",
    c.name AS "currencyName",
    u.fullname,
    us."sessionId",
    m."tenorId",
    t.tenor
   FROM (((public."FwdRateView" m
     JOIN public."UserSession" us ON ((m."userSessionId" = us.id)))
     JOIN public."User" u ON ((us."userId" = u.id)))
     JOIN public."Currency" c ON ((m."currencyId" = c.id)))
     JOIN public."Tenor" t ON ((m."tenorId" = t.id))
  WHERE (m.id IN ( SELECT max(m_1.id) AS max
           FROM public."FwdRateView" m_1
          GROUP BY m_1."userSessionId", m_1."currencyId", m_1."tenorId"));

-- END CHANGE

CREATE OR REPLACE VIEW public."FwdCentralRate" AS
SELECT 
    forward_formula(sp.buy, mc2.loan, mc1.deposit, t.tenor) AS "bid",
    forward_formula(sp.sell, mc1.deposit, mc2.loan, t.tenor) AS "ask",
    mc1."sessionId",
    mc1."currencyId",
    mc1."tenorId"
FROM "MmkCentralRate" mc1 
JOIN "Session" s 
ON s."id" = mc1."sessionId"
JOIN "Tenor" t 
ON (mc1."tenorId" = t.id)
JOIN "MmkCentralRate" mc2 
ON (mc2."currencyId" = s."defaultCurrencyId" and mc1."sessionId" = mc2."sessionId" and mc1."tenorId" = mc2."tenorId")
JOIN "SpotCentralRate" sp ON (mc1."currencyId" = sp."currencyId" and mc1."sessionId" = sp."sessionId");




CREATE OR REPLACE VIEW public."FwdDynamicRate" AS
 SELECT fd."usId",
        CASE
            WHEN ((fd.amount > (0)::double precision) AND (fd."avgAsk" > (0)::double precision)) THEN (fd.amount * (sc.bid - fd."avgAsk"))
            WHEN ((fd.amount < (0)::double precision) AND (fd."avgBid" > (0)::double precision)) THEN (fd.amount * (fd."avgBid" - sc.ask))
            ELSE (0)::double precision
        END AS "dynamicPnl",
    sc."sessionId",
    sc."currencyId",
    sc."tenorId",
    fd.amount
   FROM (public."FwdFullUserDynamicView" fd
     JOIN public."FwdCentralRate" sc ON (((fd."sessionId" = sc."sessionId") AND (fd."currencyId" = sc."currencyId") AND (fd."tenorId" = sc."tenorId"))));


--
-- TOC entry 335 (class 1259 OID 1552925)
-- Name: FwdMarketRate; Type: VIEW; Schema: public; Owner: -
--

CREATE OR REPLACE VIEW public."FwdMarketRate" AS
 SELECT 
    m.id,
    m.bid,
    m.ask,
    m.buy,
    m.sell,
    m."vDeposit",
    m."vLoan",
    m."cvDeposit",
    m."cvLoan",
    m."currencyId",
    m."userSessionId",
    us."userId",
    u.email,
    u.baned,
    u.created,
    u."lastLogin",
    c.name AS "currencyName",
    u.fullname,
    us."sessionId",
    m."tenorId",
    t.tenor
   FROM (((public."FwdRateView" m
     JOIN public."UserSession" us ON ((m."userSessionId" = us.id)))
     JOIN public."User" u ON ((us."userId" = u.id)))
     JOIN public."Currency" c ON ((m."currencyId" = c.id)))
     JOIN public."Tenor" t ON ((m."tenorId" = t.id))
  WHERE (m.id IN ( SELECT max(m_1.id) AS max
           FROM public."FwdRateView" m_1
          GROUP BY m_1."userSessionId", m_1."currencyId", m_1."tenorId"));

CREATE OR REPLACE VIEW public."FwdFullMarketRate" AS
 SELECT 
    m.id,
    m.bid,
    m.ask,
    m."currencyId",
    m."userSessionId",
    us."userId",
    u.email,
    u.baned,
    u.created,
    u."lastLogin",
    c.name AS "currencyName",
    u.fullname,
    us."sessionId",
    m."tenorId",
    t.tenor
   FROM (((public."FwdRateView" m
     JOIN public."UserSession" us ON ((m."userSessionId" = us.id)))
     JOIN public."User" u ON ((us."userId" = u.id)))
     JOIN public."Currency" c ON ((m."currencyId" = c.id)))
     JOIN public."Tenor" t ON ((m."tenorId" = t.id));



CREATE OR REPLACE VIEW public."FwdActiveMarketRate"
 AS
 SELECT m.id,
    m.ask,
    m.bid,
    m."currencyId",
    m."userSessionId",
    m."userId",
    m.email,
    m.baned,
    m.created,
    m."lastLogin",
    m."currencyName",
    m.fullname,
    m."sessionId",
    m."tenorId"
   FROM "FwdMarketRate" m
     JOIN "SocketToken" s ON m."userSessionId" = s."userId";


--
-- TOC entry 345 (class 1259 OID 1566103)
-- Name: FwdRank; Type: VIEW; Schema: public; Owner: -
--

CREATE OR REPLACE VIEW public."FwdPosition"
 AS
 SELECT row_number() OVER () AS id,
    a."usId" AS "userSessionId",
    a."dynamicPnl",
    b."staticPnl",
    a."sessionId",
    a."currencyId",
    a."tenorId",
    a."amount" as "position",
    b."avgAsk",
    b."avgBid"
   FROM ( SELECT "FwdDynamicRate"."usId",
            "FwdDynamicRate"."dynamicPnl" AS "dynamicPnl",
            "FwdDynamicRate"."currencyId" AS "currencyId",
            "FwdDynamicRate"."tenorId" AS "tenorId",
            "FwdDynamicRate"."amount",
            "FwdDynamicRate"."sessionId"
            FROM "FwdDynamicRate"
        ) a
     JOIN ( SELECT "FwdUserScore"."userSessionId" AS "usId",
            "FwdUserScore"."staticPnl" AS "staticPnl",
            "FwdUserScore"."currencyId" AS "currencyId",
            "FwdUserScore"."tenorId" AS "tenorId",
            "UserSession"."sessionId",
            "FwdUserScore"."avgAsk",
            "FwdUserScore"."avgBid"
           FROM "FwdUserScore"
             JOIN "UserSession" ON "FwdUserScore"."userSessionId" = "UserSession".id
          ) b ON a."usId" = b."usId" AND a."currencyId" = b."currencyId" AND a."tenorId" = b."tenorId";

CREATE OR REPLACE VIEW public."FwdRank" AS
 SELECT row_number() OVER (PARTITION BY a."sessionId" ORDER BY (b."staticPnl" + a."dynamicPnl") DESC) AS rank,
    a."usId" AS "userSessionId",
    a."dynamicPnl",
    b."staticPnl",
    a."sessionId",
    (b."staticPnl" + a."dynamicPnl") AS "position"
   FROM (( SELECT "FwdDynamicRate"."usId",
            sum("FwdDynamicRate"."dynamicPnl") AS "dynamicPnl",
            "FwdDynamicRate"."sessionId"
           FROM public."FwdDynamicRate"
          GROUP BY "FwdDynamicRate"."usId", "FwdDynamicRate"."sessionId") a
     JOIN ( SELECT "FwdUserScore"."userSessionId" AS "usId",
            sum("FwdUserScore"."staticPnl") AS "staticPnl",
            "UserSession"."sessionId"
           FROM (public."FwdUserScore"
             JOIN public."UserSession" ON (("FwdUserScore"."userSessionId" = "UserSession".id)))
          GROUP BY "FwdUserScore"."userSessionId", "UserSession"."sessionId") b ON ((a."usId" = b."usId")));



--
-- TOC entry 336 (class 1259 OID 1552930)
-- Name: FwdRealBestMarket; Type: VIEW; Schema: public; Owner: -
--

CREATE OR REPLACE VIEW public."FwdRealBestMarket" AS
 SELECT m.id,
    m.bid,
    m.ask,
    m."currencyId",
    m."userSessionId",
    m."userId",
    m.email,
    m.baned,
    m.created,
    m."lastLogin",
    m."currencyName",
    m.fullname,
    m."sessionId",
    m."tenorId",
    false AS type
   FROM public."FwdMarketRate" m
  WHERE (m.id IN ( SELECT max(m_1.id) AS id
           FROM ((public."FwdMarketRate" m_1
             JOIN public."SocketToken" s ON ((s."userId" = m_1."userSessionId")))
             JOIN ( SELECT min(m_2.ask) AS ask,
                    m_2."sessionId",
                    m_2."currencyId",
                    m_2."tenorId"
                   FROM (public."FwdMarketRate" m_2
                     JOIN public."SocketToken" s_1 ON ((s_1."userId" = m_2."userSessionId")))
                  GROUP BY m_2."sessionId", m_2."currencyId", m_2."tenorId") b ON (((m_1.ask = b.ask) AND (m_1."sessionId" = b."sessionId") AND (m_1."currencyId" = b."currencyId") AND (m_1."tenorId" = b."tenorId"))))
          GROUP BY m_1."sessionId", m_1."currencyId", m_1."tenorId"))
UNION
 SELECT m.id,
    m.bid,
    m.ask,
    m."currencyId",
    m."userSessionId",
    m."userId",
    m.email,
    m.baned,
    m.created,
    m."lastLogin",
    m."currencyName",
    m.fullname,
    m."sessionId",
    m."tenorId",
    true AS type
   FROM public."FwdMarketRate" m
  WHERE (m.id IN ( SELECT max(m_1.id) AS id
           FROM ((public."FwdMarketRate" m_1
             JOIN public."SocketToken" s ON ((s."userId" = m_1."userSessionId")))
             JOIN ( SELECT max(m_2.bid) AS bid,
                    m_2."sessionId",
                    m_2."currencyId",
                    m_2."tenorId"
                   FROM (public."FwdMarketRate" m_2
                     JOIN public."SocketToken" s_1 ON ((s_1."userId" = m_2."userSessionId")))
                  GROUP BY m_2."sessionId", m_2."currencyId", m_2."tenorId") b ON (((m_1.bid = b.bid) AND (m_1."sessionId" = b."sessionId") AND (m_1."currencyId" = b."currencyId") AND (m_1."tenorId" = b."tenorId"))))
          GROUP BY m_1."sessionId", m_1."currencyId", m_1."tenorId"));



CREATE OR REPLACE VIEW public."RealForwardRate"
 AS
 SELECT row_number() OVER () AS id,
    dl.id AS "mmkUserRateValueId",
    l.id AS "mmkUserRateCvId",
    m.id AS "rateId",
    m."userSessionId"
   FROM "SpotMarketRate" m
     JOIN "MmkMarketRate" l ON m."currencyId" = l."currencyId" AND m."userSessionId" = l."userSessionId"
     JOIN "Session" s ON s.id = m."sessionId"
     JOIN "MmkMarketRate" dl ON s."defaultCurrencyId" = dl."currencyId" AND l."tenorId" = dl."tenorId" AND l."userSessionId" = dl."userSessionId";

CREATE OR REPLACE VIEW public."FairValue"
 AS
 SELECT row_number() OVER () AS id,
    ask."fairValue" AS ask,
    bid."fairValue" AS bid,
    ask."defaultDeposit",
    ask."counterLoan",
    bid."counterDeposit",
    bid."defaultLoan",
    ask."defDepoId",
    ask."cvLoanId",
    bid."cvDepoId",
    bid."defLoanId",
    ask.sell,
    bid.buy,
    ask."sessionId",
    ask."currencyId",
    ask."tenorId",
    ask."bestSpotId" AS "spotAskId",
    bid."bestSpotId" AS "spotBidId"
   FROM ( SELECT mmkt.id,
            forward_formula(bmr.sell, mmkt.loan, mmkd.deposit, t.tenor::double precision) AS "fairValue",
            mmkd.deposit AS "defaultDeposit",
            mmkt.loan AS "counterLoan",
            mmkd."bestMmkId" AS "defDepoId",
            mmkt."bestMmkId" AS "cvLoanId",
            bmr.sell,
            mmkt."sessionId",
            mmkt."currencyId",
            mmkt."tenorId",
            true AS type,
            bmr."bestSpotId"
           FROM "MmkBestMarketRate" mmkt
             JOIN "Tenor" t ON mmkt."tenorId" = t.id
             JOIN "Session" s ON s.id = mmkt."sessionId"
             JOIN "MmkBestMarketRate" mmkd ON s."defaultCurrencyId" = mmkd."currencyId" AND mmkt."sessionId" = mmkd."sessionId" AND mmkt."tenorId" = mmkd."tenorId"
             JOIN "SpotBestMarketRate" bmr ON mmkt."currencyId" = bmr."currencyId" AND mmkt."sessionId" = bmr."sessionId"
          WHERE bmr.type = true AND mmkd.type = true AND mmkt.type = false) ask
     JOIN ( SELECT mmkt.id,
            forward_formula(bmr.buy, mmkt.deposit, mmkd.loan, t.tenor::double precision) AS "fairValue",
            mmkt.deposit AS "counterDeposit",
            mmkd.loan AS "defaultLoan",
            mmkt."bestMmkId" AS "cvDepoId",
            mmkd."bestMmkId" AS "defLoanId",
            bmr.buy,
            mmkt."sessionId",
            mmkt."currencyId",
            mmkt."tenorId",
            false AS type,
            bmr."bestSpotId"
           FROM "MmkBestMarketRate" mmkt
             JOIN "Tenor" t ON mmkt."tenorId" = t.id
             JOIN "Session" s ON s.id = mmkt."sessionId"
             JOIN "MmkBestMarketRate" mmkd ON s."defaultCurrencyId" = mmkd."currencyId" AND mmkt."sessionId" = mmkd."sessionId" AND mmkt."tenorId" = mmkd."tenorId"
             JOIN "SpotBestMarketRate" bmr ON mmkt."currencyId" = bmr."currencyId" AND mmkt."sessionId" = bmr."sessionId"
          WHERE bmr.type = false AND mmkd.type = false AND mmkt.type = true) bid ON ask."sessionId" = bid."sessionId" AND ask."currencyId" = bid."currencyId" AND ask."tenorId" = bid."tenorId";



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

-- This is an empty migration.

DROP VIEW IF EXISTS "FwdHedged";

CREATE OR REPlACE VIEW "FwdHedged"
AS
( SELECT 
    t.id,
    t.type AS action,
    fr.buy,
    fr.sell,
    fr."vDeposit" AS "vDeposit",
    fr."vLoan" AS "vLoan",
    fr."cvDeposit" AS "cvDeposit",
    fr."cvLoan" AS "cvLoan",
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
        ELSE 0
    END AS "deposit",
    hd."mmkTransactionLoanId" IS NOT NULL AS "isLoan",
    CASE
        WHEN hd."mmkTransactionLoanId" IS NOT NULL THEN hd."loan"
        ELSE 0
    END AS "loan",
    hd."spotTransactionId" IS NOT NULL AS "isSpot",
    CASE
        WHEN hd."spotTransactionId" IS NOT NULL THEN
            CASE
                WHEN t.type THEN hd."sell"
                ELSE hd."buy"
            END
        ELSE 0
    END AS "spot",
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
    nf.buy,
    nf.sell,
    nf."vDeposit" AS "vDeposit",
    nf."vLoan" AS "vLoan",
    nf."cvDeposit" AS "cvDeposit",
    nf."cvLoan" AS "cvLoan",
    forward_formula(nf."buy",nf."vLoan", nf."cvDeposit",tn.tenor ) AS "bid",
    forward_formula(nf."sell",nf."vDeposit", nf."cvLoan",tn.tenor ) AS "ask",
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
    END AS "spot",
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
 	CASE
    	WHEN t.type IS FALSE THEN fcb."price"
        ELSE NULL
    END AS "buy",
    CASE
        WHEN t.type IS TRUE THEN fcb."price"
        ELSE NULL
    END AS "sell",
    CASE
        WHEN t.type IS FALSE THEN fcb."deposit"
        ELSE NULL
    END AS "vDeposit",
    CASE
        WHEN t.type IS TRUE THEN fcb."deposit"
        ELSE NULL
    END AS "cvDeposit",
    CASE
        WHEN t.type IS TRUE THEN fcb."loan"
        ELSE NULL
    END AS "vLoan",
    CASE
        WHEN t.type IS FALSE THEN fcb."loan"
        ELSE NULL
    END AS "cvLoan",
    CASE
        WHEN t.type IS TRUE THEN fcb."price"
        ELSE NULL
    END AS "bid",
    CASE
        WHEN t.type IS FALSE THEN fcb."price"
        ELSE NULL
    END AS "ask",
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