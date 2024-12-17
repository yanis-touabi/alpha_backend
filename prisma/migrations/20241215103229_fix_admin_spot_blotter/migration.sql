-- SQLBook: Code
-- This is an empty migration.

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
