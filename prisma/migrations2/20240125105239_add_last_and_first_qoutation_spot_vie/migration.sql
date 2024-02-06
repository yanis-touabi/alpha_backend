-- This is an empty migration.

CREATE OR REPLACE VIEW public."SpotLastQuotation"
 AS
 SELECT m.id,
    m.buy,
    m.sell,
    m."currencyId",
    m."userSessionId",
    us."userId",
    u.email,
    u.baned,
    u.created,
    u."lastLogin",
    c.name AS "currencyName",
    u.fullname,
    us."sessionId"
   FROM "SpotRate" m
     JOIN "UserSession" us ON m."userSessionId" = us.id
     JOIN "User" u ON us."userId" = u.id
     JOIN "Currency" c ON m."currencyId" = c.id
  WHERE (m.id IN ( SELECT max(m_1.id) AS max
           FROM "SpotRate" m_1
          GROUP BY m_1."userSessionId", m_1."currencyId"));

CREATE OR REPLACE VIEW public."SpotFirstQuotation"
 AS
 SELECT m.id,
    m.buy,
    m.sell,
    m."currencyId",
    m."userSessionId",
    us."userId",
    u.email,
    u.baned,
    u.created,
    u."lastLogin",
    c.name AS "currencyName",
    u.fullname,
    us."sessionId"
   FROM "SpotRate" m
     JOIN "UserSession" us ON m."userSessionId" = us.id
     JOIN "User" u ON us."userId" = u.id
     JOIN "Currency" c ON m."currencyId" = c.id
  WHERE (m.id IN ( SELECT min(m_1.id) AS min
           FROM "SpotRate" m_1
          GROUP BY m_1."userSessionId", m_1."currencyId"));
