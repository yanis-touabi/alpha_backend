const {
  nonNull,
  extendType,
  inputObjectType,
  arg,
  intArg,
  floatArg,
} = require('nexus')
const { getUserId, getUserInformation } = require('../../auth/jwt')
const { getSession } = require('../../utils')

const Mutation = extendType({
  type: 'Mutation',
  definition(t) {
    t.nonNull.field('addUserSpotRate', {
      type: 'SpotMarketRate',
      args: {
        data: nonNull(
          arg({
            type: 'RateInput',
          }),
        ),
      },
      resolve: async (_, args, context) => {
        const user = getUserId(context)
        let value = await context.prisma.spotRate.create({
          data: {
            ...args.data,
            userSessionId: user,
          },
        })

        value = await context.prisma.spotMarketRate.findFirst({
          where: {
            id: value.id,
          },
        })
        // context.prisma.realForwardRate
        //   .findMany({
        //     where: {
        //       rateId: value.id,
        //     },
        //     select: {
        //       mmkUserRateCvId: true,
        //       mmkUserRateValueId: true,
        //       rateId: true,
        //     },
        //   })
        //   .then((e) =>
        //     context.prisma.fwdRate.createMany({
        //       data: e,
        //     })
        //   )
        context.pubsub.publish('SPOT_MARKET', {
          data: value,
        })

        context.pubsub.publish('ADMIN_MARKET_RATE', {
          data: value,
          marketId: 1,
        })

        // context.pubsub.publish('bestmarket')
        // context.pubsub.publish('admintraders')
        // context.pubsub.publish('bestmarketsession')
        return value
      },
    })
    t.nonNull.field('addSessionRate', {
      type: 'SessionRate',
      args: {
        rate: nonNull(floatArg()),
        sid: nonNull(intArg()),
        cid: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const value = await context.prisma.sessionRate.create({
          data: {
            rate: args.rate,
            currencyId: args.cid,
            sessionId: args.sid,
          },
        })
        context.pubsub.publish('SPOT_RATE', {
          data: value,
        })
        return value
      },
    })
  },
})

const Query = extendType({
  type: 'Query',
  definition(t) {
    t.nonNull.list.nonNull.field('loadSpotUserRate', {
      type: 'SpotMarketRate',
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        const value = await context.prisma.spotMarketRate.findMany({
          where: {
            userSessionId: userId,
          },
        })
        return value
      },
    })
    t.int('loadSpotUserRank', {
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        const item = await context.prisma.spotRank.findFirst({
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
    t.nonNull.list.nonNull.field('loadUserSpotPosition', {
      type: 'SpotPosition',
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        if (userId) {
          const item = await context.prisma.spotPosition.findMany({
            where: {
              userSessionId: userId,
            },
          })
          return item
        }
        return []
      },
    })
    t.field('loadUserSpotPositionByCurrency', {
      type: 'SpotPosition',
      args: {
        currencyId: intArg(),
      },
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        const item = await context.prisma.spotPosition.findFirst({
          where: {
            userSessionId: userId,
            currencyId: args.currencyId,
          },
        })
        return item
      },
    })

    t.nonNull.list.nonNull.field('loadSpotUserRateById', {
      type: 'SpotMarketRate',
      args: {
        userSessionId: intArg(),
      },
      resolve: async (_, args, context) => {
        const session = getSession(context)
        const value = await context.prisma.spotMarketRate.findMany({
          where: {
            userSessionId: args.userSessionId,
            sessionId: session.id,
          },
        })
        return value
      },
    })

    t.nonNull.list.nonNull.field('loadSpotMarketRate', {
      type: 'SpotMarketRate',
      args: {
        currencyId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        const session = getSession(context)
        const value = await context.prisma.SpotMarketRate.findMany({
          where: {
            sessionId: session.id,
            currencyId: args.currencyId,
            NOT: {
              userSessionId: userId,
            },
          },
        })
        return value
      },
    })

    t.nonNull.list.nonNull.field('loadSpotMarketRateBySession', {
      type: 'SpotMarketRate',
      args: {
        sessionId: intArg(),
        currencyId: intArg(),
      },
      resolve: async (_, args, context) => {
        const value = await context.prisma.SpotMarketRate.findMany({
          where: {
            sessionId: args.sessionId,
            currencyId: args.currencyId,
          },
        })
        return value
      },
    })

    t.nonNull.list.nonNull.field('loadSpotBestMarket', {
      type: 'SpotBestMarketRate',
      resolve: async (_, args, context) => {
        const session = getSession(context)
        const value = await context.prisma.spotBestMarketRate.findMany({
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

const RateInput = inputObjectType({
  name: 'RateInput',
  definition(t) {
    t.float('buy')
    t.float('sell')
    t.int('currencyId')
  },
})

module.exports = { Mutation, RateInput, Query }
