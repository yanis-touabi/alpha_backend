const calculateMmkScore = async ({
  prisma,
  userTeamId,
  type,
  currencyId,
  price,
  amount,
  market,
  tenorId,
}) => {
  const mmkRate = await prisma.mmkRate.findFirst({
    where: {
      userTeamId: userTeamId,
      currencyId: currencyId,
      tenorId: tenorId,
    },
  })

  const mmkUserScore = await prisma.mmkUserScore.findUnique({
    where: {
      userTeamId_currencyId: {
        userTeamId: userTeamId,
        currencyId: currencyId,
        tenorId: tenorId,
      },
    },
  })

  let pnl = 0
  let avgLoan = mmkUserScore.avgLoan
  let avgDeposit = mmkUserScore.avgDeposit
  let loanCount = mmkUserScore.loanCount
  let depositCount = mmkUserScore.depositCount

  if (type) {
    pnl = (price - mmkUserScore.avgLoan) * amount
    avgDeposit = (avgDeposit * depositCount + price) / (depositCount + 1)
    depositCount += 1
  } else {
    pnl = (mmkUserScore.avgDeposit - price) * amount
    avgLoan = (avgLoan * loanCount + price) / (loanCount + 1)
    loanCount += 1
  }

  if (pnl > 0) {
    pnl = pnl * market
  }

  await prisma.mmkUserScore.update({
    where: {
      id: mmkUserScore.id,
    },
    data: {
      avgLoan: avgLoan,
      avgDeposit: avgDeposit,
      loanCount: loanCount,
      depositCount: depositCount,
      amount:
        MmkUserScore.amount + (mmkUserScore.amount > 0 ? -amount : amount),
      staticPnl: mmkUserScore.staticPnl + pnl,
    },
  })

  return pnl
}

module.exports = { calculateMmkScore }
