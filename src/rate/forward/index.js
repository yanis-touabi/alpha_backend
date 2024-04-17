const { extendType, intArg, floatArg, nonNull } = require('nexus')
const { getUserSessionId, getSession } = require('../../utils/index.js')
const { GraphQLError } = require('graphql')
const { getUserId } = require('../../auth/jwt.js')

/**
 * @namespace Rate
 */

const FwdRateQuery = extendType({
  type: 'Query',
  definition(t) {
    /**
     * Load MMK rate.
     * @param {int} args.currencyId - The ID of the session currency.
     * @param {int} tenorId - The ID of the tenor.
     * @returns {Array} - A list of MMK rate.
     * @memberOf fwdRateQuery
     * @name loadLastFwdUsersRate
     * @function
     */
    t.nonNull.list.nonNull.field('loadFwdUserRate', {
      type: 'FwdMarketRate',
      args: {
        currencyId: intArg(),
      },
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        return context.prisma.fwdMarketRate.findMany({
          where: {
            userSessionId: userId,
            currencyId: args.currencyId,
          },
        })
      },
    })
    t.int('loadFwdUserRank', {
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        const item = await context.prisma.fwdRank.findFirst({
          where: {
            userSessionId: userId,
          },
          select: {
            rank: true,
          },
        })
        return item?.rank ?? 0
      },
    })
    t.nonNull.list.nonNull.field('loadUserFwdPosition', {
      type: 'FwdPosition',
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        const item = await context.prisma.fwdPosition.findMany({
          where: {
            userSessionId: userId,
          },
          orderBy: {
            tenorId: 'asc',
          },
        })
        return item
      },
    })
    t.nonNull.list.nonNull.field('loadUserFwdPositionByTenor', {
      type: 'FwdPosition',
      args: {
        currencyId: nonNull(intArg()),
        tenorId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        const item = await context.prisma.fwdPosition.findMany({
          where: {
            userSessionId: userId,
            currencyId: args.currencyId,
            tenorId: args.tenorId,
          },
        })
        return item
      },
    })
    t.nonNull.list.nonNull.field('loadFwdUserRateById', {
      type: 'FwdMarketRate',
      args: {
        userSessionId: intArg(),
      },
      resolve: async (_, args, context) => {
        const session = getSession(context)
        const value = await context.prisma.fwdMarketRate.findMany({
          where: {
            userSessionId: args.userSessionId,
            sessionId: session.id,
          },
        })
        return value
      },
    })
    t.nonNull.list.nonNull.field('loadFwdMarketRate', {
      type: 'FwdMarketRate',
      args: {
        currencyId: intArg(),
        tenorId: intArg(),
      },
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        const session = getSession(context)
        const value = await context.prisma.fwdMarketRate.findMany({
          where: {
            currencyId: args.currencyId,
            tenorId: args.tenorId,
            sessionId: session.id,
            NOT: {
              userSessionId: userId,
            },
          },
        })
        return value
      },
    })
    t.nonNull.list.nonNull.field('loadFwdMarketRateBySession', {
      type: 'FwdMarketRate',
      args: {
        sessionId: intArg(),
        currencyId: intArg(),
        tenorId: intArg(),
      },
      resolve: async (_, args, context) => {
        const value = await context.prisma.FwdMarketRate.findMany({
          where: {
            sessionId: args.sessionId,
            currencyId: args.currencyId,
            tenorId: args.tenorId,
          },
        })
        return value
      },
    })
    t.nonNull.list.nonNull.field('loadFwdBestMarket', {
      type: 'FwdBestMarketRate',
      args: {
        currencyId: intArg(),
      },
      resolve: async (_, args, context) => {
        const session = getSession(context)
        const value = await context.prisma.fwdBestMarketRate.findMany({
          where: {
            sessionId: session.id,
            currencyId: args.currencyId,
          },
          orderBy: {
            id: 'desc',
          },
        })
        return value
      },
    })
  },
})

const FwdRateMutation = extendType({
  type: 'Mutation',
  definition(t) {
    /**
     * Mutation to add a new FwdRate.
     *
     * @param {Object} args - Input arguments for adding FwdRate.
     * @param {float} args.buy - The bid amount of the FwdRate.
     * @param {float} args.sell - The ask amount of the FwdRate.
     * @param {float} args.mmkRatevDeposit - The deposit value for MmkUserRate value.
     * @param {float} args.mmkRatevLoan - The loan value for MmkUserRate value.
     * @param {float} args.mmkRatecvDeposit - The counter value for deposit in MmkUserRate counter value.
     * @param {float} args.mmkRatecvLoan - The counter value for loan in MmkUserRate counter value.
     * @param {int} args.tenorId - The tenorId of the FwdRate.
     * @param {int} args.currencyCvId - The currencyId for Mmk rate conter value.
     *
     * @returns {FwdRateView | null} The new FwdRate added or null if no insertion is performed.
     *
     * @memberOf Rate
     * @name addFwdRate
     * @function
     */
    t.field('addUserFwdRate', {
      type: 'FwdRate',
      args: {
        buy: nonNull(floatArg()),
        sell: nonNull(floatArg()),
        vDeposit: nonNull(floatArg()),
        vLoan: nonNull(floatArg()),
        cvDeposit: nonNull(floatArg()),
        cvLoan: nonNull(floatArg()),
        tenorId: nonNull(intArg()),
        currencyId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        // get the userSeesionId of the user
        const userSessionId = getUserSessionId(context)
        const session = getSession(context)

        const data = {
          buy: args.buy,
          sell: args.sell,
          vDeposit: args.vDeposit,
          vLoan: args.vLoan,
          cvDeposit: args.cvDeposit,
          cvLoan: args.cvLoan,
          currencyId: args.currencyId,
          tenorId: args.tenorId,
          userSessionId: userSessionId,
        }

        const newFwdRate = await context.prisma.fwdRate.create({ data })

        const fwdRateInserted = await context.prisma.fwdMarketRate.findUnique({
          where: {
            id: newFwdRate.id,
          },
        })

        context.pubsub.publish('FWD_MARKET', {
          data: fwdRateInserted,
        })

        context.pubsub.publish('ADMIN_MARKET_RATE', {
          data: { ...fwdRateInserted, market: 2 },
        })

        let loadFairValue = await context.prisma.fairValue.findMany({
          where: {
            sessionId: session.id,
            currencyId: args.currencyId,
          },
          orderBy: {
            tenorId: 'asc',
          },
        })

        // context.pubsub.publish("FAIR_VALUE", {
        //   fairValue: loadFairValue,
        //   sessionId: session.id,
        //   currencyId: args.currencyCvId,
        //   id: userSessionId
        // });

        // context.pubsub.publish("BEST_FWD_RATES", {
        //   loadBestFwdRate: loadBestFwdRate,
        //   sessionId: session.id,
        //   currencyId: args.currencyCvId,
        //   id: userSessionId
        // });

        // Publish a message to the "FWD_RATES_ADDED" channel

        return fwdRateInserted
      },
    })
  },
})

module.exports = {
  FwdRateQuery,
  FwdRateMutation,
}
