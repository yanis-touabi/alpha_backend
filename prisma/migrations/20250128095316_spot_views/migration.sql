-- SQLBook: Code
-- This is an empty migration.

CREATE OR REPLACE VIEW public."SessionCurrencyView" AS
    SELECT
		sc."id",
        sc."sessionId",
		sc."baseCurrencyId",
		bc."name" AS "baseCurrencyName",
		sc."currencyId",
		c.name AS "currencyName"
    FROM "SessionCurrency" sc
    JOIN "Currency" c ON sc."currencyId" = c.id
    JOIN "Currency" bc ON sc."baseCurrencyId" = bc.id;

CREATE OR REPLACE VIEW public."DefaultSessionCurrencyView" AS
    SELECT
		sc."id",
        sc."sessionId",
		sc."baseCurrencyId",
		bc."name" AS "baseCurrencyName",
		sc."currencyId",
		c.name AS "currencyName"
    FROM "SessionCurrency" sc
    JOIN "Session" s ON s."defaultCurrencyId" = sc."baseCurrencyId"
    JOIN "Currency" c ON sc."currencyId" = c.id
    JOIN "Currency" bc ON sc."baseCurrencyId" = bc.id;

CREATE OR REPLACE VIEW public."TeamInfo" AS
    SELECT 
        t.id AS "teamId",
        t.name,
        t.status,
        COUNT(DISTINCT ut."userId") AS "nbrUser",
        COALESCE( 
            ARRAY_AGG(DISTINCT utp."marketId") FILTER (WHERE utp."marketId" IS NOT NULL), 
            '{}' ) 
        AS "markets",
        t."sessionId",
        s."name" AS "sessionName"
    FROM "Team" t
    JOIN "Session" s ON t."sessionId" = s.id
    LEFT JOIN "UserTeam" ut ON t.id = ut."teamId"
    LEFT JOIN "UserTeamPrivilege" utp ON ut.id = utp."userTeamId"
    GROUP BY t.id, t.name, t."sessionId", s.name;



CREATE OR REPLACE VIEW public."UserTeamDetails" AS
    SELECT 
        ut.id,
        t.name,
        t."sessionId",
		s."starting",
        ut."userId",
        ut."teamId",
        ut."isLoggedIn",
        ut."login",
        ut."isBanned",
        ut."creationDate",
		u."fullname",
		u."email",
		u."baned",
		u."role",
		u."created",
		u."lastLogin"
    FROM "UserTeam" ut
    JOIN "Team" t ON ut."teamId"=t.id
	JOIN "Session" s ON t."sessionId"=s.id
	JOIN "User" u ON ut."userId"=u.id;

CREATE OR REPLACE VIEW public."UserTeamPrivilegeDetails" AS
    SELECT 
        ut.id,
        t.name,
        t."sessionId",
        s."starting",
        ut."userId",
        ut."teamId",
        ut."isLoggedIn",
        ut."login",
        ut."isBanned",
        ut."creationDate",
        u."fullname",
        u."email",
        u."baned",
        u."role",
        u."created",
        u."lastLogin",
        utp."marketId",
        utp."canDirect",
        utp."canNegotiate",
        utp."canCorporate",
        utp."isPlayer"
    FROM "UserTeam" ut
    JOIN "Team" t ON ut."teamId" = t.id
    JOIN "Session" s ON t."sessionId" = s.id
    JOIN "User" u ON ut."userId" = u.id
    JOIN "UserTeamPrivilege" utp ON ut.id = utp."userTeamId"
    WHERE utp."isPlayer" = True ;

CREATE OR REPLACE VIEW public."LastUserTeamPrivilege" AS
    SELECT
        utp.id,
        utp."marketId",
        utp."userTeamId",
        t.id AS "teamId",
        t."name" AS "teamName",
        t."sessionId",
        u."id" AS "userId",
        utp."isPlayer",
        utp."canDirect",
        utp."canNegotiate",
        utp."canCorporate",
        utp."created"
    FROM "UserTeamPrivilege" utp
    JOIN "UserTeam" ut ON utp."userTeamId" = ut.id
    JOIN "Team" t ON ut."teamId" = t.id
    JOIN "User" u ON ut."userId" = u.id
    WHERE (utp.id IN (SELECT max(utp_1.id) AS max
                FROM "UserTeamPrivilege" utp_1
                GROUP BY utp_1."marketId", utp_1."userTeamId"));


CREATE OR REPLACE VIEW public."SpotFirstQuotation" AS  SELECT m.id,
    m.buy,
    m.sell,
    m."sessionCurrencyId",
    c."currencyId",
    c."baseCurrencyId",
    m."userTeamId",
    us."userId",
    us."teamId",
    us.name,
    u.email,
    u.baned,
    u.created,
    u."lastLogin",
    c."currencyName",
    c."baseCurrencyName",
    u.fullname,
    us."sessionId"
   FROM ((("SpotRate" m
     JOIN "UserTeamDetails" us ON ((m."userTeamId" = us.id)))
     JOIN "User" u ON ((us."userId" = u.id)))
     JOIN "SessionCurrencyView" c ON ((m."sessionCurrencyId" = c.id)))
  WHERE (m.id IN ( SELECT min(m_1.id) AS min
           FROM "SpotRate" m_1
          GROUP BY m_1."userTeamId", m_1."sessionCurrencyId"));

CREATE OR REPLACE VIEW public."SpotLastQuotation" AS  SELECT m.id,
    m.buy,
    m.sell,
    m."sessionCurrencyId",
    c."currencyId",
    c."baseCurrencyId",
    m."userTeamId",
    us."teamId",
    us."userId",
    u.email,
    u.baned,
    u.created,
    u."lastLogin",
    c."currencyName",
    c."baseCurrencyName",
    u.fullname,
    us."sessionId"
   FROM ((("SpotRate" m
     JOIN "UserTeamDetails" us ON ((m."userTeamId" = us.id)))
     JOIN "User" u ON ((us."userId" = u.id)))
     JOIN "SessionCurrencyView" c ON ((m."sessionCurrencyId" = c.id)))
  WHERE (m.id IN ( SELECT max(m_1.id) AS max
           FROM "SpotRate" m_1
          GROUP BY m_1."userTeamId", m_1."sessionCurrencyId"));

-- begin change
CREATE OR REPLACE VIEW public."SpotTeamLastQuotation" AS  SELECT m.id,
    m.buy,
    m.sell,
    m."sessionCurrencyId",
    c."currencyId",
    c."baseCurrencyId",
    us."teamId",
    us."id" AS "userTeamId",
    t."name",
    c."currencyName",
    c."baseCurrencyName",
    us."sessionId"
   FROM (("SpotRate" m
     JOIN "UserTeamDetails" us ON ((m."userTeamId" = us.id)))
     JOIN "Team" t On ((us."teamId" = t.id))
     JOIN "SessionCurrencyView" c ON ((m."sessionCurrencyId" = c.id)))
  WHERE (m.id IN ( SELECT max(m_1.id) AS max
           FROM "SpotRate" m_1
           JOIN "UserTeam" us_1 ON ((m_1."userTeamId" = us_1.id))
          GROUP BY us_1."teamId", m_1."sessionCurrencyId"));
