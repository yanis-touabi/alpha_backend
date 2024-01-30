-- SQLBook: Code
-- This is an empty migration.

--
-- TOC entry 323 (class 1259 OID 1544502)
-- Name: FirstSpotQuotation; Type: VIEW; Schema: public; Owner: -
--

--
-- TOC entry 331 (class 1259 OID 1552905)
-- Name: MmkBestRatesHistory; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public."MmkBestRatesHistory" AS
 SELECT (bmur.id)::bigint AS id,
    mur.id AS "mmkRateId",
    mur.deposit,
    mur.loan,
    mur."tenorId",
    mur."currencyId",
    mur."userSessionId",
    bmur.type,
    us."sessionId"
   FROM ((public."MmkRate" mur
     RIGHT JOIN public."BestMmkRates" bmur ON ((mur.id = bmur."mmkRateId")))
     JOIN public."UserSession" us ON ((us.id = mur."userSessionId")));


--
-- TOC entry 332 (class 1259 OID 1552910)
-- Name: MmkBestMarketRate; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public."MmkBestMarketRate" AS
 SELECT row_number() OVER (ORDER BY bmr.id) AS id,
    bmr.id AS "MmkBestRatesHistoryId",
    bmr."mmkRateId",
    bmr.deposit,
    bmr.loan,
    bmr.type,
    bmr."userSessionId",
    us."sessionId",
    bmr."currencyId",
    bmr."tenorId",
    c.name AS currency,
    t.tenor,
    u.fullname
   FROM ((((public."MmkBestRatesHistory" bmr
     LEFT JOIN public."Currency" c ON ((bmr."currencyId" = c.id)))
     LEFT JOIN public."Tenor" t ON ((bmr."tenorId" = t.id)))
     LEFT JOIN public."UserSession" us ON ((bmr."userSessionId" = us.id)))
     JOIN public."User" u ON ((us."userId" = u.id)))
  WHERE (bmr.id IN ( SELECT max("MmkBestRatesHistory".id) AS max
           FROM public."MmkBestRatesHistory"
          GROUP BY "MmkBestRatesHistory".type, us."sessionId", "MmkBestRatesHistory"."currencyId", "MmkBestRatesHistory"."tenorId"));



--
-- TOC entry 334 (class 1259 OID 1552920)
-- Name: MmkFirstQuotation; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public."MmkFirstQuotation" AS
 SELECT m.id,
    m.deposit,
    m.loan,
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
   FROM (((public."MmkRate" m
     JOIN public."UserSession" us ON ((m."userSessionId" = us.id)))
     JOIN public."User" u ON ((us."userId" = u.id)))
     JOIN public."Currency" c ON ((m."currencyId" = c.id)))
     JOIN public."Tenor" t ON ((m."tenorId" = t.id))
  WHERE (m.id IN ( SELECT min(m_1.id) AS min
           FROM public."MmkRate" m_1
          GROUP BY m_1."userSessionId", m_1."currencyId", m_1."tenorId"));


--
-- TOC entry 337 (class 1259 OID 1557281)
-- Name: MmkTransactionRate; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public."MmkTransactionRate" AS
 SELECT t.id,
        CASE
            WHEN (t."bestMmkRatesLoanId" IS NULL) THEN s.rate
            ELSE ((ra.loan + rb.deposit) / (2)::double precision)
        END AS "dynamicRate",
        CASE
            WHEN (t."bestMmkRatesDepositId" IS NULL) THEN s.rate
            ELSE ra.loan
        END AS loan,
        CASE
            WHEN (t."sessionMmkRateId" IS NULL) THEN s.rate
            ELSE rb.deposit
        END AS deposit,
    t.type,
    t."time",
    t."bestMmkRatesLoanId",
    t."bestMmkRatesDepositId",
    t."sessionMmkRateId",
    sm."tenorId",
    tn.tenor
   FROM (((((public."MmkTransaction" t
     LEFT JOIN public."BestMmkRates" ba ON ((t."bestMmkRatesDepositId" = ba.id)))
     LEFT JOIN public."BestMmkRates" bb ON ((t."bestMmkRatesLoanId" = bb.id)))
     LEFT JOIN public."MmkRate" ra ON ((ba."mmkRateId" = ra.id)))
     LEFT JOIN public."MmkRate" rb ON ((bb."mmkRateId" = rb.id)))
	 LEFT JOIN public."SessionMmkRate" sm ON ((t."sessionMmkRateId" = sm.id))		
     LEFT JOIN public."Tenor" tn ON ((sm."tenorId" = tn.id))
     JOIN public."SessionMmkRate" s ON ((t."sessionMmkRateId" = s.id)));


