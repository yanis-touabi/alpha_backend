const {
  extendType,
  intArg,
  floatArg,
  nonNull,
  list,
  inputObjectType,
  arg,
} = require('nexus')
const { getSession, getUserSessionId } = require('../../utils/index.js')
const { GraphQLError } = require('graphql')
const { getUserId } = require('../../auth/jwt.js')

/**
 * @namespace mmkRateQuery
 */

const mmkRateQuery = extendType({
  type: 'Query',
  definition(t) {
    /**
     * Load MMK rate.
     * @param {int} args.currencyId - The ID of the session currency.
     * @param {int} tenorId - The ID of the tenor.
     * @returns {Array} - A list of MMK rate.
     * @memberOf mmkRateQuery
     * @name loadLastMmkUsersRate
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
    t.nonNull.list.nonNull.field('loadUserMmkPosition', {
      type: 'MmkPosition',
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        const item = await context.prisma.mmkPosition.findMany({
          where: {
            userSessionId: userId,
          },
        })
        return item
      },
    })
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
     * @param {float} args.deposit - The deposit rate value.
     * @param {float} args.loan - The loan rate value.
     * @param {int} args.tenorId - The ID of the tenor.
     * @param {int} args.currencyId - The ID of the session currency.
     * @returns {object} - The created MMK user rate.
     * @memberOf MmkRateMutation
     * @name addMmkUserRate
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
          data: value,
          marketId: 3,
        })

        return value
      },
    }),
      t.nonNull.list.nonNull.field('addSessionMmkRate', {
        type: 'SessionMmkRate',
        args: {
          data: list(arg({ type: 'InputMmkRate' })),
        },
        resolve: async (_, args, context) => {
          return context.prisma.sessionMmkRate.createMany({
            data: args.data,
          })
          // return context.prisma.mmkLastSessionRate.findMany({
          //   where: {
          //     rate: args.rate,
          //     currencyId: args.currencyId,
          //     sessionId: args.sessionId,
          //     tenorId: args.tenorId
          //   },
          // })
        },
      })
  },
})
const InputMmkRate = inputObjectType({
  name: 'InputMmkRate',
  definition(t) {
    t.float('rate')
    t.int('sessionId')
    t.int('currencyId')
    t.int('tenorId')
  },
})
module.exports = {
  mmkRateQuery,
  MmkRateMutation,
  InputMmkRate,
}