-- end change

CREATE OR REPLACE VIEW public."SpotMarketRate" AS  SELECT m.id,
    m.buy,
    m.sell,
    m."sessionCurrencyId",
    m."currencyId",
    m."baseCurrencyId",
    m."userTeamId",
    m."teamId",
    m."userId",
    m.email,
    m.baned,
    m.created,
    m."lastLogin",
    m."currencyName",
    m."baseCurrencyName",
    m.fullname,
    m."sessionId"
   FROM (( SELECT m_1.id,
            m_1.buy,
            m_1.sell,
            m_1."sessionCurrencyId",
            c."currencyId",
            c."baseCurrencyId",
            m_1."userTeamId",
            us."teamId",
            us."userId",
            u.email,
            u.baned,
            u.created,
            u."lastLogin",
            c."currencyName",
            c."baseCurrencyName",
            u.fullname,
            us."sessionId"
           FROM ((("SpotRate" m_1
             JOIN "UserTeamDetails" us ON ((m_1."userTeamId" = us.id)))
             JOIN "User" u ON ((us."userId" = u.id)))
             JOIN "SessionCurrencyView" c ON ((m_1."sessionCurrencyId" = c.id)))
          WHERE (m_1.id IN ( SELECT max(m_1_1.id) AS max
                   FROM "SpotRate" m_1_1
                  GROUP BY m_1_1."userTeamId", m_1_1."sessionCurrencyId"))) m
     JOIN "SocketToken" st ON ((m."userTeamId" = st."userId")));

-- begin change
CREATE OR REPLACE VIEW public."SpotTeamMarketRate" AS  SELECT m.id,
    m.buy,
    m.sell,
    m."sessionCurrencyId",
    m."currencyId",
    m."baseCurrencyId",
    m."userTeamId",
    m."teamId",
    m."name",
    m."currencyName",
    m."baseCurrencyName",
    m."sessionId"
   FROM (( SELECT m_1.id,
            m_1.buy,
            m_1.sell,
            m_1."sessionCurrencyId",
            c."currencyId",
            c."baseCurrencyId",
            us."id" AS "userTeamId",
            us."teamId",
            us."name",
            c."currencyName",
            c."baseCurrencyName",
            us."sessionId"
           FROM (("SpotRate" m_1
             JOIN "UserTeamDetails" us ON ((m_1."userTeamId" = us.id)))
             JOIN "SessionCurrencyView" c ON ((m_1."sessionCurrencyId" = c.id)))
          WHERE (m_1.id IN ( SELECT max(m_1_1.id) AS max
                   FROM "SpotRate" m_1_1
                   JOIN "UserTeam" us_1 ON ((m_1_1."userTeamId" = us_1.id))
                  GROUP BY us_1."teamId", m_1_1."sessionCurrencyId"))) m
     JOIN "SocketToken" st ON ((m."userTeamId" = st."userId")));
-- end change

CREATE OR REPLACE VIEW public."SpotBestRateHistory" AS  SELECT (bf.id)::bigint AS id,
    fr.id AS "rateId",
    fr.sell,
    fr.buy,
    fr."sessionCurrencyId",
    fr."currencyId",
    fr."baseCurrencyId",
    fr."currencyName",
    fr."baseCurrencyName",
    fr."userTeamId",
    fr."teamId",
    fr."userId", 
    bf.type,
    fr."sessionId"
   FROM ("SpotMarketRate" fr
     RIGHT JOIN "BestSpotRate" bf ON ((fr.id = bf."spotRateId")));

-- begin change
CREATE OR REPLACE VIEW public."SpotTeamBestRateHistory" AS  SELECT (bf.id)::bigint AS id,
    fr.id AS "rateId",
    fr.sell,
    fr.buy,
    fr."sessionCurrencyId",
    fr."currencyId",
    fr."baseCurrencyId",
    fr."currencyName",
    fr."baseCurrencyName",
    fr."userTeamId",
    fr."teamId",
    fr."name",
    bf.type,
    fr."sessionId"
   FROM ("SpotTeamMarketRate" fr
     RIGHT JOIN "BestSpotRate" bf ON ((fr.id = bf."spotRateId")));
-- end change


CREATE OR REPLACE VIEW public."SpotBestMarketRate" AS  SELECT bfr."rateId" AS id,
    (bfr.id)::integer AS "bestSpotId",
    bfr.sell,
    bfr.buy,
    bfr.type,
    bfr."userTeamId",
    us."teamId",
    us.name AS "teamName",
    us."userId",
    u.email,
    u.baned,
    u.created,
    u."lastLogin",
    bfr."sessionCurrencyId",
    bfr."currencyId",
    bfr."baseCurrencyId",
    us."sessionId",
    bfr."currencyName",
    bfr."baseCurrencyName",
    u.fullname
   FROM ((("SpotBestRateHistory" bfr
     JOIN "UserTeamDetails" us ON ((bfr."userTeamId" = us.id)))
     JOIN "User" u ON ((us."userId" = u.id))))
  WHERE (bfr.id IN ( SELECT max("SpotBestRateHistory".id) AS max
           FROM ("SpotBestRateHistory"
             JOIN "SocketToken" st ON (("SpotBestRateHistory"."userTeamId" = st."userId")))
          GROUP BY "SpotBestRateHistory".type, "SpotBestRateHistory"."sessionId", "SpotBestRateHistory"."sessionCurrencyId"));

-- begin change
CREATE OR REPLACE VIEW public."SpotTeamBestMarketRate" AS  SELECT bfr."rateId" AS id,
    (bfr.id)::integer AS "bestSpotId",
    bfr.sell,
    bfr.buy,
    bfr.type,
    bfr."userTeamId",
    us."teamId",
    us."name",
    us."userId",
    bfr."sessionCurrencyId",
    bfr."currencyId",
    bfr."baseCurrencyId",
    us."sessionId",
    bfr."currencyName",
    bfr."baseCurrencyName"
   FROM (("SpotTeamBestRateHistory" bfr
     JOIN "UserTeamDetails" us ON ((bfr."userTeamId" = us.id))))
  WHERE (bfr.id IN ( SELECT max("SpotTeamBestRateHistory".id) AS max
           FROM ("SpotTeamBestRateHistory"
             JOIN "SocketToken" st ON (("SpotTeamBestRateHistory"."userTeamId" = st."userId")))
          GROUP BY "SpotTeamBestRateHistory".type, "SpotTeamBestRateHistory"."sessionId", "SpotTeamBestRateHistory"."sessionCurrencyId"));
