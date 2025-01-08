const { extendType, intArg, floatArg, nonNull, list, arg } = require('nexus')
const { getSession } = require('../../utils/index.js')
const { GraphQLError } = require('graphql')
const { getUserId } = require('../../auth/jwt.js')
const { checkUserTeamPrivilegeDirect } = require('../../utils/types.js')
const { MMK_MARKET_ID } = require('../../constant/index.js')

/**
 * @namespace mmkRateQuery
 */

const mmkRateQuery = extendType({
  type: 'Query',
  definition(t) {
    /**
     * Load MMK rate for the current user and specified currency.
     * @param {int} currencyId - The ID of the currency.
     * @returns {MmkMarketRate[]} List of MMK rates for the specified currency and user.
     * @memberOf mmkRateQuery
     * @name loadMmkUserRate
     * @function
     */
    t.nonNull.list.nonNull.field('loadMmkUserRate', {
      type: 'MmkMarketRate',
      args: {
        currencyId: intArg(),
      },
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        if (!userId) {
          return new GraphQLError('Unauthorized, please login again')
        }
        return context.prisma.mmkMarketRate.findMany({
          where: {
            userTeamId: userId,
            currencyId: args.currencyId,
          },
        })
      },
    })

    // begin change
    /**
     * Retrieves a list of mmk market rates for the current team.
     * @returns {mmkMarketRate[]} List of mmk market rates for the current team.
     * @memberOf mmkRateQuery
     * @name loadMmkUserRate
     * @function
     */
    t.nonNull.list.nonNull.field('loadMmkTeamRate', {
      type: 'MmkMarketRate',
      args: {
        currencyId: intArg(),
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
        const value = await context.prisma.mmkTeamMarketRate.findMany({
          where: {
            teamId: userTeam.teamId,
            currencyId: args.currencyId,
          },
        })
        return value
      },
    })
    // end change

    /**
     * Load MMK user rank.
     * @returns {int} The rank of the current user.
     * @memberOf mmkRateQuery
     * @name loadMmkUserRank
     * @function
     */
    t.int('loadMmkUserRank', {
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        if (!userId) {
          return new GraphQLError('Unauthorized, please login again')
        }
        const item = await context.prisma.mmkRank.findFirst({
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
     * Load MMK team rank.
     * @returns {int} The rank of the current team.
     * @memberOf mmkRateQuery
     * @name loadMmkTeamRank
     * @function
     */
    t.int('loadMmkTeamRank', {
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
        const item = await context.prisma.mmkTeamRank.findFirst({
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
     * Load MMK user positions.
     * @returns {MmkPosition[]} List of MMK positions for the current user.
     * @memberOf mmkRateQuery
     * @name loadUserMmkPosition
     * @function
     */
    t.nonNull.list.nonNull.field('loadUserMmkPosition', {
      type: 'MmkPosition',
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        if (!userId) {
          return new GraphQLError('Unauthorized, please login again')
        }
        const item = await context.prisma.mmkPosition.findMany({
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
     * Retrieves a list of spot positions for the current user.
     * @returns {MmkPosition[]} List of spot positions for the current team.
     * @memberOf mmkRateQuery
     * @name loadTeamMmkPosition
     * @function
     */
    t.nonNull.list.nonNull.field('loadTeamMmkPosition', {
      type: 'MmkPosition',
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
        const item = await context.prisma.mmkPositionByTeam.findMany({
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
     * Load MMK user position by currency and tenor.
     * @param {object} args - The input arguments for retrieving MMK positions.
     * @param {number} args.currencyId - The ID of the currency.
     * @param {number} args.tenorId - The ID of the tenor.
     * @returns {MmkPosition} The MMK position for the current user, currency, and tenor.
     * @memberOf mmkRateQuery
     * @name loadUserMmkPositionByTenor
     * @function
     */
    t.nonNull.field('loadUserMmkPositionByTenor', {
      type: 'MmkPosition',
      args: {
        currencyId: nonNull(intArg()),
        tenorId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        if (!userId) {
          return new GraphQLError('Unauthorized, please login again')
        }
        const item = await context.prisma.mmkPosition.findFirst({
          where: {
            userTeamId: userId,
            currencyId: args.currencyId,
            tenorId: args.tenorId,
          },
        })
        return item
      },
    })

    // begin change

    /**
     * Load MMK team position by currency and tenor.
     * @param {int} currencyId - The ID of the currency.
     * @param {int} tenorId - The ID of the tenor.
     * @returns {MmkPosition} The MMK position for the team, currency, and tenor.
     * @memberOf mmkRateQuery
     * @name loadTeamMmkPositionByTenor
     * @function
     */
    t.nonNull.field('loadTeamMmkPositionByTenor', {
      type: 'MmkPosition',
      args: {
        currencyId: nonNull(intArg()),
        tenorId: nonNull(intArg()),
      },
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
        const item = await context.prisma.mmkPositionByTeam.findFirst({
          where: {
            teamId: userTeam.teamId,
            currencyId: args.currencyId,
            tenorId: args.tenorId,
          },
        })

        return item
      },
    })

    // end change
    /**
     * Load MMK market rates by user session ID.
     * @param {int} userTeamId - The ID of the user session.
     * @returns {MmkMarketRate[]} List of MMK rates for the specified user session.
     * @memberOf mmkRateQuery
     * @name loadMmkUserRateById
     * @function
     */
    t.nonNull.list.nonNull.field('loadMmkUserRateById', {
      type: 'MmkMarketRate',
      args: {
        userTeamId: intArg(),
      },
      resolve: async (_, args, context) => {
        const session = getSession(context)
        const value = await context.prisma.mmkMarketRate.findMany({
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
     * Load MMK market rates by user session ID.
     * @param {int} userTeamId - The ID of the team session.
     * @returns {MmkMarketRate[]} List of MMK rates for the specified user session.
     * @memberOf mmkRateQuery
     * @name loadMmkTeamRateById
     * @function
     */
    t.nonNull.list.nonNull.field('loadMmkTeamRateById', {
      type: 'MmkMarketRate',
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

        const value = await context.prisma.mmkTeamLastQuotation.findMany({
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
     * Load MMK market rates by currency and tenor.
     * @param {int} currencyId - The ID of the currency.
     * @param {int} tenorId - The ID of the tenor.
     * @returns {MmkMarketRate[]} List of MMK rates for the specified currency and tenor.
     * @memberOf mmkRateQuery
     * @name loadMmkMarketRate
     * @function
     */
    t.nonNull.list.nonNull.field('loadMmkMarketRate', {
      type: 'MmkMarketRate',
      args: {
        currencyId: nonNull(intArg()),
        tenorId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        const session = getSession(context)
        if (!userId || !session) {
          return new GraphQLError('Unauthorized, please login again')
        }
        const value = await context.prisma.mmkMarketRate.findMany({
          where: {
            currencyId: args.currencyId,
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
     * Load MMK market rates by currency and tenor.
     * @param {int} currencyId - The ID of the currency.
     * @param {int} tenorId - The ID of the tenor.
     * @returns {MmkMarketRate[]} List of MMK rates for the specified currency and tenor.
     * @memberOf mmkRateQuery
     * @name loadMmkMarketRate
     * @function
     */
    t.nonNull.list.nonNull.field('loadMmkTeamMarketRate', {
      type: 'MmkMarketRate',
      args: {
        currencyId: nonNull(intArg()),
        tenorId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        const session = getSession(context)

        if (!userId || !session) {
          return new GraphQLError('Unauthorized, please login again')
        }

        const userTeam = await context.prisma.userTeam.findUnique({
          where: {
            id: userId,
          },
        })

        const value = await context.prisma.mmkTeamMarketRate.findMany({
          where: {
            currencyId: args.currencyId,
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
     * Load MMK market rates by session, currency, and tenor.
     * @param {int} sessionId - The ID of the session.
     * @param {int} currencyId - The ID of the currency.
     * @param {int} tenorId - The ID of the tenor.
     * @returns {MmkMarketRate[]} List of MMK rates for the specified session, currency, and tenor.
     * @memberOf mmkRateQuery
     * @name loadMmkMarketRateBySession
     * @function
     */
    t.nonNull.list.nonNull.field('loadMmkMarketRateBySession', {
      type: 'MmkMarketRate',
      args: {
        sessionId: intArg(),
        currencyId: intArg(),
        tenorId: intArg(),
      },
      resolve: async (_, args, context) => {
        const value = await context.prisma.MmkMarketRate.findMany({
          where: {
            sessionId: args.sessionId,
            currencyId: args.currencyId,
            tenorId: args.tenorId,
          },
        })
        return value
      },
    })
    /**
     * Load MMK best market rates by currency.
     * @param {int} currencyId - The ID of the currency.
     * @returns {MmkBestMarketRate[]} List of MMK best market rates for the specified currency.
     * @memberOf mmkRateQuery
     * @name loadMmkBestMarket
     * @function
     */
    t.nonNull.list.nonNull.field('loadMmkBestMarket', {
      type: 'MmkBestMarketRate',
      args: {
        currencyId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const session = getSession(context)
        const value = await context.prisma.mmkBestMarketRate.findMany({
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

    // begin change

    /**
     * Load MMK best market rates by currency for team.
     * @param {int} currencyId - The ID of the currency.
     * @returns {MmkBestMarketRate[]} List of MMK best market rates for the specified currency and team.
     * @memberOf mmkRateQuery
     * @name loadMmkTeamBestMarket
     * @function
     */
    t.nonNull.list.nonNull.field('loadMmkTeamBestMarket', {
      type: 'MmkBestMarketRate',
      args: {
        currencyId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const session = getSession(context)
        const value = await context.prisma.mmkTeamBestMarketRate.findMany({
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

    // end change

    // ********************************* STAT FUNCTIONS ***************************************

    // begin change

    /**
     * Retrieves a list of MMK user ranks by session.
     * @param {int} sessionId - The ID of the session.
     * @returns {MmkRank[]} List of MMK user ranks for the specified session.
     * @memberOf mmkRateQuery
     * @name mmkUserRankBySession
     * @function
     */
    t.list.field('mmkUserRankBySession', {
      type: 'MmkRank',
      args: {
        sessionId: intArg(),
      },
      resolve: async (_, args, context) => {
        const item = await context.prisma.mmkRank.findMany({
          where: {
            sessionId: args.sessionId,
          },
        })
        return item
      },
    })

    /**
     * Retrieves a list of MMK team ranks by session.
     * @param {int} sessionId - The ID of the session.
     * @returns {MmkRank[]} List of MMK team ranks for the specified session.
     * @memberOf mmkRateQuery
     * @name mmkTeamRankBySession
     * @function
     */
    t.list.field('mmkTeamRankBySession', {
      type: 'MmkRank',
      args: {
        sessionId: intArg(),
      },
      resolve: async (_, args, context) => {
        const item = await context.prisma.mmkTeamRank.findMany({
          where: {
            sessionId: args.sessionId,
          },
        })
        return item
      },
    })

    /**
     * Retrieves a list of transactions for the specified session ID.
     * @param {int} sessionId - The ID of the session.
     * @returns {MmkBlotter[]} List of transactions for the specified session ID.
     * @memberOf mmkRateQuery
     * @name mmkTeamRankBySession
     * @function
     */
    t.list.field('mmkTransactionBySession', {
      type: 'MmkBlotter',
      args: {
        sessionId: intArg(),
      },
      resolve: async (_, args, context) => {
        const item = await context.prisma.mmkBlotter.findMany({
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
     * Retrieves a list of MMK user best rate histories by session.
     * @param {int} sessionId - The ID of the session.
     * @returns {MmkBestRateHistory[]} List of MMK user best rate histories for the specified session.
     * @memberOf mmkRateQuery
     * @name mmkBestRateHistoryBySession
     * @function
     */
    t.list.field('mmkBestRateHistoryBySession', {
      type: 'MmkBestRateHistory',
      args: {
        sessionId: intArg(),
      },
      resolve: async (_, args, context) => {
        const item = await context.prisma.mmkBestRateHistory.findMany({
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
     * Retrieves a list of MMK team best rate histories by session.
     * @param {int} sessionId - The ID of the session.
     * @returns {MmkBestRateHistory[]} List of MMK team best rate histories for the specified session.
     * @memberOf mmkRateQuery
     * @name mmkTeamBestRateHistoryBySession
     * @function
     */
    t.list.field('mmkTeamBestRateHistoryBySession', {
      type: 'MmkBestRateHistory',
      args: {
        sessionId: intArg(),
      },
      resolve: async (_, args, context) => {
        const item = await context.prisma.mmkTeamBestRateHistory.findMany({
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
     * Retrieves a list of MMK user rate histories by session.
     * @param {int} sessionId - The ID of the session.
     * @returns {GeneralMmkQuotation[]} List of MMK user rate histories for the specified session.
     * @memberOf mmkRateQuery
     * @name mmkRateHistoryBySession
     * @function
     */
    t.list.field('mmkRateHistoryBySession', {
      type: 'GeneralMmkQuotation',
      args: {
        sessionId: intArg(),
      },
      resolve: async (_, args, context) => {
        const item = await context.prisma.generalMmkQuotation.findMany({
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
    // end change
  },
})

/**
 * @namespace MmkRateMutation
 */

const MmkRateMutation = extendType({
  type: 'Mutation',
  definition(t) {
    /**
     * Add MMK user rate.
     * @param {float} deposit - The deposit rate value.
     * @param {float} loan - The loan rate value.
     * @param {int} tenorId - The ID of the tenor.
     * @param {int} currencyId - The ID of the session currency.
     * @returns {MmkRate} The created MMK user rate.
     * @memberOf MmkRateMutation
     * @name addUserMmkRate
     * @function
     */
    t.field('addUserMmkRate', {
      type: 'MmkRate',
      args: {
        deposit: nonNull(floatArg()),
        loan: nonNull(floatArg()),
        tenorId: nonNull(intArg()),
        currencyId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        try {
          // get the userTeamId from userData in the context
          const userTeamId = getUserId(context)
          const session = getSession(context)

          // check if the user is authorized to change the price
          const isAuthorize = await checkUserTeamPrivilegeDirect(
            context.prisma,
            session.id,
            userTeamId,
            MMK_MARKET_ID,
          )

          if (!isAuthorize) {
            return new GraphQLError(
              `You do not have access to change the mmk quotation`,
            )
          }

          // create the new mmkUserPosition
          const createdRate = await context.prisma.mmkRate.create({
            data: {
              deposit: args.deposit,
              loan: args.loan,
              tenorId: args.tenorId,
              currencyId: args.currencyId,
              userTeamId: userTeamId,
            },
          })
          const value = await context.prisma.mmkMarketRate.findFirst({
            where: {
              id: createdRate.id,
            },
          })

          if (!value) {
            return new GraphQLError(
              `Failed to retrieve the created MMK market rate`,
            )
          }

          context.pubsub.publish('MMK_MARKET', {
            data: value,
          })

          context.pubsub.publish('MMK_PRICE', {
            data: { ...value },
          })

          context.pubsub.publish('ADMIN_MARKET_RATE', {
            data: { ...value, market: 3 },
          })

          return value
        } catch (error) {
          // Log the error for debugging purposes
          console.error('Error in addUserMmkRate:', error)
          return new GraphQLError(
            'An error occurred while adding the MMK rate. Please try again later.',
          )
        }
      },
    }),
      /**
       * Add MMK rates for a session.
       * @param {object} args - The input arguments for adding MMK rates for a session.
       * @param {InputMmkRate[]} args.data - The list of MMK rate data to add.
       * @returns {SessionMmkRate[]} The list of added session MMK rates.
       * @memberOf MmkRateMutation
       * @name addSessionMmkRate
       * @function
       */
      t.nonNull.list.nonNull.field('addSessionMmkRate', {
        type: 'SessionMmkRate',
        args: {
          data: list(arg({ type: 'InputMmkRate' })),
        },
        resolve: async (_, args, context) => {
          try {
            if (args.data.length <= 0) {
              return new GraphQLError('Invalid Input')
            }
            await context.prisma.sessionMmkRate.createMany({
              data: args.data,
            })

            const mmkLastSessionRate =
              await context.prisma.mmkLastSessionRate.findMany({
                where: {
                  sessionId: args.data[0].sessionId,
                },
              })

            return mmkLastSessionRate
          } catch (error) {
            console.error('Error in addSessionMmkRate:', error)
          }
        },
      })
  },
})

module.exports = {
  mmkRateQuery,
  MmkRateMutation,
}
