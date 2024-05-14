const { extendType, intArg, floatArg, nonNull, list, arg } = require('nexus')
const { getSession } = require('../../utils/index.js')
const { GraphQLError } = require('graphql')
const { getUserId } = require('../../auth/jwt.js')

/**
 * @namespace mmkRateQuery
 */

const mmkRateQuery = extendType({
  type: 'Query',
  definition(t) {
    /**
     * Load MMK rate for the current user and specified currency.
     * @param {object} args - The input arguments for retrieving MMK rates.
     * @param {number} args.currencyId - The ID of the currency.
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
        return context.prisma.mmkMarketRate.findMany({
          where: {
            userSessionId: userId,
            currencyId: args.currencyId,
          },
        })
      },
    })
    /**
     * Load MMK user rank.
     * @returns {number} The rank of the current user.
     * @memberOf mmkRateQuery
     * @name loadMmkUserRank
     * @function
     */
    t.int('loadMmkUserRank', {
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        const item = await context.prisma.mmkRank.findFirst({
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
        const item = await context.prisma.mmkPosition.findMany({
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
        const item = await context.prisma.mmkPosition.findFirst({
          where: {
            userSessionId: userId,
            currencyId: args.currencyId,
            tenorId: args.tenorId,
          },
        })

        return item
      },
    })
    /**
     * Load MMK market rates by user session ID.
     * @param {object} args - The input arguments for retrieving MMK rates.
     * @param {number} args.userSessionId - The ID of the user session.
     * @returns {MmkMarketRate[]} List of MMK rates for the specified user session.
     * @memberOf mmkRateQuery
     * @name loadMmkUserRateById
     * @function
     */
    t.nonNull.list.nonNull.field('loadMmkUserRateById', {
      type: 'MmkMarketRate',
      args: {
        userSessionId: intArg(),
      },
      resolve: async (_, args, context) => {
        const session = getSession(context)
        const value = await context.prisma.mmkMarketRate.findMany({
          where: {
            userSessionId: args.userSessionId,
            sessionId: session.id,
          },
        })
        return value
      },
    })
    /**
     * Load MMK market rates by currency and tenor.
     * @param {object} args - The input arguments for retrieving MMK rates.
     * @param {number} args.currencyId - The ID of the currency.
     * @param {number} args.tenorId - The ID of the tenor.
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
        const value = await context.prisma.mmkMarketRate.findMany({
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
    /**
     * Load MMK market rates by session, currency, and tenor.
     * @param {object} args - The input arguments for retrieving MMK rates.
     * @param {number} args.sessionId - The ID of the session.
     * @param {number} args.currencyId - The ID of the currency.
     * @param {number} args.tenorId - The ID of the tenor.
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
     * @param {object} args - The input arguments for retrieving MMK rates.
     * @param {number} args.currencyId - The ID of the currency.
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
     * @param {object} args - The input arguments for adding the MMK user rate.
     * @param {number} args.deposit - The deposit rate value.
     * @param {number} args.loan - The loan rate value.
     * @param {number} args.tenorId - The ID of the tenor.
     * @param {number} args.currencyId - The ID of the session currency.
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
        // get the userSessionId from userData in the context
        const userSessionId = getUserId(context)
        const session = getSession(context)

        // create the new mmkUserPosition
        let value = await context.prisma.mmkRate.create({
          data: {
            deposit: args.deposit,
            loan: args.loan,
            tenorId: args.tenorId,
            currencyId: args.currencyId,
            userSessionId: userSessionId,
          },
        })
        value = await context.prisma.mmkMarketRate.findFirst({
          where: {
            id: value.id,
          },
        })
        // context.prisma.realForwardRate
        //   .findFirst({
        //     where: {
        //       OR: [
        //         {
        //           mmkUserRateCvId: mmkUserRate.id,
        //         },
        //         {
        //           mmkUserRateValueId: mmkUserRate.id,
        //         },
        //       ],
        //     },
        //     select: {
        //       mmkUserRateCvId: true,
        //       mmkUserRateValueId: true,
        //       rateId: true,
        //     },
        //   })
        //   .then((e) =>
        //     context.prisma.fwdRate.create({
        //       data: e,
        //     }),
        //   )
        // context.pubsub.publish('LAST_MMK_USER_RATES', {
        //   lastMmkUsersRate: mmkUserRate,
        //   sessionId: session.id,
        //   currencyId: args.currencyId,
        //   id: userSessionId,
        // })
        context.pubsub.publish('MMK_MARKET', {
          data: value,
        })

        context.pubsub.publish('ADMIN_MARKET_RATE', {
          data: { ...value, market: 3 },
        })

        return value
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
          if (args.length > 0) {
            return new GraphQLError('Invalid Input')
          }
          await context.prisma.sessionMmkRate.createMany({
            data: args.data,
          })
          return context.prisma.mmkLastSessionRate.findMany({
            where: {
              sessionId: args[0].sessionId,
            },
          })
        },
      })
  },
})

module.exports = {
  mmkRateQuery,
  MmkRateMutation,
}