-- end change


CREATE OR REPLACE VIEW public."SpotTransactionRate" AS  SELECT t.id,
        CASE
            WHEN (t."bestSpotRateAskId" IS NULL OR t."bestSpotRateBidId" IS NULL) THEN s.rate
            ELSE ((COALESCE(ra.buy, 0) + COALESCE(rb.sell, 0)) / 2.0)
        END AS "dynamicRate",
        CASE
            WHEN (t."bestSpotRateAskId" IS NULL) THEN s.rate
            ELSE ra.buy
        END AS ask,
        CASE
            WHEN (t."bestSpotRateBidId" IS NULL) THEN s.rate
            ELSE rb.sell
        END AS bid,
    t.type,
    t."time",
    t."sessionRateId",
    t."bestSpotRateAskId",
    t."bestSpotRateBidId"
   FROM ((((("SpotTransaction" t
     LEFT JOIN "BestSpotRate" ba ON ((t."bestSpotRateAskId" = ba.id)))
     LEFT JOIN "BestSpotRate" bb ON ((t."bestSpotRateBidId" = bb.id)))
     LEFT JOIN "SpotRate" ra ON ((ba."spotRateId" = ra.id)))
     LEFT JOIN "SpotRate" rb ON ((bb."spotRateId" = rb.id)))
     JOIN "SessionRate" s ON ((t."sessionRateId" = s.id)));

-- begin change
CREATE OR REPLACE VIEW public."TeamNegotiateSpot" AS  SELECT
    ns.id,
    ns.amount,
    ns.buy,
    ns.sell,
    ns.notif,
    ns.finished,
    ns."recipientId",
    us."teamId" AS "recipientTeamId",
    t1.name AS "recipientTeamName",
    ns."senderId",
    uss."teamId" AS "senderTeamId",
    t2.name AS "senderTeamName", 
    ns."transactionId"
   FROM "NegotiateSpot" ns
    JOIN "UserTeam" us ON (ns."recipientId" = us."id")
    JOIN "Team" t1 ON (us."teamId" = t1.id)
    JOIN "UserTeam" uss ON (ns."senderId" = uss."id")
    JOIN "Team" t2 ON (uss."teamId" = t2.id);
-- end change

-- begin change
CREATE OR REPLACE VIEW public."GeneralSpotQuotation" AS
    SELECT m.id,
    m.buy,
    m.sell,
    m."userTeamId",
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
FROM "SpotRate" m
JOIN "UserTeam" ut ON (m."userTeamId" = ut.id)    
JOIN "Team" t ON (ut."teamId" = t.id)   
JOIN "User" u ON (ut."userId" = u.id)
JOIN "SessionCurrencyView" sc ON (m."sessionCurrencyId" = sc.id);    
-- end change


CREATE OR REPLACE VIEW public."SpotBestDealers" AS  SELECT a.id,
    a.amount,
    a.finished,
    a."transactionId",
    COALESCE(a.price, (0)::double precision) AS price,
    a."dynamicRate",
    COALESCE(a."dealerId", 0) AS "dealerId",
    COALESCE(a."teamId", 0) AS "teamId",
    COALESCE(a."teamName", '') AS "teamName",
    a."time",
    a."sessionRateId",
    a.type,
    a."sessionId",
    a."sessionCurrencyId",
    a."currencyId",
    a."currencyName",
    a."baseCurrencyId",
    a."baseCurrencyName",
    a."pnlStatic"
   FROM ( SELECT c.id,
            c.amount,
            c.finished,
            c."transactionId",
            c."pnlStatic",
            cd.price,
            t."dynamicRate",
            cd."dealerId",
            cd."teamId",
            cd."teamName",
            t."time",
            t."sessionRateId",
            t.type,
            s."sessionId",
            s."sessionCurrencyId",
            sc."currencyId",
            sc."currencyName",
            sc."baseCurrencyId",
            sc."baseCurrencyName",
            cd.id AS "dealId"
           FROM ((("SpotCorporate" c
             LEFT JOIN ( SELECT "SpotCorporateDeal".id,
                    "SpotCorporateDeal".price,
                    "SpotCorporateDeal"."dealerId",
                    "SpotCorporateDeal"."corporateId",
                    u."teamId" AS "teamId",
                    u."name" AS "teamName"
                   FROM "SpotCorporateDeal"
                   JOIN "UserTeamDetails" u ON ("SpotCorporateDeal"."dealerId" = u.id)
                  WHERE ("SpotCorporateDeal".id IN ( SELECT max(a_1.id) AS id
                           FROM ("SpotCorporateDeal" a_1
                             JOIN ( SELECT min("SpotCorporateDeal_1".price) AS prices,
                                    "SpotCorporateDeal_1"."corporateId"
                                   FROM "SpotCorporateDeal" "SpotCorporateDeal_1"
                                  GROUP BY "SpotCorporateDeal_1"."corporateId") b_1 ON ((a_1.price = b_1.prices)))
                          GROUP BY a_1."corporateId"))) cd ON ((c.id = cd."corporateId")))
             JOIN "SpotTransactionRate" t ON ((t.id = c."transactionId")))
             JOIN "SessionRate" s ON ((t."sessionRateId" = s.id))
             JOIN "SessionCurrencyView" sc ON ((s."sessionCurrencyId"=sc.id)))
          WHERE (t.type = true)) a
UNION
 SELECT a.id,
    a.amount,
    a.finished,
    a."transactionId",
    COALESCE(a.price, (0)::double precision) AS price,
    a."dynamicRate",
    COALESCE(a."dealerId", 0) AS "dealerId",
    COALESCE(a."teamId", 0) AS "teamId",
    COALESCE(a."teamName", '') AS "teamName",
    a."time",
    a."sessionRateId",
    a.type,
    a."sessionId",
    a."sessionCurrencyId",
    a."currencyId",
    a."currencyName",
    a."baseCurrencyId",
    a."baseCurrencyName",
    a."pnlStatic"
   FROM ( SELECT c.id,
            c.amount,
            c.finished,
            c."transactionId",
            cd.price,
            c."pnlStatic",
            t."dynamicRate",
            cd."dealerId",
            cd."teamId",
            cd."teamName",
            t."time",
            t."sessionRateId",
            t.type,
            s."sessionId",
            s."sessionCurrencyId",
            sc."currencyId",
            sc."currencyName",
            sc."baseCurrencyId",
            sc."baseCurrencyName",
            cd.id AS "dealId"
           FROM ((("SpotCorporate" c
             LEFT JOIN ( SELECT "SpotCorporateDeal".id,
                    "SpotCorporateDeal".price,
                    "SpotCorporateDeal"."dealerId",
                    "SpotCorporateDeal"."corporateId",
                    u."teamId" AS "teamId",
                    u."name" AS "teamName"
                   FROM "SpotCorporateDeal"
                   JOIN "UserTeamDetails" u ON ("SpotCorporateDeal"."dealerId" = u.id)
                  WHERE ("SpotCorporateDeal".id IN ( SELECT max(a_1.id) AS id
                           FROM ("SpotCorporateDeal" a_1
                             JOIN ( SELECT max("SpotCorporateDeal_1".price) AS prices,
                                    "SpotCorporateDeal_1"."corporateId"
                                   FROM "SpotCorporateDeal" "SpotCorporateDeal_1"
                                  GROUP BY "SpotCorporateDeal_1"."corporateId") b_1 ON ((a_1.price = b_1.prices)))
                          GROUP BY a_1."corporateId"))) cd ON ((c.id = cd."corporateId")))
             JOIN "SpotTransactionRate" t ON ((t.id = c."transactionId")))
             JOIN "SessionRate" s ON ((t."sessionRateId" = s.id))
             JOIN "SessionCurrencyView" sc ON ((s."sessionCurrencyId"=sc.id)))
          WHERE (t.type = false)) a;


