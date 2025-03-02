const { extendType, intArg, floatArg, nonNull } = require('nexus')
const { getUserTeamId, getSession } = require('../../utils/index.js')
const { GraphQLError } = require('graphql')
const { getUserId } = require('../../auth/jwt.js')
const { checkUserTeamPrivilegeDirect } = require('../../utils/types.js')
const { FWD_MARKET_ID } = require('../../constant/index.js')

/**
 * @namespace FwdRateQuery
 */

const FwdRateQuery = extendType({
  type: 'Query',
  definition(t) {
    /**
     * Load Fwd user rate.
     * @param {int} sessionCurrencyId - The ID of the session currency.
     * @returns {FwdMarketRate[]} - A list of Fwd user rates.
     * @memberOf FwdRateQuery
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
        if (!userId) {
          return new GraphQLError('Unauthorized, please login again')
        }
        return await context.prisma.fwdMarketRate.findMany({
          where: {
            userTeamId: userId,
            sessionCurrencyId: args.sessionCurrencyId,
          },
        })
      },
    })

    // begin change
    /**
     * Load Fwd team rate.
     * @param {int} sessionCurrencyId - The ID of the session currency.
     * @returns {FwdMarketRate[]} - A list of Fwd team rates.
     * @memberOf FwdRateQuery
     * @name loadFwdTeamRate
     * @function
     */
    t.nonNull.list.nonNull.field('loadFwdTeamRate', {
      type: 'FwdMarketRate',
      args: {
        sessionCurrencyId: intArg(),
      },
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        if (!userId) {
          return new GraphQLError('Unauthorized, please login again')
        }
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
     * @memberOf FwdRateQuery
     * @name loadFwdUserRank
     * @function
     */
    t.int('loadFwdUserRank', {
      resolve: async (_, args, context) => {
        const userId = getUserId(context)

        if (!userId) {
          return new GraphQLError('Unauthorized, please login again')
        }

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

    /**
     * Load Fwd team rank.
     * @returns {number} - The Fwd team rank.
     * @memberOf FwdRateQuery
     * @name loadFwdTeamRank
     * @function
     */
    t.int('loadFwdTeamRank', {
      description: 'Load Fwd team rank.',
      resolve: async (_, args, context) => {
        const userId = getUserId(context)

        if (!userId) {
          return new GraphQLError('Unauthorized, please login again')
        }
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
     * @memberOf FwdRateQuery
     * @name loadUserFwdPosition
     * @function
     */
    t.nonNull.list.nonNull.field('loadUserFwdPosition', {
      type: 'FwdPosition',
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        if (!userId) {
          return new GraphQLError('Unauthorized, please login again')
        }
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
    /**
     * Load team Fwd position.
     * @returns {FwdPosition[]} - A list of team Fwd positions.
     * @memberOf FwdRateQuery
     * @name loadTeamFwdPosition
     * @function
     */
    t.nonNull.list.nonNull.field('loadTeamFwdPosition', {
      type: 'FwdPosition',
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        if (!userId) {
          return new GraphQLError('Unauthorized, please login again')
        }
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
     * @param {int} sessionCurrencyId - The ID of the currency.
     * @param {int} tenorId - The ID of the tenor.
     * @returns {FwdPosition[]} - A list of user Fwd positions by tenor.
     * @memberOf FwdRateQuery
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
        if (!userId) {
          return new GraphQLError('Unauthorized, please login again')
        }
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
    /**
     * Load team Fwd position by tenor.
     * @param {int} sessionCurrencyId - The ID of the currency.
     * @param {int} tenorId - The ID of the tenor.
     * @returns {FwdPosition[]} - A list of team Fwd positions by tenor.
     * @memberOf FwdRateQuery
     * @name loadTeamFwdPositionByTenor
     * @function
     */
    t.nonNull.list.nonNull.field('loadTeamFwdPositionByTenor', {
      type: 'FwdPosition',
      args: {
        sessionCurrencyId: nonNull(intArg()),
        tenorId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        if (!userId) {
          return new GraphQLError('User not found')
        }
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
     * @param {int} userTeamId - The ID of the user session.
     * @returns {FwdMarketRate[]} - A list of Fwd user rates by ID.
     * @memberOf FwdRateQuery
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
    /**
     * Load Fwd team rate by ID.
     * @param {int} userTeamId - The ID of the user session.
     * @returns {FwdMarketRate[]} - A list of Fwd team rates by ID.
     * @memberOf FwdRateQuery
     * @name loadFwdTeamRateById
     * @function
     */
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
     * @param {int} sessionCurrencyId - The ID of the currency.
     * @param {int} tenorId - The ID of the tenor.
     * @returns {FwdMarketRate[]} - A list of Fwd market rates.
     * @memberOf FwdRateQuery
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
        if (!userId || !session) {
          return new GraphQLError('Unauthorized, please login again ')
        }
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
    /**
     * Load Fwd team market rate.
     * @param {int} sessionCurrencyId - The ID of the currency.
     * @param {int} tenorId - The ID of the tenor.
     * @returns {FwdMarketRate[]} - A list of Fwd team market rates.
     * @memberOf FwdRateQuery
     * @name loadFwdTeamMarketRate
     * @function
     */
    t.nonNull.list.nonNull.field('loadFwdTeamMarketRate', {
      type: 'FwdMarketRate',
      args: {
        sessionCurrencyId: intArg(),
        tenorId: intArg(),
      },
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        const session = getSession(context)

        if (!userId || !session) {
          return new GraphQLError('Unauthorized, please login again ')
        }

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
     * @param {int} sessionId - The ID of the session.
     * @param {int} sessionCurrencyId - The ID of the currency.
     * @param {int} tenorId - The ID of the tenor.
     * @returns {FwdMarketRate[]} - A list of Fwd market rates by session.
     * @memberOf FwdRateQuery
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
        const value = await context.prisma.FwdTeamMarketRate.findMany({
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
     * @param {int} sessionCurrencyId - The ID of the currency.
     * @returns {FwdBestMarketRate[]} - A list of best Fwd market rates.
     * @memberOf FwdRateQuery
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
        const value = await context.prisma.fwdTeamBestMarketRate.findMany({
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

    // ********************************* STAT FUNCTIONS ***************************************

    /**
     * Retrieves a list of user Fwd ranks grouped by session.
     * @param {int} sessionId - The ID of the session to filter user Fwd ranks.
     * @returns {FwdRank[]} - A list of user Fwd ranks grouped by session.
     * @memberOf FwdRateQuery
     * @name loadFwdUserRankBySession
     * @function
     */
    t.list.field('fwdUserRankBySession', {
      type: 'FwdRank',
      args: {
        sessionId: intArg(),
      },
      resolve: async (_, args, context) => {
        const item = await context.prisma.fwdRank.findMany({
          where: {
            sessionId: args.sessionId,
          },
        })
        return item
      },
    })

    /**
     * Retrieves a list of team Fwd ranks grouped by session.
     * @param {int} sessionId - The ID of the session to filter team Fwd ranks.
     * @returns {FwdRank[]} - A list of team Fwd ranks grouped by session.
     * @memberOf FwdRateQuery
     * @name loadFwdTeamRankBySession
     * @function
     */
    t.list.field('fwdTeamRankBySession', {
      type: 'FwdRank',
      args: {
        sessionId: intArg(),
      },
      resolve: async (_, args, context) => {
        const item = await context.prisma.fwdTeamRank.findMany({
          where: {
            sessionId: args.sessionId,
          },
        })
        return item
      },
    })

    /**
     * Retrieves a list of all completed forward transactions in the specified session.
     * @param {int} sessionId - The ID of the session to filter transactions.
     * @returns {FwdBlotter[]} - A list of completed forward transactions.
     * @memberOf FwdRateQuery
     * @name loadFwdTransactionBySession
     * @function
     */
    t.list.field('fwdTransactionBySession', {
      type: 'FwdBlotter',
      args: {
        sessionId: intArg(),
      },
      resolve: async (_, args, context) => {
        const item = await context.prisma.fwdBlotter.findMany({
          where: {
            sessionId: args.sessionId,
          },
          orderBy: {
            id: 'asc',
          },
        })
        return item
      },
    })

    /**
     * Retrieves a list of best forward rate histories for the specified session ID.
     * @param {int} sessionId - The ID of the session.
     * @returns {FwdBestRateHistory[]} - A list of best forward rate histories for the specified session ID.
     * @memberOf FwdRateQuery
     * @name fwdBestRateHistoryBySession
     * @function
     */
    t.list.field('fwdBestRateHistoryBySession', {
      type: 'FwdBestRateHistory',
      args: {
        sessionId: intArg(),
      },
      resolve: async (_, args, context) => {
        const item = await context.prisma.fwdTeamBestRateHistory.findMany({
          where: {
            sessionId: args.sessionId,
          },
          orderBy: {
            id: 'asc',
          },
        })
        return item
      },
    })

    /**
     * Retrieves a list of best forward rate histories for the specified session ID.
     * @param {int} sessionId - The ID of the session.
     * @returns {FwdBestRateHistory[]} - A list of best forward rate histories for the specified session ID.
     * @memberOf FwdRateQuery
     * @name fwdTeamBestRateHistoryBySession
     * @function
     */
    t.list.field('fwdTeamBestRateHistoryBySession', {
      type: 'FwdBestRateHistory',
      args: {
        sessionId: intArg(),
      },
      resolve: async (_, args, context) => {
        const item = await context.prisma.fwdTeamBestRateHistory.findMany({
          where: {
            sessionId: args.sessionId,
          },
          orderBy: {
            id: 'asc',
          },
        })
        return item
      },
    })

    /**
     * Retrieves a list of forward rate histories for the specified session ID.
     * @param {int} sessionId - The ID of the session.
     * @returns {GeneralFwdQuotation[]} - A list of forward rate histories for the specified session ID.
     * @memberOf FwdRateQuery
     * @name fwdRateHistoryBySession
     * @function
     */
    t.list.field('fwdRateHistoryBySession', {
      type: 'GeneralFwdQuotation',
      args: {
        sessionId: intArg(),
      },
      resolve: async (_, args, context) => {
        const item = await context.prisma.generalFwdQuotation.findMany({
          where: {
            sessionId: args.sessionId,
          },
          orderBy: {
            id: 'asc',
          },
        })
        return item
      },
    })
  },
})

/**
 * @namespace FwdRateMutation
 */

const FwdRateMutation = extendType({
  type: 'Mutation',
  definition(t) {
    /**
     * Mutation to add a new FwdRate.
     *
     * @param {float} buy - The bid amount of the FwdRate.
     * @param {float} sell - The ask amount of the FwdRate.
     * @param {float} vDeposit - The deposit value for MmkUserRate value.
     * @param {float} vLoan - The loan value for MmkUserRate value.
     * @param {float} cvDeposit - The counter value for deposit in MmkUserRate counter value.
     * @param {float} cvLoan - The counter value for loan in MmkUserRate counter value.
     * @param {int} tenorId - The tenorId of the FwdRate.
     * @param {int} sessionCurrencyId - The sessionCurrencyId for Mmk rate conter value.
     *
     * @returns {FwdRateView | null} The new FwdRate added or null if no insertion is performed.
     *
     * @memberOf FwdRateMutation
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

        // check if the user is authorized to change the price
        const isAuthorize = await checkUserTeamPrivilegeDirect(
          context.prisma,
          session.id,
          userTeamId,
          FWD_MARKET_ID,
        )

        if (!isAuthorize) {
          return new GraphQLError(
            `You do not have access to change the fwd quotation`,
          )
        }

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

        context.pubsub.publish('FWD_PRICE', {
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
