-- SQLBook: Code
-- This is an empty migration.

CREATE OR REPLACE FUNCTION forward_formula(spot float,quota float,base float,tenor float) RETURNS FLOAT AS $$
        BEGIN
                RETURN spot * (((1 + (quota * (tenor / 360))) / (1 + (base * (tenor / 360)))));
        END;
$$ LANGUAGE plpgsql;


CREATE OR REPLACE VIEW public."FwdRatesView"
 AS
 SELECT 
    fr.id,
    forward_formula(r.buy,murcv.loan, murv.deposit,t.tenor ) AS "bid",
    forward_formula(r.sell,murcv.deposit, murv.loan,t.tenor ) AS "ask",
    murcv.deposit AS "cvDeposit",
    murcv.loan AS "cvLoan",
    murv.deposit AS "vDeposit",
    murv.loan AS "vLoan",
    r.buy,
    r.sell,
    murv."currencyId" AS "currencyIdValue",
    murv."tenorId",
    murcv."currencyId" AS "currencyIdCv",
    murcv."userSessionId",
    r."currencyId",
    fr.date,
    us."sessionId",
    fr."mmkUserRatesValueId",
    fr."mmkUserRatesCvId",
    fr."rateId"
   FROM "FwdRates" fr
     JOIN "MmkRate" murv ON fr."mmkUserRatesValueId" = murv.id
     JOIN "MmkRate" murcv ON fr."mmkUserRatesCvId" = murcv.id
     JOIN "Rate" r ON fr."rateId" = r.id
     JOIN "UserSession" us ON us.id = murcv."userSessionId"
     JOIN "Tenor" t ON t.id = murv."tenorId"
     ;

-- This is an empty migration.

--
-- TOC entry 331 (class 1259 OID 1552905)
-- Name: FwdBestRatesHistory; Type: VIEW; Schema: public; Owner: -
--

CREATE
OR REPLACE VIEW "FwdBestRatesHistory" AS (
    SELECT
        fr.id AS "fwdRatesId",
        fr.bid,
        fr.ask,
        fr."tenorId",
        fr."currencyIdCv" AS "currencyId",
        fr."userSessionId",
        bf.type,
        us."sessionId"
    FROM
        "FwdRatesView" fr
        RIGHT JOIN "BestFwdRates" bf ON fr.id = bf."fwdRatesId"
        JOIN "UserSession" us on fr."userSessionId" = us.id
);


--
-- TOC entry 332 (class 1259 OID 1552910)
-- Name: FwdBestMarketRate; Type: VIEW; Schema: public; Owner: -
--

CREATE OR REPLACE VIEW "FwdBestMarketRate" AS
(
  SELECT
    bfr."fwdRatesId",
    bfr.bid,
    bfr.ask,
    bfr.type,
    bfr."userSessionId",
    bfr."currencyId",
    bfr."tenorId",
    us."sessionId",
    c.name AS currency,
    t.tenor,
    u.fullname

   FROM "FwdBestRatesHistory" bfr
     JOIN "Currency" c ON bfr."currencyId" = c.id
     JOIN "Tenor" t ON bfr."tenorId" = t.id
     JOIN "UserSession" us ON bfr."userSessionId" = us.id 
     JOIN "User" u on (us."userId" = u.id)
  WHERE (bfr."fwdRatesId" IN ( SELECT max("FwdBestRatesHistory"."fwdRatesId") AS max
           FROM "FwdBestRatesHistory"
          GROUP BY "FwdBestRatesHistory".type, us."sessionId", "FwdBestRatesHistory"."currencyId", "FwdBestRatesHistory"."tenorId"))
);


--
-- TOC entry 334 (class 1259 OID 1552920)
-- Name: FwdFirstQuotation; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public."FwdFirstQuotation" AS
 SELECT
 	fr.id,
    fr."bid",
    fr."ask",
    fr."mmkUserRatesValueId",
    fr."mmkUserRatesCvId",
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
   FROM (((public."FwdRatesView" fr
     JOIN public."UserSession" us ON ((fr."userSessionId" = us.id)))
     JOIN public."User" u ON ((us."userId" = u.id)))
     JOIN public."Currency" c ON ((fr."currencyId" = c.id)))
     JOIN public."Tenor" t ON ((fr."tenorId" = t.id))
  WHERE (fr.id IN ( SELECT min(fr_1.id) AS min
           FROM public."FwdRatesView" fr_1
          GROUP BY fr_1."userSessionId", fr_1."currencyId", fr_1."tenorId"));


--
-- TOC entry 338 (class 1259 OID 1566069)
-- Name: FwdBestDealers; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public."FwdBestDealers" AS
 SELECT a.id,
    a.amount,
    a.finished,
    a."transactionId",
    a.price,
    a."dealerId",
    a."time",
    a.type,
    a."tenorId",
	a."currencyId"
   FROM (( SELECT c.id,
            c.amount,
            c.finished,
            c."transactionId",
		  	c."tenorId",
		  	c."currencyId",
            cd.price,
            cd."dealerId",
            t."time",
            t.type
           FROM ((public."ForwardCorporate" c
             JOIN public."ForwardCorporateDeal" cd ON ((c.id = cd."corporateId")))
             JOIN public."FwdTransaction" t ON ((t.id = c."transactionId")))
          WHERE (t.type = true)) a
     JOIN ( SELECT min("ForwardCorporateDeal".price) AS prices,
            "ForwardCorporateDeal"."corporateId"
           FROM public."ForwardCorporateDeal"
          GROUP BY "ForwardCorporateDeal"."corporateId") b ON (((a.price = b.prices) AND (a.id = b."corporateId"))))