CREATE OR REPLACE VIEW public."SpotBlotter" AS  SELECT t.id,
    'DIRECT'::text AS market,
    t.type AS action,
    r."userTeamId" AS "senderId",
    us."teamId" AS "senderTeamId",
    us."name" AS "senderTeamName",
    d."recipientId",
    uss."teamId" AS "recipientTeamId",
    uss."name" AS "recipientTeamName",
    u.fullname AS "fullnameSender",
    uu.fullname AS "fullnameRecipient",
    t."time",
    r.buy,
    r.sell,
    t."dynamicRate",
    sc."id" as "sessionCurrencyId",
    sc."currencyName" AS "currency",
    sc."baseCurrencyName" AS "baseCurrency",
    us."sessionId",
    se.direct AS amount,
    s.rate AS price,
    sc."currencyId",
    sc."baseCurrencyId",
    d."pnlStatic"
   FROM ("SpotTransactionRate" t
     JOIN "DirectSpot" d ON (t.id = d."transactionId")
     JOIN "SpotRate" r ON (d."rateId" = r.id)
     JOIN "UserTeamDetails" us ON (r."userTeamId" = us.id)
     JOIN "User" u ON (us."userId" = u.id)
     JOIN "UserTeamDetails" uss ON (d."recipientId" = uss.id)
     JOIN "User" uu ON (uss."userId" = uu.id)
     JOIN "SessionRate" s ON (t."sessionRateId" = s.id)
     JOIN "Session" se ON (s."sessionId" = se.id)
     JOIN "SessionCurrencyView" sc ON (s."sessionCurrencyId" = sc.id))
UNION
 SELECT t.id,
    'NIGOCIATE'::text AS market,
    t.type AS action,
    d."senderId",
    us."teamId" AS "senderTeamId",
    us."name" AS "senderTeamName",
    d."recipientId",
    uss."teamId" AS "recipientTeamId",
    uss."name" AS "recipientTeamName",
    u.fullname AS "fullnameSender",
    uu.fullname AS "fullnameRecipient",
    t."time",
    d.buy,
    d.sell,
    t."dynamicRate",
    sc."id" as "sessionCurrencyId",
    sc."currencyName" AS "currency",
    sc."baseCurrencyName" AS "baseCurrency",
    us."sessionId",
    d.amount,
    s.rate AS price,
    sc."currencyId",
    sc."baseCurrencyId",
    d."pnlStatic"
   FROM (((((((("SpotTransactionRate" t
     JOIN "NegotiateSpot" d ON ((t.id = d."transactionId")))
     JOIN "UserTeamDetails" us ON ((d."senderId" = us.id)))
     JOIN "User" u ON ((us."userId" = u.id)))
     JOIN "UserTeamDetails" uss ON ((d."recipientId" = uss.id)))
     JOIN "User" uu ON ((uss."userId" = uu.id)))
     JOIN "SessionRate" s ON ((t."sessionRateId" = s.id)))
     JOIN "Session" se ON ((s."sessionId" = se.id)))
     JOIN "SessionCurrencyView" sc ON ((s."sessionCurrencyId" = sc.id)))
  WHERE (t.type IS NOT NULL)
UNION
 SELECT d."transactionId" AS id,
    'CORPORATE'::text AS market,
    d.type AS action,
    '-1'::integer AS "senderId",
    '-1'::integer AS "senderTeamId",
    '-1'::text AS "senderTeamName",
    d."dealerId" AS "recipientId",
    us."teamId" AS "recipientTeamId",
    us."name" AS "recipientTeamName",
    'Corporate'::text AS "fullnameSender",
    u.fullname AS "fullnameRecipient",
    d."time",
    d.price AS buy,
    d.price AS sell,
    d."dynamicRate",
    sc."id" as "sessionCurrencyId",
    sc."currencyName" AS "currency",
    sc."baseCurrencyName" AS "baseCurrency",
    us."sessionId",
    d.amount,
    s.rate AS price,
    sc."currencyId",
    sc."baseCurrencyId",
    d."pnlStatic"
   FROM ((((("SpotBestDealers" d
     JOIN "UserTeamDetails" us ON ((d."dealerId" = us.id)))
     JOIN "User" u ON ((us."userId" = u.id)))
     JOIN "SessionRate" s ON ((d."sessionRateId" = s.id)))
     JOIN "Session" se ON ((s."sessionId" = se.id)))
     JOIN "SessionCurrencyView" sc ON ((s."sessionCurrencyId" = sc.id)))
UNION
 SELECT t.id,
    'HEDGED'::text AS market,
    t.type AS action,
    CASE
        WHEN (t.type IS TRUE) THEN uss.id
        ELSE usb.id
    END AS "senderId",
    CASE
        WHEN (t.type IS TRUE) THEN uss."teamId"
        ELSE usb."teamId"
    END AS "senderTeamId",
    CASE
        WHEN (t.type IS TRUE) THEN uss."name"
        ELSE usb."name"
    END AS "senderTeamName",
    h."userTeamId" AS "recipientId",
    us."teamId" AS "recipientTeamId",
    us."name" AS "recipientTeamName",
    CASE
        WHEN (t.type IS TRUE) THEN uss.fullname
        ELSE usb.fullname
    END AS "fullnameSender",
    u.fullname AS "fullnameRecipient",
    t."time",
    t.ask AS buy,
    t.bid AS sell,
    t."dynamicRate",
    sc."id" as "sessionCurrencyId",
    sc."currencyName" AS "currency",
    sc."baseCurrencyName" AS "baseCurrency",
    us."sessionId",
    se.direct AS amount,
    sr.rate AS price,
    sc."currencyId",
    sc."baseCurrencyId",
    h."pnlStatic"
   FROM (((((((((((("SpotTransactionRate" t
     JOIN "Hedged" h ON ((h."spotTransactionId" = t.id)))
     LEFT JOIN "BestSpotRate" bsb ON ((t."bestSpotRateBidId" = bsb.id)))
     LEFT JOIN "SpotRate" srb ON ((bsb."spotRateId" = srb.id)))
     LEFT JOIN "UserTeamDetails" usb ON ((srb."userTeamId" = usb.id)))
     LEFT JOIN "BestSpotRate" bss ON ((t."bestSpotRateAskId" = bss.id)))
     LEFT JOIN "SpotRate" srs ON ((bss."spotRateId" = srs.id)))
     LEFT JOIN "UserTeamDetails" uss ON ((srs."userTeamId" = uss.id)))
     JOIN "UserTeamDetails" us ON ((h."userTeamId" = us.id)))
     JOIN "User" u ON ((us."userId" = u.id)))
     JOIN "Session" se ON ((us."sessionId" = se.id)))
     JOIN "SessionRate" sr ON ((sr.id = t."sessionRateId")))
     JOIN "SessionCurrencyView" sc ON ((sr."sessionCurrencyId" = sc.id)))
