const calculateSpotScore = async ({
  prisma,
  userTeamId,
  sessionCurrencyId,
  price,
  amount,
  market,
}) => {
  const sessionCurrency = await prisma.sessionCurrency.findUnique({
    where: {
      id: sessionCurrencyId,
    },
    include: {
      session: true,
    },
  })

  const spotRate = await prisma.spotRate.findFirst({
    where: {
      userTeamId: userTeamId,
      sessionCurrencyId: sessionCurrencyId,
    },
  })

  const spotUserScore = await prisma.spotUserScore.findUnique({
    where: {
      userTeamId_sessionCurrencyId: {
        userTeamId: userTeamId,
        sessionCurrencyId: sessionCurrencyId,
      },
    },
  })

  let pnl = 0
  let avgBuy = spotUserScore.avgBuy
  let avgSell = spotUserScore.avgSell
  let buyCount = spotUserScore.buyCount
  let sellCount = spotUserScore.sellCount

  if (
    sessionCurrency.baseCurrencyId !== sessionCurrency.session.defaultCurrencyId
  ) {
    const sessionCurrency1 = await prisma.sessionCurrency.findUnique({
      where: {
        sessionId_currencyId_baseCurrencyId: {
          sessionId: sessionCurrency.sessionId,
          baseCurrencyId: sessionCurrency.session.defaultCurrencyId,
          currencyId: sessionCurrency.currencyId,
        },
      },
    })

    const sessionCurrency2 = await prisma.sessionCurrency.findUnique({
      where: {
        sessionId_currencyId_baseCurrencyId: {
          sessionId: sessionCurrency.sessionId,
          baseCurrencyId: sessionCurrency.session.defaultCurrencyId,
          currencyId: sessionCurrency.baseCurrencyId,
        },
      },
    })

    const spotRate1 = await prisma.spotRate.findFirst({
      where: {
        userTeamId: userTeamId,
        sessionCurrencyId: sessionCurrency1.id,
      },
    })

    const spotRate2 = await prisma.spotRate.findFirst({
      where: {
        userTeamId: userTeamId,
        sessionCurrencyId: sessionCurrency2.id,
      },
    })

    const spotUserScore1 = await prisma.spotUserScore.findUnique({
      where: {
        userTeamId_sessionCurrencyId: {
          userTeamId: userTeamId,
          sessionCurrencyId: sessionCurrency1.id,
        },
      },
    })

    const spotUserScore2 = await prisma.spotUserScore.findUnique({
      where: {
        userTeamId_sessionCurrencyId: {
          userTeamId: userTeamId,
          sessionCurrencyId: sessionCurrency2.id,
        },
      },
    })

    if (spotUserScore.amount > 0) {
      pnl = (spotRate1.sell - avgBuy) * amount
      avgSell = (avgSell * sellCount + spotRate1.sell) / (sellCount + 1)
      sellCount += 1

      const pnl2 = (spotRate2.buy - avgSell) * (amount * price)
      avgBuy = (avgBuy * buyCount + spotRate2.buy) / (buyCount + 1)
      buyCount += 1

      pnl += pnl2
    } else {
      pnl = (avgSell - spotRate1.buy) * amount
      avgBuy = (avgBuy * buyCount + spotRate1.buy) / (buyCount + 1)
      buyCount += 1

      const pnl2 = (spotRate2.sell - avgBuy) * (amount * price)
      avgSell = (avgSell * sellCount + spotRate2.sell) / (sellCount + 1)
      sellCount += 1

      pnl += pnl2
    }
  } else {
    if (spotUserScore.amount > 0) {
      pnl = (price - avgBuy) * amount
      avgSell = (avgSell * sellCount + price) / (sellCount + 1)
      sellCount += 1
    } else {
      pnl = (avgSell - price) * amount
      avgBuy = (avgBuy * buyCount + price) / (buyCount + 1)
      buyCount += 1
    }
  }

  if (pnl > 0) {
    pnl = pnl * market
  }

  await prisma.spotUserScore.update({
    where: {
      id: spotUserScore.id,
    },
    data: {
      avgBuy: avgBuy,
      avgSell: avgSell,
      buyCount: buyCount,
      sellCount: sellCount,
      amount:
        spotUserScore.amount + (spotUserScore.amount > 0 ? -amount : amount),
      staticPnl: spotUserScore.staticPnl + pnl,
    },
  })

  return pnl
}

module.exports = { calculateSpotScore }