--
-- TOC entry 338 (class 1259 OID 1566069)
-- Name: MmkBestDealers; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public."MmkBestDealers" AS
 SELECT a.id,
    a.amount,
    a.finished,
    a."transactionId",
    a.price,
    a."dynamicRate",
    a."dealerId",
    a."time",
    a."sessionMmkRateId",
    a.type,
    a."tenorId",
    a.tenor
   FROM (( SELECT c.id,
            c.amount,
            c.finished,
            c."transactionId",
            cd.price,
            t."dynamicRate",
            cd."dealerId",
            t."time",
            t."sessionMmkRateId",
            t.type,
            t."tenorId",
            t.tenor
           FROM ((public."MmkCorporate" c
             JOIN public."MmkCorporateDeal" cd ON ((c.id = cd."corporateId")))
             JOIN public."MmkTransactionRate" t ON ((t.id = c."transactionId")))
          WHERE (t.type = true)) a
     JOIN ( SELECT min("MmkCorporateDeal".price) AS prices,
            "MmkCorporateDeal"."corporateId"
           FROM public."MmkCorporateDeal"
          GROUP BY "MmkCorporateDeal"."corporateId") b ON (((a.price = b.prices) AND (a.id = b."corporateId"))))
UNION
 SELECT a.id,
    a.amount,
    a.finished,
    a."transactionId",
    a.price,
    a."dynamicRate",
    a."dealerId",
    a."time",
    a."sessionMmkRateId",
    a.type,
    a."tenorId",
    a.tenor
   FROM (( SELECT c.id,
            c.amount,
            c.finished,
            c."transactionId",
            cd.price,
            t."dynamicRate",
            cd."dealerId",
            t."time",
            t."sessionMmkRateId",
            t.type,
            t."tenorId",
            t.tenor
           FROM ((public."MmkCorporate" c
             JOIN public."MmkCorporateDeal" cd ON ((c.id = cd."corporateId")))
             JOIN public."MmkTransactionRate" t ON ((t.id = c."transactionId")))
          WHERE (t.type = false)) a
     JOIN ( SELECT max("MmkCorporateDeal".price) AS prices,
            "MmkCorporateDeal"."corporateId"
           FROM public."MmkCorporateDeal"
          GROUP BY "MmkCorporateDeal"."corporateId") b ON (((a.price = b.prices) AND (a.id = b."corporateId"))));


--
-- TOC entry 339 (class 1259 OID 1566074)
-- Name: MmkBlotter; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public."MmkBlotter" AS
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
    t."tenorId",
    t.tenor
   FROM (((((((((public."MmkTransactionRate" t
     JOIN public."DirectMmk" d ON ((t.id = d."transactionId")))
     JOIN public."MmkRate" r ON ((d."mmkRateId" = r.id)))
     JOIN public."UserSession" us ON ((r."userSessionId" = us.id)))
     JOIN public."User" u ON ((us."userId" = u.id)))
     JOIN public."UserSession" uss ON ((d."recipientId" = uss.id)))
     JOIN public."User" uu ON ((uss."userId" = uu.id)))
     JOIN public."SessionMmkRate" s ON ((t."sessionMmkRateId" = s.id)))
     JOIN public."Session" se ON ((s."sessionId" = se.id)))
     JOIN public."Currency" c ON ((s."currencyId" = c.id)))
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
    t."tenorId",
    t.tenor
   FROM ((((((((public."MmkTransactionRate" t
     JOIN public."NegotiateMmk" d ON ((t.id = d."transactionId")))
     JOIN public."UserSession" us ON ((d."senderId" = us.id)))
     JOIN public."User" u ON ((us."userId" = u.id)))
     JOIN public."UserSession" uss ON ((d."recipientId" = uss.id)))
     JOIN public."User" uu ON ((uss."userId" = uu.id)))
     JOIN public."SessionMmkRate" s ON ((t."sessionMmkRateId" = s.id)))
     JOIN public."Session" se ON ((s."sessionId" = se.id)))
     JOIN public."Currency" c ON ((s."currencyId" = c.id)))
  WHERE (t.type IS NOT NULL)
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
    d.tenor
   FROM (((((public."MmkBestDealers" d
     JOIN public."UserSession" us ON ((d."dealerId" = us.id)))
     JOIN public."User" u ON ((us."userId" = u.id)))
     JOIN public."SessionRate" s ON ((d."sessionMmkRateId" = s.id)))
     JOIN public."Session" se ON ((s."sessionId" = se.id)))
     JOIN public."Currency" c ON ((s."currencyId" = c.id)));