UNION
    SELECT t.id,
    'ADMIN_SPOT'::text AS market,
    t.type AS action,
    r."userTeamId" AS "senderId",
    us."teamId" AS "senderTeamId",
    us."name" AS "senderTeamName",
    d."adminId" AS "recipientId",
    '-1'::integer AS "recipientTeamId",
    '-1'::text AS "recipientTeamName",
    u.fullname AS "fullnameSender",
    uu.fullname AS "fullnameRecipient",
    t."time",
    d.price AS buy,
    d.price AS sell,
    t."dynamicRate",
    sc."id" as "sessionCurrencyId",
    sc."currencyName" AS "currency",
    sc."baseCurrencyName" AS "baseCurrency",
    us."sessionId",
    d.amount AS amount,
    s.rate AS price,
    sc."currencyId",
    sc."baseCurrencyId",
    d."pnlStatic" AS "pnlStatic"
   FROM ("SpotTransactionRate" t
     JOIN "AdminSpotTransaction" d ON (t.id = d."transactionId")
     JOIN "SpotRate" r ON (d."userRateId" = r.id)
     JOIN "UserTeamDetails" us ON (r."userTeamId" = us.id)
     JOIN "User" u ON (us."userId" = u.id)
     JOIN "Admin" a ON (d."adminId" = a.id)
     JOIN "User" uu ON (a."userId" = uu.id)
     JOIN "SessionRate" s ON (t."sessionRateId" = s.id)
     JOIN "Session" se ON (s."sessionId" = se.id)
     JOIN "SessionCurrencyView" sc ON (s."sessionCurrencyId" = sc.id));


CREATE OR REPLACE VIEW public."SpotLastSessionRate" AS  SELECT 
	s.id,
    s.rate,
    s.state,
    s."sessionId",
    sc."id" AS "sessionCurrencyId",
    sc."currencyName",
    sc."baseCurrencyName",
    sc."currencyId",
    sc."baseCurrencyId",
    date
   FROM "SessionRate" s
   JOIN "SessionCurrencyView" sc ON (s."sessionCurrencyId" = sc.id)
  WHERE (s.id IN ( SELECT max(s_1.id) AS max
           FROM "SessionRate" s_1
          GROUP BY s_1."sessionId", s_1."sessionCurrencyId"));


CREATE OR REPLACE VIEW public."SpotRealBestMarket" AS  
    SELECT 
        m.id,
        m.buy,
        m.sell,
        m."sessionCurrencyId",
        m."currencyId",
        m."baseCurrencyId",
        m."userTeamId",
        m."currencyName",
        m."baseCurrencyName",
        m."userId",
        m.email,
        m.baned,
        m.created,
        m."lastLogin",
        m.fullname,
        m."sessionId",
        false AS type
    FROM "SpotMarketRate" m
    WHERE m.id IN (
        SELECT max(m_1.id) AS id
        FROM "SpotMarketRate" m_1
        JOIN "SocketToken" s ON s."userId" = m_1."userTeamId"
        JOIN (
            SELECT min(m_2.buy) AS buy,
                   m_2."sessionId",
                   m_2."sessionCurrencyId"
            FROM "SpotMarketRate" m_2
            JOIN "SocketToken" s_1 ON s_1."userId" = m_2."userTeamId"
            GROUP BY m_2."sessionId", m_2."sessionCurrencyId"
        ) b ON m_1.buy = b.buy AND m_1."sessionId" = b."sessionId" AND m_1."sessionCurrencyId" = b."sessionCurrencyId"
        GROUP BY m_1."sessionId", m_1."sessionCurrencyId"
    )
    UNION
    SELECT 
        m.id,
        m.buy,
        m.sell,
        m."sessionCurrencyId",
        m."currencyId",
        m."baseCurrencyId",
        m."userTeamId",
        m."currencyName",
        m."baseCurrencyName",
        m."userId",
        m.email,
        m.baned,
        m.created,
        m."lastLogin",
        m.fullname,
        m."sessionId",
        true AS type
    FROM "SpotMarketRate" m
    WHERE m.id IN (
        SELECT max(m_1.id) AS id
        FROM "SpotMarketRate" m_1
        JOIN "SocketToken" s ON s."userId" = m_1."userTeamId"
        JOIN (
            SELECT max(m_2.sell) AS sell,
                   m_2."sessionId",
                   m_2."sessionCurrencyId"
            FROM "SpotMarketRate" m_2
            JOIN "SocketToken" s_1 ON s_1."userId" = m_2."userTeamId"
            GROUP BY m_2."sessionId", m_2."sessionCurrencyId"
        ) b ON m_1.sell = b.sell AND m_1."sessionId" = b."sessionId" AND m_1."sessionCurrencyId" = b."sessionCurrencyId"
        GROUP BY m_1."sessionId", m_1."sessionCurrencyId"
    );

