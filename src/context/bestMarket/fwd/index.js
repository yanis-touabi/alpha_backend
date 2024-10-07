const { prisma } = require('../../prisma/index')
const pubsub = require('../../pubsub/index')

module.exports = {
  fwdRate: {
    async create({ model, operation, args, query }) {
      const userTeam = await prisma.userTeamDetails.findUnique({
        where: { id: args.data.userTeamId },
      })

      const lastMaxBidId = await prisma.fwdBestMarketRate.findFirst({
        where: {
          type: true,
          sessionId: userTeam.sessionId,
          sessionCurrencyId: args.data.sessionCurrencyId,
          tenorId: args.data.tenorId,
        },
        select: {
          bid: true,
          id: true,
        },
        orderBy: {
          id: 'desc',
        },
      })

      const lastMinAskId = await prisma.fwdBestMarketRate.findFirst({
        where: {
          sessionId: userTeam.sessionId,
          sessionCurrencyId: args.data.sessionCurrencyId,
          tenorId: args.data.tenorId,
          type: false,
        },
        select: {
          ask: true,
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

      const lastMaxQotationBid = await prisma.fwdActiveMarketRate.findFirst({
        where: {
          sessionId: userTeam.sessionId,
          sessionCurrencyId: args.sessionCurrencyId,
          tenorId: args.tenorId,
        },
        select: {
          id: true,
          bid: true,
        },
        orderBy: {
          bid: 'desc', // Order by 'bid' column in descending order
        },
      })

      if (!lastMaxBidId) {
        // Insert a new row into BestFwdRate for max bid
        bestFwdRateBid = await prisma.bestFwdRate.create({
          data: {
            type: true,
            fwdRateId: lastMaxQotationBid.id,
          },
        })
      } else if (lastMaxQotationBid.id != lastMaxBidId.id) {
        bestFwdRateBid = await prisma.bestFwdRate.create({
          data: {
            type: true,
            fwdRateId: lastMaxQotationBid.id,
          },
        })
      }

      const lastMinQotationAsk = await prisma.fwdActiveMarketRate.findFirst({
        where: {
          sessionId: userTeam.sessionId,
          sessionCurrencyId: args.sessionCurrencyId,
          tenorId: args.tenorId,
        },
        select: {
          id: true,
          ask: true,
        },
        orderBy: {
          ask: 'asc', // Order by 'ask' column in ascending order
        },
      })

      if (!lastMinAskId) {
        // Insert a new row into BestFwdRate for max bid
        bestFwdRateAsk = await prisma.bestFwdRate.create({
          data: {
            type: false,
            fwdRateId: lastMinQotationAsk.id,
          },
        })
      } else if (lastMinQotationAsk.id != lastMinAskId.id) {
        bestFwdRateAsk = await prisma.bestFwdRate.create({
          data: {
            type: false,
            fwdRateId: lastMinQotationAsk.id,
          },
        })
      }

      /** BEST FORWARD RATE */

      const subscriptions = []

      if (bestFwdRateBid) {
        let bestFwdRate = await prisma.fwdBestMarketRate.findUnique({
          where: {
            id_bestFwdId: {
              id: bestFwdRateBid.fwdRateId,
              bestFwdId: bestFwdRateBid.id,
            },
          },
        })
        if (bestFwdRate) subscriptions.push(bestFwdRate)
      }

      if (bestFwdRateAsk) {
        let bestFwdRate = await prisma.fwdBestMarketRate.findUnique({
          where: {
            id_bestFwdId: {
              id: bestFwdRateAsk.fwdRateId,
              bestFwdId: bestFwdRateAsk.id,
            },
          },
        })
        if (bestFwdRate) subscriptions.push(bestFwdRate)
      }

      if (subscriptions.length > 0) {
        pubsub.publish('FWD_BEST_MARKET', { data: subscriptions })

        pubsub.publish('ADMIN_BEST_MARKET', {
          data: subscriptions,
          marketId: 2,
        })
      }

      return result
    },
  },
}