--
-- TOC entry 340 (class 1259 OID 1566079)
-- Name: MmkUserBlotter; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public."MmkUserBlotter" AS
 SELECT 
    mb.id,
    us.id AS "usId",
    mb.market,
    mb."senderId",
    mb."recipientId",
        CASE
            WHEN mb.action THEN mb.deposit
            ELSE mb.loan
        END AS price,
        CASE
            WHEN (us.id = mb."senderId") THEN (NOT mb.action)
            ELSE mb.action
        END AS action,
    mb."dynamicRate",
    mb.amount,
    mb."sessionId",
    mb."currencyId",
    mb."tenorId"
   FROM (public."UserSession" us
     JOIN public."MmkBlotter" mb ON (((us.id = mb."recipientId") OR (us.id = mb."senderId"))));

--
-- TOC entry 342 (class 1259 OID 1566089)
-- Name: MmkFullUserDynamicView; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public."MmkFullUserDynamicView" AS
 SELECT 
    a."usId",
    (s."startedPos" + a.amount) AS amount,
    COALESCE(a."avgLoan", (0)::double precision) AS "avgLoan",
    COALESCE(a."avgDeposit", (0)::double precision) AS "avgDeposit",
    a."sessionId",
    a."currencyId",
    a."tenorId"
   FROM (( SELECT um."usId",
            sum(
                CASE
                    WHEN um.action THEN (- um.amount)
                    ELSE um.amount
                END) AS amount,
            avg(
                CASE
                    WHEN um.action THEN um.price
                END) AS "avgDeposit",
            avg(
                CASE
                    WHEN (NOT um.action) THEN um.price
                END) AS "avgLoan",
            um."sessionId",
            um."currencyId",
            um."tenorId"
           FROM public."MmkUserBlotter" um
          GROUP BY um."usId", um."sessionId", um."currencyId", um."tenorId") a
     JOIN public."Session" s ON ((a."sessionId" = s.id)));

--
-- TOC entry 330 (class 1259 OID 1548576)
-- Name: MmkLastQotation; Type: VIEW; Schema: public; Owner: -
--

--
-- TOC entry 333 (class 1259 OID 1552915)
-- Name: MmkLastQuotation; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public."MmkLastQuotation" AS
 SELECT m.id,
    m.deposit,
    m.loan,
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
   FROM (((public."MmkRate" m
     JOIN public."UserSession" us ON ((m."userSessionId" = us.id)))
     JOIN public."User" u ON ((us."userId" = u.id)))
     JOIN public."Currency" c ON ((m."currencyId" = c.id)))
     JOIN public."Tenor" t ON ((m."tenorId" = t.id))
  WHERE (m.id IN ( SELECT max(m_1.id) AS max
           FROM public."MmkRate" m_1
          GROUP BY m_1."userSessionId", m_1."currencyId", m_1."tenorId"));

--
-- TOC entry 343 (class 1259 OID 1566094)
-- Name: LastMmkSessioMmknRatType: VIEW; Schema: public; Owner: -
--