-- begin change
CREATE OR REPLACE VIEW public."SpotTeamRealBestMarket" AS  
    SELECT 
        m.id,
        m.buy,
        m.sell,
        m."sessionCurrencyId",
        m."currencyId",
        m."baseCurrencyId",
        m."userTeamId",
        m."currencyName",
        m."baseCurrencyName",
        m."sessionId",
        false AS type
    FROM "SpotTeamMarketRate" m
    WHERE m.id IN (
        SELECT max(m_1.id) AS id
        FROM "SpotTeamMarketRate" m_1
        JOIN "SocketToken" s ON s."userId" = m_1."userTeamId"
        JOIN (
            SELECT min(m_2.buy) AS buy,
                   m_2."sessionId",
                   m_2."sessionCurrencyId"
            FROM "SpotTeamMarketRate" m_2
            JOIN "SocketToken" s_1 ON s_1."userId" = m_2."userTeamId"
            GROUP BY m_2."sessionId", m_2."sessionCurrencyId"
        ) b ON m_1.buy = b.buy AND m_1."sessionId" = b."sessionId" AND m_1."sessionCurrencyId" = b."sessionCurrencyId"
        GROUP BY m_1."sessionId", m_1."sessionCurrencyId"
    )
    UNION
    SELECT 
        m.id,
        m.buy,
        m.sell,
        m."sessionCurrencyId",
        m."currencyId",
        m."baseCurrencyId",
        m."userTeamId",
        m."currencyName",
        m."baseCurrencyName",
        m."sessionId",
        true AS type
    FROM "SpotTeamMarketRate" m
    WHERE m.id IN (
        SELECT max(m_1.id) AS id
        FROM "SpotTeamMarketRate" m_1
        JOIN "SocketToken" s ON s."userId" = m_1."userTeamId"
        JOIN (
            SELECT max(m_2.sell) AS sell,
                   m_2."sessionId",
                   m_2."sessionCurrencyId"
            FROM "SpotTeamMarketRate" m_2
            JOIN "SocketToken" s_1 ON s_1."userId" = m_2."userTeamId"
            GROUP BY m_2."sessionId", m_2."sessionCurrencyId"
        ) b ON m_1.sell = b.sell AND m_1."sessionId" = b."sessionId" AND m_1."sessionCurrencyId" = b."sessionCurrencyId"
        GROUP BY m_1."sessionId", m_1."sessionCurrencyId"
    );
-- end change

CREATE OR REPLACE VIEW public."SpotUserBlotter" AS  SELECT fx.id,
    us.id AS "usId",
    fx.market,
    fx."senderId",
    fx."recipientId",
        CASE
            WHEN fx.action THEN fx.sell
            ELSE fx.buy
        END AS price,
        CASE
            WHEN (us.id = fx."senderId") THEN (NOT fx.action)
            ELSE fx.action
        END AS action,
    fx."dynamicRate",
    fx.amount,
    fx."sessionId",
    fx."sessionCurrencyId",
    fx."currencyId",
    fx."baseCurrencyId",
    fx."currency",
    fx."baseCurrency"
   FROM ("UserTeamDetails" us
     JOIN "SpotBlotter" fx ON (((us.id = fx."recipientId") OR (us.id = fx."senderId"))));


CREATE OR REPLACE VIEW public."SpotCentralRate"
 AS
 SELECT
        CASE
            WHEN sr.state = 2 THEN sr.rate
            WHEN bm.buy IS NULL THEN sr.rate
            ELSE bm.buy
        END AS buy,
        CASE
            WHEN sr.state = 2 THEN sr.rate
            WHEN bm.sell IS NULL THEN sr.rate
            ELSE bm.sell
        END AS sell,
    sr."sessionId",
	sr."sessionCurrencyId",
    sr."baseCurrencyId",
    sr."currencyId",
    sr.state
   FROM ( SELECT DISTINCT
                CASE
                    WHEN bm_1.type THEN bmn.buy
                    ELSE bm_1.buy
                END AS buy,
                CASE
                    WHEN bm_1.type THEN bm_1.sell
                    ELSE bmn.sell
                END AS sell,
            bm_1."sessionId",
		 	bm_1."sessionCurrencyId",
            bm_1."currencyId",
		 	bm_1."baseCurrencyId"
           FROM "SpotBestMarketRate" bm_1
             JOIN "SpotBestMarketRate" bmn ON bmn."sessionId" = bm_1."sessionId" AND bmn."sessionCurrencyId" = bm_1."sessionCurrencyId" AND bmn.type <> bm_1.type) bm
     JOIN "Session" s ON s.id = bm."sessionId"
     RIGHT JOIN ( SELECT sr_1.id,
            sr_1.rate,
            sr_1.state,
            sr_1."sessionId",
			sc."id" AS "sessionCurrencyId",
            sc."baseCurrencyId",
            sc."currencyId",
            sr_1.date
           FROM "SessionRate" sr_1
		   JOIN "SessionCurrencyView" sc ON (sr_1."sessionCurrencyId" = sc."id")
          WHERE (sr_1.id IN ( SELECT max(sr_2.id) AS id
                   FROM "SessionRate" sr_2
                  GROUP BY sr_2."sessionId", sr_2."sessionCurrencyId"))) sr ON sr."sessionId" = bm."sessionId" AND sr."sessionCurrencyId" = bm."sessionCurrencyId";



-- Begin change -> Create SpotUserScoreView
-- CREATE OR REPLACE VIEW public."SpotUserScoreView" AS  
-- WITH cte1 AS (
--     SELECT
--         a."avgBuy",
--         a."avgSell",
--         a."staticPnl",
--         a."buyCount",
--         a."sellCount",
--         a."amount",
--         sc."currencyId",
--         a."userTeamId",
--         sc."baseCurrencyId",
--         s."defaultCurrencyId"
--     FROM "SpotUserScore" a
--     JOIN "SessionCurrency" sc ON a."sessionCurrencyId" = sc."id"
--     JOIN "Session" s ON sc."sessionId" = s.id
--     WHERE sc."baseCurrencyId" <> s."defaultCurrencyId"
-- ),
-- cte2 AS (
--     SELECT
--         (a."avgBuy" *  scr."buy") AS "avgBuy",
--         (a."avgSell" *  scr."sell") AS "avgSell",
--         (a."staticPnl" *  ((scr."buy" + scr."sell")/2)) AS "staticPnl",
--         a."buyCount",
--         a."sellCount",
--         a."amount",
--         ct."currencyId",
--         a."userTeamId"
--     FROM "SpotUserScore" a
--     JOIN "SessionCurrency" sc ON a."sessionCurrencyId" = sc."id"
--     JOIN "Session" s ON sc."sessionId" = s.id
--     JOIN "cte1" ct ON a."userTeamId" = ct."userTeamId"
--     JOIN "SpotCentralRate" scr ON (ct."currencyId"=scr."currencyId")
--     WHERE (sc."baseCurrencyId" = s."defaultCurrencyId" AND sc."currencyId" = ct."baseCurrencyId")
-- )
-- SELECT
--     AVG((a."avgBuy" + COALESCE(cte2."avgBuy", 0)) / (1 + CASE WHEN cte2."avgBuy" IS NOT NULL THEN 1 ELSE 0 END)) AS "avgBuy",
--     AVG((a."avgSell" + COALESCE(cte2."avgSell", 0)) / (1 + CASE WHEN cte2."avgSell" IS NOT NULL THEN 1 ELSE 0 END)) AS "avgSell",
--     SUM(a."staticPnl" + COALESCE(cte2."staticPnl", 0)) AS "staticPnl",
--     SUM(a."buyCount" + COALESCE(cte2."buyCount", 0)) AS "buyCount",
--     SUM(a."sellCount" + COALESCE(cte2."sellCount", 0)) AS "sellCount",
--     SUM(a."amount" + COALESCE(cte2."amount", 0))::INT AS "amount",
--     sc."currencyId",
--     a."userTeamId"
-- FROM "SpotUserScore" a
-- JOIN "SessionCurrency" sc ON a."sessionCurrencyId" = sc."id"
-- JOIN "Session" s ON sc."sessionId" = s.id
-- LEFT JOIN cte2 ON a."userTeamId" = cte2."userTeamId" AND sc."currencyId" = cte2."currencyId"
-- GROUP BY sc."currencyId", a."userTeamId";


