const { prisma } = require('../../prisma/index')
const pubsub = require('../../pubsub/index')

module.exports = {
  mmkRate: {
    async create({ model, operation, args, query }) {
      const result = await query(args)

      args = args.data

      const userTeam = await prisma.userTeamDetails.findUnique({
        where: { id: args.userTeamId },
      })
      let bestFwdRateBid = null
      let bestFwdRateAsk = null

      const lastMaxQotationBid = await prisma.mmkActiveMarketRate.findFirst({
        where: {
          sessionId: userTeam.sessionId,
          currencyId: args.currencyId,
          tenorId: args.tenorId,
        },
        select: {
          id: true,
          deposit: true,
        },
        orderBy: {
          deposit: 'desc', // Order by 'bid' column in descending order
        },
      })

      const lastMaxBidId = await prisma.mmkBestMarketRate.findFirst({
        where: {
          type: true,
          sessionId: userTeam.sessionId,
          currencyId: args.currencyId,
          tenorId: args.tenorId,
        },
        select: {
          id: true,
        },
        orderBy: {
          id: 'desc',
        },
      })

      if (!lastMaxBidId) {
        // Insert a new row into BestFwdRate for max bid
        bestFwdRateBid = await prisma.bestMmkRate.create({
          data: {
            type: true,
            mmkRateId: result.id,
          },
        })
      } else if (lastMaxQotationBid.id != lastMaxBidId.fwdRateId) {
        bestFwdRateBid = await prisma.bestMmkRate.create({
          data: {
            type: true,
            mmkRateId: lastMaxQotationBid.id,
          },
        })
      }

      const lastMinQotationAsk = await prisma.mmkActiveMarketRate.findFirst({
        where: {
          sessionId: userTeam.sessionId,
          currencyId: args.currencyId,
          tenorId: args.tenorId,
        },
        select: {
          id: true,
          loan: true,
        },
        orderBy: {
          loan: 'asc', // Order by 'ask' column in ascending order
        },
      })

      const lastMinAskId = await prisma.mmkBestRateHistory.findFirst({
        where: {
          sessionId: userTeam.sessionId,
          currencyId: args.currencyId,
          tenorId: args.tenorId,
          type: false,
        },
        select: {
          id: true,
        },
        orderBy: {
          id: 'desc',
        },
      })

      if (!lastMinAskId) {
        // Insert a new row into BestFwdRate for max bid
        bestFwdRateAsk = await prisma.bestMmkRate.create({
          data: {
            type: false,
            mmkRateId: result.id,
          },
        })
      } else if (lastMinQotationAsk?.id != lastMinAskId.id) {
        bestFwdRateAsk = await prisma.bestMmkRate.create({
          data: {
            type: false,
            mmkRateId: lastMinQotationAsk.id,
          },
        })
      }
      const subscriptions = []
      if (bestFwdRateBid) {
        // Publish a message to the "BEST_FWD_RATES_ADDED" channel
        const value = await prisma.mmkBestMarketRate.findFirst({
          where: {
            id: bestFwdRateBid.mmkRateId,
            type: true,
          },
        })
        subscriptions.push(value)
      }

      if (bestFwdRateAsk) {
        const value = await prisma.mmkBestMarketRate.findFirst({
          where: {
            id: bestFwdRateAsk.mmkRateId,
            type: false,
          },
        })
        subscriptions.push(value)
      }
      if (subscriptions.length > 0) {
        pubsub.publish('MMK_BEST_MARKET', { data: subscriptions })

        pubsub.publish('ADMIN_BEST_MARKET', {
          data: subscriptions.map((v) => ({ ...v, market: 3 })),
        })

        // update the position, cause the best market impact the dynamic position4
        let mmkPositionByTeam = await prisma.mmkPositionByTeam.findMany({
          where: {
            currencyId: subscriptions[0].currencyId,
            tenorId: subscriptions[0].tenorId,
            sessionId: subscriptions[0].sessionId,
            OR: [
              {
                teamId: subscriptions[0].teamId ? subscriptions[0].teamId : 0,
              },
              {
                teamId: subscriptions[1].teamId ? subscriptions[1].teamId : 0,
              },
            ],
          },
        })

        pubsub.publish('MMK_POSITION', {
          data: mmkPositionByTeam,
        })

        const fairValue = await prisma.fairValue.findFirst({
          where: {
            tenorId: args.tenorId,
            sessionId: userTeam.sessionId,
            currencyId: args.currencyId,
          },
        })

        pubsub.publish('FAIR_VALUE', { data: [fairValue] })
      }

      /** BEST FORWARD RATE */

      // console.log({
      //   loadBestMmkRate: bestFwdRateBid,
      //   sessionId: userTeam.sessionId,
      //   currencyId: args.currencyId,
      //   id: args.userTeamId,
      //   tenorId: args.tenorId,
      // })
      // console.log({
      //   loadBestMmkRate: bestFwdRateAsk,
      //   sessionId: userTeam.sessionId,
      //   currencyId: args.currencyId,
      //   id: args.userTeamId,
      //   tenorId: args.tenorId,
      // })
      // if (bestFwdRateBid) {
      //   prisma.mmkBestMarketRate.findFirst({
      //     where: {
      //       bestMmkId: bestFwdRateBid.mmkRateId,
      //     },
      //   }).then((e) =>
      //     pubsub.publish('BEST_MMK_RATES', {
      //       loadBestMmkRate: e,
      //       sessionId: userTeam.sessionId,
      //       currencyId: args.currencyId,
      //       id: args.userTeamId,
      //     }),
      //   )
      // }

      // if (bestFwdRateAsk) {
      //   prisma.mmkBestMarketRate.findFirst({
      //     where: {
      //       mmkRateId: bestFwdRateBid.mmkRateId,
      //     },
      //   }).then((e) =>
      //     pubsub.publish('BEST_MMK_RATES', {
      //       loadBestMmkRate: e,
      //       sessionId: userTeam.sessionId,
      //       currencyId: args.currencyId,
      //       id: args.userTeamId,
      //     }),
      //   )
      // }
      return result
    },
  },
}
