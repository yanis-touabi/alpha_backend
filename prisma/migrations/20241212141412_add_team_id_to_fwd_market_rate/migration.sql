-- SQLBook: Code
-- This is an empty migration.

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
    t.tenor,
    us."teamId"
   FROM "FwdRateView" m
     JOIN "UserTeamDetails" us ON (m."userTeamId" = us.id)
     JOIN "User" u ON (us."userId" = u.id)
     JOIN "Tenor" t ON (m."tenorId" = t.id)
     JOIN "SocketToken" st ON (us.id = st."userId")
  WHERE (m.id IN ( SELECT max(m_1.id) AS max
           FROM "FwdRateView" m_1
          GROUP BY m_1."userTeamId", m_1."sessionCurrencyId", m_1."tenorId"));