-- This is an empty migration.

CREATE OR REPLACE VIEW "SpotUserScoreView" AS
SELECT
	a."avgBuy",
	a."avgSell",
	a."staticPnl",
	a."buyCount",
	a."sellCount",
	a."amount",
	sc.id AS "sessionCurrencyId",
	sc."currencyId",
	a."userTeamId",
	sc."baseCurrencyId",
	s."defaultCurrencyId",
    a.id,
    s."id" as "sessionId"
FROM "SpotUserScore" a
JOIN "SessionCurrency" sc ON a."sessionCurrencyId" = sc."id"
JOIN "Session" s ON sc."sessionId" = s.id
WHERE sc."baseCurrencyId" = s."defaultCurrencyId"
UNION
SELECT
    CASE 
        WHEN sus1."avgSell" = 0 THEN NULL 
        ELSE (sus2."avgBuy" / sus1."avgSell") 
    END AS "avgBuy",
    CASE 
        WHEN sus1."avgBuy" = 0 THEN NULL 
        ELSE (sus2."avgSell" / sus1."avgBuy") 
    END AS "avgSell",
	sus."staticPnl",
	sus."buyCount",
	sus."sellCount",
	sus.amount,
	sc.id AS "sessionCurrencyId",
	sc."currencyId",
    sus."userTeamId",
	sc."baseCurrencyId",
	s."defaultCurrencyId",
    sus.id,
    s."id" as "sessionId"
FROM "SpotUserScore" sus
JOIN "SessionCurrency" sc ON (sus."sessionCurrencyId"=sc.id)
JOIN "Session" s ON (sc."sessionId"=s.id)
JOIN "SessionCurrency" sc1 ON (sc1."currencyId" = sc."baseCurrencyId" AND sc1."baseCurrencyId" = s."defaultCurrencyId" AND sc1."sessionId" = sc."sessionId")
JOIN "SpotUserScore" sus1 ON sus1."sessionCurrencyId" = sc1.id AND sus1."userTeamId" = sus."userTeamId"
JOIN "SessionCurrency" sc2 ON (sc2."currencyId" = sc."currencyId" AND sc2."baseCurrencyId" = s."defaultCurrencyId" AND sc2."sessionId" = sc."sessionId")
JOIN "SpotUserScore" sus2 ON sus2."sessionCurrencyId" = sc2.id AND sus2."userTeamId" = sus."userTeamId"
WHERE sc."baseCurrencyId" != s."defaultCurrencyId";

CREATE OR REPLACE VIEW public."SpotFullUserDynamicView" AS  SELECT a."userTeamId" AS "usId",
    (s."startedPos" + (a.amount)::double precision) AS amount,
    a."avgBuy",
    a."avgSell",
    s.id AS "sessionId",
    sc.id AS "sessionCurrencyId",
    us."teamId" AS "teamId",
    us."name",
    sc."currencyId",
    sc."baseCurrencyId",
    sc."currencyName",
    sc."baseCurrencyName"
   FROM ("SpotUserScoreView" a
     JOIN "UserTeamDetails" us ON ((us.id = a."userTeamId")))
     JOIN "Session" s ON ((us."sessionId" = s.id))
     JOIN "SessionCurrencyView" sc ON (a."sessionCurrencyId" = sc.id);


CREATE OR REPLACE VIEW public."SpotActiveMarketRate" AS  SELECT m.id,
    m.buy,
    m.sell,
    m."sessionCurrencyId",
    m."currencyId",
    m."baseCurrencyId",
    m."userTeamId",
    m."currencyName",
    m."baseCurrencyName",
    m."userId",
    m.email,
    m.baned,
    m.created,
    m."lastLogin",
    m.fullname,
    m."sessionId"
   FROM ("SpotMarketRate" m
     JOIN "SocketToken" s ON ((m."userTeamId" = s."userId")));

-- begin change
CREATE OR REPLACE VIEW public."SpotTeamActiveMarketRate" AS  SELECT m.id,
    m.buy,
    m.sell,
    m."sessionCurrencyId",
    m."currencyId",
    m."baseCurrencyId",
    m."userTeamId",
    m."currencyName",
    m."baseCurrencyName",
    m."sessionId"
   FROM ("SpotTeamMarketRate" m
     JOIN "SocketToken" s ON ((m."userTeamId" = s."userId")));
-- end change

CREATE OR REPLACE VIEW public."SpotDynamicRate" AS 
    SELECT fd."usId",
    CASE
        WHEN ((fd.amount > (0)::double precision) AND (fd."avgBuy" > (0)::double precision)) THEN (fd.amount * (sc.sell - fd."avgBuy"))
        WHEN ((fd.amount < (0)::double precision) AND (fd."avgSell" > (0)::double precision)) THEN (abs(fd.amount) * (fd."avgSell" - sc.buy))
        ELSE (0)::double precision
    END AS "dynamicPnl",
    sc."sessionId",
    sc."sessionCurrencyId",
    fd."teamId",
    fd."name",
    fd.amount
   FROM ("SpotFullUserDynamicView" fd
     JOIN "SpotCentralRate" sc ON (((fd."sessionId" = sc."sessionId") AND (fd."sessionCurrencyId" = sc."sessionCurrencyId")))
	 JOIN "SessionCurrencyView" scv ON (sc."sessionCurrencyId"=scv.id)
	 JOIN "Session" s ON (scv."sessionId"=s.id))
   WHERE
   	 (scv."baseCurrencyId"=s."defaultCurrencyId")
UNION
    SELECT fd."usId",
    0::FLOAT AS "dynamicPnl",
    sc."sessionId",
    sc."sessionCurrencyId",
    fd."teamId",
    fd."name",
    fd.amount
   FROM ("SpotFullUserDynamicView" fd
     JOIN "SpotCentralRate" sc ON (((fd."sessionId" = sc."sessionId") AND (fd."sessionCurrencyId" = sc."sessionCurrencyId")))
	 JOIN "SessionCurrencyView" scv ON (sc."sessionCurrencyId"=scv.id)
	 JOIN "Session" s ON (scv."sessionId"=s.id))
   WHERE
   	 (scv."baseCurrencyId" <> s."defaultCurrencyId");

