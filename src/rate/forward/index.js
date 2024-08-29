const { extendType, intArg, floatArg, nonNull } = require('nexus')
const { getUserTeamId, getSession } = require('../../utils/index.js')
const { GraphQLError } = require('graphql')
const { getUserId } = require('../../auth/jwt.js')

/**
 * @namespace Rate
 */

const FwdRateQuery = extendType({
  type: 'Query',
  definition(t) {
    /**
     * Load Fwd user rate.
     * @param {object} args - The input arguments for loading the Fwd user rate.
     * @param {number} args.sessionCurrencyId - The ID of the session currency.
     * @returns {FwdMarketRate[]} - A list of Fwd user rates.
     * @memberOf Rate
     * @name loadFwdUserRate
     * @function
     */
    t.nonNull.list.nonNull.field('loadFwdUserRate', {
      type: 'FwdMarketRate',
      args: {
        sessionCurrencyId: intArg(),
      },
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        return await context.prisma.fwdMarketRate.findMany({
          where: {
            userTeamId: userId,
            sessionCurrencyId: args.sessionCurrencyId,
          },
        })
      },
    })

    // begin change
    t.nonNull.list.nonNull.field('loadFwdTeamRate', {
      type: 'FwdMarketRate',
      args: {
        sessionCurrencyId: intArg(),
      },
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        // get the userTeam element so we can extract the teamId
        const userTeam = await context.prisma.userTeam.findUnique({
          where: {
            id: userId,
          },
        })
        const result = await context.prisma.fwdTeamMarketRate.findMany({
          where: {
            teamId: userTeam.teamId,
            sessionCurrencyId: args.sessionCurrencyId,
          },
        })

        return result
      },
    })
    // end change

    /**
     * Load Fwd user rank.
     * @returns {number} - The Fwd user rank.
     * @memberOf Rate
     * @name loadFwdUserRank
     * @function
     */
    t.int('loadFwdUserRank', {
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        const item = await context.prisma.fwdRank.findFirst({
          where: {
            userTeamId: userId,
          },
          select: {
            rank: true,
          },
        })
        return item?.rank ?? 0
      },
    })

    t.int('loadFwdTeamRank', {
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        // get the userTeam element so we can extract the teamId
        const userTeam = await context.prisma.userTeam.findUnique({
          where: {
            id: userId,
          },
        })
        const item = await context.prisma.fwdTeamRank.findFirst({
          where: {
            teamId: userTeam.teamId,
          },
          select: {
            rank: true,
          },
        })
        return item?.rank ?? 0
      },
    })
    /**
     * Load user Fwd position.
     * @returns {FwdPosition[]} - A list of user Fwd positions.
     * @memberOf Rate
     * @name loadUserFwdPosition
     * @function
     */
    t.nonNull.list.nonNull.field('loadUserFwdPosition', {
      type: 'FwdPosition',
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        const item = await context.prisma.fwdPosition.findMany({
          where: {
            userTeamId: userId,
          },
          orderBy: {
            tenorId: 'asc',
          },
        })
        return item
      },
    })

    // begin change
    t.nonNull.list.nonNull.field('loadTeamFwdPosition', {
      type: 'FwdPosition',
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        const userTeam = await context.prisma.userTeam.findUnique({
          where: {
            id: userId,
          },
        })
        const item = await context.prisma.fwdPositionByTeam.findMany({
          where: {
            teamId: userTeam.teamId,
          },
          orderBy: {
            tenorId: 'asc',
          },
        })
        return item
      },
    })
    // end change

    /**
     * Load user Fwd position by tenor.
     * @param {object} args - The input arguments for loading user Fwd position by tenor.
     * @param {number} args.sessionCurrencyId - The ID of the currency.
     * @param {number} args.tenorId - The ID of the tenor.
     * @returns {FwdPosition[]} - A list of user Fwd positions by tenor.
     * @memberOf Rate
     * @name loadUserFwdPositionByTenor
     * @function
     */
    t.nonNull.list.nonNull.field('loadUserFwdPositionByTenor', {
      type: 'FwdPosition',
      args: {
        sessionCurrencyId: nonNull(intArg()),
        tenorId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        const item = await context.prisma.fwdPosition.findMany({
          where: {
            userTeamId: userId,
            sessionCurrencyId: args.sessionCurrencyId,
            tenorId: args.tenorId,
          },
        })
        return item
      },
    })

    // begin change
    t.nonNull.list.nonNull.field('loadTeamFwdPositionByTenor', {
      type: 'FwdPosition',
      args: {
        sessionCurrencyId: nonNull(intArg()),
        tenorId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        const userTeam = await context.prisma.userTeam.findUnique({
          where: {
            id: userId,
          },
        })
        const item = await context.prisma.fwdPositionByTeam.findMany({
          where: {
            teamId: userTeam.teamId,
            sessionCurrencyId: args.sessionCurrencyId,
            tenorId: args.tenorId,
          },
        })
        return item
      },
    })
    // end change

    /**
     * Load Fwd user rate by ID.
     * @param {object} args - The input arguments for loading Fwd user rate by ID.
     * @param {number} args.userTeamId - The ID of the user session.
     * @returns {FwdMarketRate[]} - A list of Fwd user rates by ID.
     * @memberOf Rate
     * @name loadFwdUserRateById
     * @function
     */
    t.nonNull.list.nonNull.field('loadFwdUserRateById', {
      type: 'FwdMarketRate',
      args: {
        userTeamId: intArg(),
      },
      resolve: async (_, args, context) => {
        const session = getSession(context)
        const value = await context.prisma.fwdMarketRate.findMany({
          where: {
            userTeamId: args.userTeamId,
            sessionId: session.id,
          },
        })
        return value
      },
    })

    // begin change
    t.nonNull.list.nonNull.field('loadFwdTeamRateById', {
      type: 'FwdMarketRate',
      args: {
        userTeamId: intArg(),
      },
      resolve: async (_, args, context) => {
        const session = getSession(context)

        const userTeam = await context.prisma.userTeam.findUnique({
          where: {
            id: args.userTeamId,
          },
        })

        const value = await context.prisma.fwdTeamMarketRate.findMany({
          where: {
            teamId: userTeam.teamId,
            sessionId: session.id,
          },
        })
        return value
      },
    })

    // end change
    /**
     * Load Fwd market rate.
     * @param {object} args - The input arguments for loading Fwd market rate.
     * @param {number} args.sessionCurrencyId - The ID of the currency.
     * @param {number} args.tenorId - The ID of the tenor.
     * @returns {FwdMarketRate[]} - A list of Fwd market rates.
     * @memberOf Rate
     * @name loadFwdMarketRate
     * @function
     */
    t.nonNull.list.nonNull.field('loadFwdMarketRate', {
      type: 'FwdMarketRate',
      args: {
        sessionCurrencyId: intArg(),
        tenorId: intArg(),
      },
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        const session = getSession(context)
        const value = await context.prisma.fwdMarketRate.findMany({
          where: {
            sessionCurrencyId: args.sessionCurrencyId,
            tenorId: args.tenorId,
            sessionId: session.id,
            NOT: {
              userTeamId: userId,
            },
          },
        })
        return value
      },
    })

    // begin change
    t.nonNull.list.nonNull.field('loadFwdTeamMarketRate', {
      type: 'FwdMarketRate',
      args: {
        sessionCurrencyId: intArg(),
        tenorId: intArg(),
      },
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        const session = getSession(context)

        const userTeam = await context.prisma.userTeam.findUnique({
          where: {
            id: userId,
          },
        })

        const value = await context.prisma.fwdTeamMarketRate.findMany({
          where: {
            sessionCurrencyId: args.sessionCurrencyId,
            tenorId: args.tenorId,
            sessionId: session.id,
            NOT: {
              teamId: userTeam.teamId,
            },
          },
        })
        return value
      },
    })
    // end change

    /**
     * Load Fwd market rate by session.
     * @param {object} args - The input arguments for loading Fwd market rate by session.
     * @param {number} args.sessionId - The ID of the session.
     * @param {number} args.sessionCurrencyId - The ID of the currency.
     * @param {number} args.tenorId - The ID of the tenor.
     * @returns {FwdMarketRate[]} - A list of Fwd market rates by session.
     * @memberOf Rate
     * @name loadFwdMarketRateBySession
     * @function
     */
    t.nonNull.list.nonNull.field('loadFwdMarketRateBySession', {
      type: 'FwdMarketRate',
      args: {
        sessionId: intArg(),
        sessionCurrencyId: intArg(),
        tenorId: intArg(),
      },
      resolve: async (_, args, context) => {
        const value = await context.prisma.FwdMarketRate.findMany({
          where: {
            sessionId: args.sessionId,
            sessionCurrencyId: args.sessionCurrencyId,
            tenorId: args.tenorId,
          },
        })
        return value
      },
    })
    /**
     * Load best Fwd market rates.
     * @param {object} args - The input arguments for loading best Fwd market rates.
     * @param {number} args.sessionCurrencyId - The ID of the currency.
     * @returns {FwdBestMarketRate[]} - A list of best Fwd market rates.
     * @memberOf Rate
     * @name loadFwdBestMarket
     * @function
     */
    t.nonNull.list.nonNull.field('loadFwdBestMarket', {
      type: 'FwdBestMarketRate',
      args: {
        sessionCurrencyId: intArg(),
      },
      resolve: async (_, args, context) => {
        const session = getSession(context)
        const value = await context.prisma.fwdBestMarketRate.findMany({
          where: {
            sessionId: session.id,
            sessionCurrencyId: args.sessionCurrencyId,
          },
          orderBy: {
            id: 'desc',
          },
        })
        return value
      },
    })

    // t.nonNull.list.nonNull.field('loadFwdCurrencies', {
    //   type: 'Currency',
    //   resolve: async (_, args, context) => {
    //     const get_currencies = await context.prisma.fwdPosition.findMany({
    //       select: {
    //         currencyId: true,
    //       },
    //       distinct: ['currencyId'],
    //     })

    //     const currencies = get_currencies.map((item) => item.currencyId)

    //     const existing_currency = await context.prisma.currency.findMany({
    //       where: {
    //         id: {
    //           in: currencies,
    //         },
    //       },
    //     })

    //     return existing_currency
    //   },
    // })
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
     * @param {float} args.vDeposit - The deposit value for MmkUserRate value.
     * @param {float} args.vLoan - The loan value for MmkUserRate value.
     * @param {float} args.cvDeposit - The counter value for deposit in MmkUserRate counter value.
     * @param {float} args.cvLoan - The counter value for loan in MmkUserRate counter value.
     * @param {int} args.tenorId - The tenorId of the FwdRate.
     * @param {int} args.sessionCurrencyId - The sessionCurrencyId for Mmk rate conter value.
     *
     * @returns {FwdRateView | null} The new FwdRate added or null if no insertion is performed.
     *
     * @memberOf Rate
     * @name addUserFwdRate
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
        sessionCurrencyId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        // get the userSeesionId of the user
        const userTeamId = getUserTeamId(context)
        const session = getSession(context)

        const data = {
          buy: args.buy,
          sell: args.sell,
          vDeposit: args.vDeposit,
          vLoan: args.vLoan,
          cvDeposit: args.cvDeposit,
          cvLoan: args.cvLoan,
          sessionCurrencyId: args.sessionCurrencyId,
          tenorId: args.tenorId,
          userTeamId: userTeamId,
        }

        const newFwdRate = await context.prisma.fwdRate.create({ data })

        const fwdRateInserted =
          await context.prisma.fwdTeamMarketRate.findUnique({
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
            sessionCurrencyId: args.sessionCurrencyId,
          },
          orderBy: {
            tenorId: 'asc',
          },
        })

        // context.pubsub.publish("FAIR_VALUE", {
        //   fairValue: loadFairValue,
        //   sessionId: session.id,
        //   currencyId: args.currencyCvId,
        //   id: userTeamId
        // });

        // context.pubsub.publish("BEST_FWD_RATES", {
        //   loadBestFwdRate: loadBestFwdRate,
        //   sessionId: session.id,
        //   currencyId: args.currencyCvId,
        //   id: userTeamId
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
