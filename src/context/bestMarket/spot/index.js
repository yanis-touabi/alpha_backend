const { prisma } = require('../../prisma/index')
const pubsub = require('../../pubsub/index')

module.exports = {
  spotRate: {
    async create({ model, operation, args, query }) {
      const userTeam = await prisma.userTeamDetails.findUnique({
        where: { id: args.data.userTeamId },
      })

      const lastMaxBidId = await prisma.spotTeamBestMarketRate.findFirst({
        where: {
          type: true,
          sessionCurrencyId: args.data.sessionCurrencyId,
          sessionId: userTeam.sessionId,
        },
        select: {
          sell: true,
          id: true,
        },
        orderBy: {
          id: 'desc',
        },
      })

      const lastMinAskId = await prisma.spotTeamBestMarketRate.findFirst({
        where: {
          type: false,
          sessionCurrencyId: args.data.sessionCurrencyId,
          sessionId: userTeam.sessionId,
        },
        select: {
          buy: true,
          id: true,
        },
        orderBy: {
          id: 'asc',
        },
      })

      const result = await query(args)
      args = args.data

      let bestFwdRateBid = null
      let bestFwdRateAsk = null

      const lastMaxQotationBid =
        await prisma.spotTeamActiveMarketRate.findFirst({
          where: {
            sessionCurrencyId: args.sessionCurrencyId,
            sessionId: userTeam.sessionId,
          },
          select: {
            id: true,
            sell: true,
          },
          orderBy: {
            sell: 'desc', // Order by 'bid' column in descending order
          },
        })

      if (!lastMaxBidId) {
        // Insert a new row into BestFwdRate for max bid
        bestFwdRateBid = await prisma.bestSpotRate.create({
          data: {
            type: true,
            spotRateId: lastMaxQotationBid.id,
          },
        })
      } else if (lastMaxQotationBid.id != lastMaxBidId.id) {
        bestFwdRateBid = await prisma.bestSpotRate.create({
          data: {
            type: true,
            spotRateId: lastMaxQotationBid.id,
          },
        })
      }

      const lastMinQotationAsk =
        await prisma.spotTeamActiveMarketRate.findFirst({
          where: {
            sessionCurrencyId: args.sessionCurrencyId,
            sessionId: userTeam.sessionId,
          },
          select: {
            id: true,
            buy: true,
          },
          orderBy: {
            buy: 'asc', // Order by 'bid' column in descending order
          },
        })

      if (!lastMinAskId) {
        // Insert a new row into BestFwdRate for max bid
        bestFwdRateAsk = await prisma.bestSpotRate.create({
          data: {
            type: false,
            spotRateId: lastMinQotationAsk.id,
          },
        })
      } else if (lastMinQotationAsk.id != lastMinAskId.id) {
        bestFwdRateAsk = await prisma.bestSpotRate.create({
          data: {
            type: false,
            spotRateId: lastMinQotationAsk.id,
          },
        })
      }

      const subscriptions = []

      if (bestFwdRateBid) {
        // Publish a message to the "BEST_FWD_RATES_ADDED" channel
        const value = await prisma.spotTeamBestMarketRate.findFirst({
          where: {
            id: bestFwdRateBid.spotRateId,
            type: true,
          },
        })
        subscriptions.push(value)
      }

      if (bestFwdRateAsk) {
        const value = await prisma.spotTeamBestMarketRate.findFirst({
          where: {
            id: bestFwdRateAsk.spotRateId,
            type: false,
          },
        })
        subscriptions.push(value)
      }
      if (subscriptions.length > 0) {
        pubsub.publish('SPOT_BEST_MARKET', { data: subscriptions })

        pubsub.publish('ADMIN_BEST_MARKET', {
          data: subscriptions.map((v) => ({ ...v, market: 1 })),
        })

        const fairValue = await prisma.fairValue.findMany({
          where: {
            sessionId: userTeam.sessionId,
            sessionCurrencyId: args.sessionCurrencyId,
          },
        })

        pubsub.publish('FAIR_VALUE', { data: fairValue })

        // // update the position, cause the best market impact the dynamic position4
        // let fwdPositionByTeam = await prisma.fwdPositionByTeam.findMany({
        //   where: {
        //     sessionCurrencyId: subscriptions[0].sessionCurrencyId,
        //     sessionId: subscriptions[0].sessionId,
        //   },
        // })

        // pubsub.publish('FWD_POSITION', {
        //   data: fwdPositionByTeam,
        // })
      }
      return result
    },
  },
}
