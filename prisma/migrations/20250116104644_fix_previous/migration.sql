-- SQLBook: Code
CREATE OR REPLACE VIEW "MmkTeamMarketRate"
AS
( SELECT m.id,
    m.deposit,
    m.loan,
    m."currencyId",
    m."userTeamId",
    us."teamId",
    us.name,
    c.name AS "currencyName",
    us."sessionId",
    m."tenorId",
    t.tenor
   FROM ((((("MmkRate" m
     JOIN "UserTeamDetails" us ON ((m."userTeamId" = us.id)))
     JOIN "User" u ON ((us."userId" = u.id)))
     JOIN "Currency" c ON ((m."currencyId" = c.id)))
     JOIN "Tenor" t ON ((m."tenorId" = t.id)))
     JOIN "SocketToken" st ON (us.id = st."userId"))
  WHERE (m.id IN ( SELECT max(m_1.id) AS max
           FROM ("MmkRate" m_1
             JOIN "UserTeam" us_1 ON ((m_1."userTeamId" = us_1.id)))
          GROUP BY us_1."teamId", m_1."currencyId", m_1."tenorId")))