UNION
 SELECT a.id,
    a.amount,
    a.finished,
    a."transactionId",
    a.price,
    a."dealerId",
    a."time",
    a.type,
    a."tenorId",
	a."currencyId"
   FROM (( SELECT c.id,
            c.amount,
            c.finished,
            c."transactionId",
		  	c."tenorId",
		  	c."currencyId",
            cd.price,
            cd."dealerId",
            t."time",
            t.type
           FROM ((public."ForwardCorporate" c
             JOIN public."ForwardCorporateDeal" cd ON ((c.id = cd."corporateId")))
             JOIN public."FwdTransaction" t ON ((t.id = c."transactionId")))
          WHERE (t.type = false)) a
     JOIN ( SELECT max("ForwardCorporateDeal".price) AS prices,
            "ForwardCorporateDeal"."corporateId"
           FROM public."ForwardCorporateDeal"
          GROUP BY "ForwardCorporateDeal"."corporateId") b ON (((a.price = b.prices) AND (a.id = b."corporateId"))));


CREATE OR REPLACE VIEW public."FwdBlotter"
 AS
 SELECT
 	t.id,
    t.type AS "action",
    fr.bid,
    fr.ask,
    s.direct AS amount,
    df."recipientId",
    u1.fullname AS "fullNameRecipient",
    fr."userSessionId" AS "senderId",
    u2.fullname AS "fullNameSender",
    fr."tenorId",
    tn.tenor,
    true AS finished,
    'DIRECT'::text AS market,
    fr."currencyId",
    c.name AS currency,
    t."time",
    fr."sessionId",
    CASE
        WHEN h."bestmmkUserRateDepositId" IS NULL OR h."bestmmkUserRateLoanId" IS NULL OR  h."bestMarketId" IS NULL THEN false
        ELSE true
    END AS "isHedged",
    CASE
        WHEN h."bestmmkUserRateDepositId" IS NULL THEN false
        ELSE true
    END AS "isDeposit",
    CASE
        WHEN h."bestmmkUserRateLoanId" IS NULL THEN false
        ELSE true
    END AS "isLoan",
    CASE
        WHEN h."bestMarketId" IS NULL THEN false
        ELSE true
    END AS "isSpot",
    h.id as "hedgedId"
   FROM "DirectForward" df
     JOIN "FwdTransaction" t ON df."transactionId" = t.id
     JOIN "FwdRatesView" fr ON df."FwdRatesId" = fr.id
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
    nf.bid,
    nf.ask,
    nf.amount,
    nf."recipientId",
    u1.fullname AS "fullNameRecipient",
    nf."senderId",
    u2.fullname AS "fullNameSender",
    nf."tenorId",
    tn.tenor,
    nf.finished,
    'NEGOTIATE'::text AS market,
    nf."currencyId",
    c.name AS currency,
    t."time",
    us."sessionId",
    CASE
        WHEN h."bestmmkUserRateDepositId" IS NULL OR h."bestmmkUserRateLoanId" IS NULL OR  h."bestMarketId" IS NULL THEN false
        ELSE true
    END AS "isHedged",
    CASE
        WHEN h."bestmmkUserRateDepositId" IS NULL THEN false
        ELSE true
    END AS "isDeposit",
    CASE
        WHEN h."bestmmkUserRateLoanId" IS NULL THEN false
        ELSE true
    END AS "isLoan",
    CASE
        WHEN h."bestMarketId" IS NULL THEN false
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
    fcb.price AS bid,
    '-1'::integer AS ask,
    fcb.amount,
    fcb."dealerId" AS "recipientId",
    u1.fullname AS "fullNameRecipient",
    '-1'::integer AS "senderId",
    'Corporate'::text AS "fullNameSender",
    fcb."tenorId",
    tn.tenor,
    fcb.finished,
    'CORPORATE'::text AS market,
    fcb."currencyId",
    c.name AS currency,
    t."time",
    us."sessionId",
    CASE
        WHEN h."bestmmkUserRateDepositId" IS NULL OR h."bestmmkUserRateLoanId" IS NULL OR  h."bestMarketId" IS NULL THEN false
        ELSE true
    END AS "isHedged",
    CASE
        WHEN h."bestmmkUserRateDepositId" IS NULL THEN false
        ELSE true
    END AS "isDeposit",
    CASE
        WHEN h."bestmmkUserRateLoanId" IS NULL THEN false
        ELSE true
    END AS "isLoan",
    CASE
        WHEN h."bestMarketId" IS NULL THEN false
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
-- Name: MmkUserBlotter; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public."FwdUserBlotter" AS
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