CREATE VIEW public."MmkLastSessionRate" AS
 SELECT id,
    rate,
    state,
    "sessionId",
    "currencyId",
    "tenorId",
    date
   FROM public."SessionMmkRate" s
  WHERE (id IN ( SELECT max(s_1.id) AS max
           FROM public."SessionMmkRate" s_1
          GROUP BY s_1."sessionId", s_1."currencyId", s_1."tenorId"));


--
-- TOC entry 341 (class 1259 OID 1566084)
-- Name: MmkCentralRates; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public."MmkCentralRates" AS
 SELECT
        CASE
            WHEN (sr.state = 2) THEN sr.rate
            WHEN (bm.loan IS NULL) THEN sr.rate
            ELSE bm.loan
        END AS loan,
        CASE
            WHEN (sr.state = 2) THEN sr.rate
            WHEN (bm.deposit IS NULL) THEN sr.rate
            ELSE bm.deposit
        END AS deposit,
    sr."sessionId",
    sr."currencyId",
    sr."tenorId",
    sr.state
   FROM ((( SELECT DISTINCT
                CASE
                    WHEN bm_1.type THEN bmn.loan
                    ELSE bm_1.loan
                END AS loan,
                CASE
                    WHEN bm_1.type THEN bm_1.deposit
                    ELSE bmn.deposit
                END AS deposit,
            bm_1."sessionId",
            bm_1."currencyId",
            bm_1."tenorId"
           FROM (public."MmkBestMarketRate" bm_1
             JOIN public."MmkBestMarketRate" bmn ON (((bmn."sessionId" = bm_1."sessionId") AND (bmn."currencyId" = bm_1."currencyId") AND (bmn."tenorId" = bm_1."tenorId") AND (bmn.type <> bm_1.type))))) bm
     JOIN public."Session" s ON ((s.id = bm."sessionId")))
     RIGHT JOIN ( SELECT sr_1.id,
            sr_1.rate,
            sr_1.state,
            sr_1."sessionId",
            sr_1."currencyId",
            sr_1."tenorId",
            sr_1.date
           FROM public."SessionMmkRate" sr_1
          WHERE (sr_1.id IN ( SELECT max(sr_2.id) AS id
                   FROM public."SessionMmkRate" sr_2
                  GROUP BY sr_2."sessionId", sr_2."currencyId", sr_2."tenorId"))) sr ON (((sr."sessionId" = bm."sessionId") AND (sr."currencyId" = bm."currencyId") AND (sr."tenorId" = bm."tenorId"))));


--
-- TOC entry 344 (class 1259 OID 1566098)
-- Name: MmkDynamicRate; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public."MmkDynamicRate" AS
 SELECT fd."usId",
        CASE
            WHEN ((fd.amount > (0)::double precision) AND (fd."avgLoan" > (0)::double precision)) THEN (fd.amount * (sc.deposit - fd."avgLoan"))
            WHEN ((fd.amount < (0)::double precision) AND (fd."avgDeposit" > (0)::double precision)) THEN (fd.amount * (fd."avgDeposit" - sc.loan))
            ELSE (0)::double precision
        END AS "dynamicPnl",
    sc."sessionId",
    sc."currencyId",
    sc."tenorId",
    fd.amount
   FROM (public."MmkFullUserDynamicView" fd
     JOIN public."MmkCentralRates" sc ON (((fd."sessionId" = sc."sessionId") AND (fd."currencyId" = sc."currencyId") AND (fd."tenorId" = sc."tenorId"))));

--
-- TOC entry 335 (class 1259 OID 1552925)
-- Name: MmkMarketRate; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public."MmkMarketRate" AS
 SELECT "MmkLastQuotation".id,
    "MmkLastQuotation".deposit,
    "MmkLastQuotation".loan,
    "MmkLastQuotation"."currencyId",
    "MmkLastQuotation"."userSessionId",
    "MmkLastQuotation"."userId",
    "MmkLastQuotation".email,
    "MmkLastQuotation".baned,
    "MmkLastQuotation".created,
    "MmkLastQuotation"."lastLogin",
    "MmkLastQuotation"."currencyName",
    "MmkLastQuotation".fullname,
    "MmkLastQuotation"."sessionId",
    "MmkLastQuotation"."tenorId"
   FROM public."MmkLastQuotation"
