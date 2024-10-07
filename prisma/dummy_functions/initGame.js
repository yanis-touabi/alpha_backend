const initGame = async ({ prisma, markets = [], userTeamId, sessionId }) => {
  const data = []
  for (let i = 0; i < markets.length; i++) {
    const v = markets[i]
    if (v == 1) {
      const rate = await prisma.spotLastSessionRate.findMany({
        where: {
          sessionId: sessionId,
        },
      })
      let item = rate
        .map((v, i) => {
          return {
            avgBuy: v.rate,
            avgSell: v.rate,
            sessionCurrencyId: v.sessionCurrencyId,
            userTeamId: userTeamId,
          }
        })
        .filter(Boolean) // Filter out undefined values

      if (item.length > 0) {
        data.push(
          prisma.spotUserScore.createMany({
            data: item,
          }),
        )
      }
    } else if (v == 2) {
      const rate = await prisma.fwdLastSessionRate.findMany({
        where: {
          sessionId: sessionId,
        },
      })
      let item = rate
        .map((v, i) => {
          return {
            avgAsk: v.rate,
            avgBid: v.rate,
            sessionCurrencyId: v.sessionCurrencyId,
            userTeamId: userTeamId,
            tenorId: v.tenorId,
          }
        })
        .filter(Boolean) // Filter out undefined values
      if (item.length > 0) {
        data.push(
          prisma.fwdUserScore.createMany({
            data: item,
          }),
        )
      }
    } else if (v == 3) {
      const rate = await prisma.mmkLastSessionRate.findMany({
        where: {
          sessionId: sessionId,
        },
      })
      let item = rate.map((v, i) => ({
        avgLoan: v.rate,
        avgDeposit: v.rate,
        currencyId: v.currencyId,
        userTeamId: userTeamId,
        tenorId: v.tenorId,
      }))
      data.push(
        prisma.mmkUserScore.createMany({
          data: item,
        }),
      )
      // if (!markets[i - 1]) {
      //   const rate = await prisma.fwdLastSessionRate.findMany({
      //     where: {
      //       sessionId: sessionId,
      //     },
      //   })
      //   let item = rate
      //     .map((v, i) => {
      //       return {
      //         avgAsk: v.rate,
      //         avgBid: v.rate,
      //         sessionCurrencyId: v.sessionCurrencyId,
      //         userTeamId: userTeamId,
      //         tenorId: v.tenorId,
      //       }
      //     })
      //     .filter(Boolean) // Filter out undefined values
      //   if (item.length > 0) {
      //     data.push(
      //       prisma.fwdUserScore.createMany({
      //         data: item,
      //       }),
      //     )
      //   }
      // }
    }
  }
  if (data.length > 0) {
    await prisma.$transaction(data)
  }
}

module.exports = { initGame }