CREATE OR REPLACE VIEW public."SpotPosition" AS  SELECT row_number() OVER () AS id,
    a."usId" AS "userTeamId",
    a."dynamicPnl",
    b."staticPnl",
    a."sessionId",
    a."teamId",
    a."name",
    b."sessionCurrencyId",
	b."currencyId",
	b."baseCurrencyId",
	b."currencyName",
	b."baseCurrencyName",
    a.amount AS "position",
    b."avgBuy",
    b."avgSell"
   FROM (( SELECT "SpotDynamicRate"."usId",
            "SpotDynamicRate"."dynamicPnl",
            "SpotDynamicRate"."sessionCurrencyId",
            "SpotDynamicRate"."teamId" AS "teamId",
            "SpotDynamicRate"."name" AS "name",
            "SpotDynamicRate".amount,
            "SpotDynamicRate"."sessionId"
           FROM "SpotDynamicRate") a
     JOIN ( SELECT "SpotUserScoreView"."userTeamId" AS "usId",
            "SpotUserScoreView"."staticPnl",
            "sc".id AS "sessionCurrencyId",
			sc."currencyId",
			sc."baseCurrencyId",
			sc."currencyName",
			sc."baseCurrencyName",
            us."sessionId",
            "SpotUserScoreView"."avgBuy",
            "SpotUserScoreView"."avgSell"
           FROM "SpotUserScoreView"
             JOIN "UserTeamDetails" us ON ("SpotUserScoreView"."userTeamId" = us.id)
             JOIN "Session" s ON (s.id = us."sessionId" )
			 JOIN "SessionCurrencyView" sc ON ("SpotUserScoreView"."sessionCurrencyId" = sc."id" AND s."id"=sc."sessionId")) b ON ((a."usId" = b."usId") AND (a."sessionCurrencyId" = b."sessionCurrencyId")))
		JOIN "LastUserTeamPrivilege" lup ON ((a."usId"=lup."userTeamId") AND (lup."marketId"=1))
	   	WHERE (lup."isPlayer"=TRUE);


CREATE OR REPLACE VIEW public."SpotPositionByTeam" AS 
SELECT 
    row_number() OVER () AS id,
    AVG(sp."dynamicPnl") AS "dynamicPnl",
    AVG(sp."staticPnl") AS "staticPnl",
    sp."sessionId",
    sp."teamId",
    sp."name",
    sp."sessionCurrencyId",
    sp."currencyId",
    sp."baseCurrencyId",
    sp."currencyName",
    sp."baseCurrencyName",
    SUM(sp.position) AS "position",
    AVG(sp."avgBuy") AS "avgBuy",
    AVG(sp."avgSell") AS "avgSell"
FROM 
    "SpotPosition" sp
GROUP BY 
    sp."sessionId",
    sp."teamId",
    sp."name",
    sp."sessionCurrencyId",
    sp."currencyId",
    sp."baseCurrencyId",
    sp."currencyName",
    sp."baseCurrencyName";

-- rank by userTeam
CREATE OR REPLACE VIEW public."SpotRank" AS  SELECT row_number() OVER (PARTITION BY a."sessionId" ORDER BY (b."staticPnl" + a."dynamicPnl") DESC) AS rank,
    a."usId" AS "userTeamId",
    a."dynamicPnl",
    b."staticPnl",
    a."sessionId",
    (b."staticPnl" + a."dynamicPnl") AS "position",
    b."marketId",
    b."isPlayer"
   FROM (( SELECT "SpotDynamicRate"."usId",
            sum("SpotDynamicRate"."dynamicPnl") AS "dynamicPnl",
            "SpotDynamicRate"."sessionId"
           FROM "SpotDynamicRate"
          GROUP BY "SpotDynamicRate"."usId", "SpotDynamicRate"."sessionId") a
     JOIN ( SELECT "SpotUserScoreView"."userTeamId" AS "usId",
            sum("SpotUserScoreView"."staticPnl") AS "staticPnl",
            "UserTeamPrivilegeDetails"."sessionId",
            "UserTeamPrivilegeDetails"."marketId",
            "UserTeamPrivilegeDetails"."isPlayer"
           FROM ("SpotUserScoreView"
             JOIN "UserTeamPrivilegeDetails" ON (("SpotUserScoreView"."userTeamId" = "UserTeamPrivilegeDetails".id)))
          GROUP BY "SpotUserScoreView"."userTeamId", "UserTeamPrivilegeDetails"."sessionId", "UserTeamPrivilegeDetails"."marketId", "UserTeamPrivilegeDetails"."isPlayer") b ON ((a."usId" = b."usId")))
    WHERE (b."marketId" = 1 AND b."isPlayer" = TRUE);

-- rank by team
CREATE OR REPLACE VIEW public."SpotTeamRank" AS  SELECT row_number() OVER (PARTITION BY a."sessionId" ORDER BY (b."staticPnl" + a."dynamicPnl") DESC) AS rank,
    a."teamId" AS "teamId",
    a."dynamicPnl",
    b."staticPnl",
    a."sessionId",
    (b."staticPnl" + a."dynamicPnl") AS "position",
    b."marketId",
    b."isPlayer"
   FROM (( SELECT "SpotDynamicRate"."teamId",
            sum("SpotDynamicRate"."dynamicPnl") AS "dynamicPnl",
            "SpotDynamicRate"."sessionId"
           FROM "SpotDynamicRate"
          GROUP BY "SpotDynamicRate"."teamId", "SpotDynamicRate"."sessionId") a
     JOIN ( SELECT "UserTeamPrivilegeDetails"."teamId" AS "teamId",
            sum("SpotUserScoreView"."staticPnl") AS "staticPnl",
            "UserTeamPrivilegeDetails"."sessionId",
            "UserTeamPrivilegeDetails"."isPlayer",
            "UserTeamPrivilegeDetails"."marketId"
           FROM ("SpotUserScoreView"
             JOIN "UserTeamPrivilegeDetails" ON (("SpotUserScoreView"."userTeamId" = "UserTeamPrivilegeDetails".id)))
          GROUP BY "UserTeamPrivilegeDetails"."teamId", "UserTeamPrivilegeDetails"."sessionId", "UserTeamPrivilegeDetails"."marketId", "UserTeamPrivilegeDetails"."isPlayer") b ON ((a."teamId" = b."teamId")))
    WHERE (b."marketId" = 1 AND b."isPlayer" = TRUE);

CREATE OR REPLACE VIEW public."FxSessionCurrency" AS  SELECT row_number() OVER () AS id,
    m."sessionId",
	m."sessionCurrencyId",
    m."currencyId",
	m."baseCurrencyId"
   FROM ( SELECT DISTINCT sr."sessionId",
            sr."sessionCurrencyId",
			sc."currencyId",
			sc."baseCurrencyId"
           FROM "SessionRate" sr
		   JOIN "SessionCurrencyView" sc ON (sr."sessionCurrencyId" = sc."id")) m;