EXCEPT
 SELECT "MmkFirstQuotation".id,
    "MmkFirstQuotation".deposit,
    "MmkFirstQuotation".loan,
    "MmkFirstQuotation"."currencyId",
    "MmkFirstQuotation"."userSessionId",
    "MmkFirstQuotation"."userId",
    "MmkFirstQuotation".email,
    "MmkFirstQuotation".baned,
    "MmkFirstQuotation".created,
    "MmkFirstQuotation"."lastLogin",
    "MmkFirstQuotation"."currencyName",
    "MmkFirstQuotation".fullname,
    "MmkFirstQuotation"."sessionId",
    "MmkFirstQuotation"."tenorId"
   FROM public."MmkFirstQuotation";

--
-- TOC entry 345 (class 1259 OID 1566103)
-- Name: MmkRank; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public."MmkRank" AS
 SELECT row_number() OVER (PARTITION BY a."sessionId" ORDER BY (b."staticPnl" + a."dynamicPnl") DESC) AS rank,
    a."usId" AS "userSessionId",
    a."dynamicPnl",
    b."staticPnl",
    a."sessionId",
    (b."staticPnl" + a."dynamicPnl") AS "position"
   FROM (( SELECT "MmkDynamicRate"."usId",
            sum("MmkDynamicRate"."dynamicPnl") AS "dynamicPnl",
            "MmkDynamicRate"."sessionId"
           FROM public."MmkDynamicRate"
          GROUP BY "MmkDynamicRate"."usId", "MmkDynamicRate"."sessionId") a
     JOIN ( SELECT "UserScore"."userSessionId" AS "usId",
            sum("UserScore"."staticPnl") AS "staticPnl",
            "UserSession"."sessionId"
           FROM (public."UserScore"
             JOIN public."UserSession" ON (("UserScore"."userSessionId" = "UserSession".id)))
          GROUP BY "UserScore"."userSessionId", "UserSession"."sessionId") b ON ((a."usId" = b."usId")));


--
-- TOC entry 336 (class 1259 OID 1552930)
-- Name: MmkRealBestMarket; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public."MmkRealBestMarket" AS
 SELECT m.id,
    m.deposit,
    m.loan,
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
   FROM public."MmkMarketRate" m
  WHERE (m.id IN ( SELECT max(m_1.id) AS id
           FROM ((public."MmkMarketRate" m_1
             JOIN public."SocketToken" s ON ((s."userId" = m_1."userSessionId")))
             JOIN ( SELECT min(m_2.deposit) AS deposit,
                    m_2."sessionId",
                    m_2."currencyId",
                    m_2."tenorId"
                   FROM (public."MmkMarketRate" m_2
                     JOIN public."SocketToken" s_1 ON ((s_1."userId" = m_2."userSessionId")))
                  GROUP BY m_2."sessionId", m_2."currencyId", m_2."tenorId") b ON (((m_1.deposit = b.deposit) AND (m_1."sessionId" = b."sessionId") AND (m_1."currencyId" = b."currencyId") AND (m_1."tenorId" = b."tenorId"))))
          GROUP BY m_1."sessionId", m_1."currencyId", m_1."tenorId"))
UNION
 SELECT m.id,
    m.deposit,
    m.loan,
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
   FROM public."MmkMarketRate" m
  WHERE (m.id IN ( SELECT max(m_1.id) AS id
           FROM ((public."MmkMarketRate" m_1
             JOIN public."SocketToken" s ON ((s."userId" = m_1."userSessionId")))
             JOIN ( SELECT max(m_2.loan) AS loan,
                    m_2."sessionId",
                    m_2."currencyId",
                    m_2."tenorId"
                   FROM (public."MmkMarketRate" m_2
                     JOIN public."SocketToken" s_1 ON ((s_1."userId" = m_2."userSessionId")))
                  GROUP BY m_2."sessionId", m_2."currencyId", m_2."tenorId") b ON (((m_1.loan = b.loan) AND (m_1."sessionId" = b."sessionId") AND (m_1."currencyId" = b."currencyId") AND (m_1."tenorId" = b."tenorId"))))
          GROUP BY m_1."sessionId", m_1."currencyId", m_1."tenorId"));