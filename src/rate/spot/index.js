const {
  nonNull,
  extendType,
  inputObjectType,
  arg,
  intArg,
  floatArg,
} = require('nexus')
const { getUserId, getUserInformation } = require('../../auth/jwt')

const Mutation = extendType({
  type: 'Mutation',
  definition(t) {
    t.nonNull.field('addUserSpotRate', {
      type: "SpotRate",
      args: {
        data: nonNull(
          arg({
            type: 'RateInput',
          }),
        ),
      },
      resolve: async (_, args, context) => {
        const user = getUserId(context)
        const value = await context.prisma.spotRate.create({
          data: {
            ...args.data,
            userSessionId: user,
          },
        })

        context.prisma.realForwardRate
          .findMany({
            where: {
              rateId: value.id,
            },
            select: {
              mmkUserRateCvId: true,
              mmkUserRateValueId: true,
              rateId: true,
            },
          })
          .then((e) =>
            context.prisma.fwdRate.createMany({
              data: e,
            }),
          )
        context.pubsub.publish('updatemarket')
        context.pubsub.publish('bestmarket')
        context.pubsub.publish('admintraders')
        context.pubsub.publish('bestmarketsession')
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
        return context.prisma.sessionRate.create({
          data: {
            rate: args.rate,
            currencyId: args.cid,
            sessionId: args.sid,
          },
        })
      },
    })
  },
})

const Query = extendType({
  type: 'Query',
  definition(t) {
    t.nonNull.field('LoadSpotUserRate', {
      type: 'UserSession',
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        return context.prisma.userSession.findFirst({
          where: {
            id: userId,
          },
        })
      },
    })
    t.int('userRank', {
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
    t.float('userDynamic', {
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        const item = await context.prisma.spotDynamicRate.findFirst({
          where: {
            usId: userId,
          },
        })
        return item?.dynamicPnl ?? 0
      },
    })

    t.nonNull.list.nonNull.field('Traders', {
      type: 'UserSession',
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        const value = await context.prisma.userSession.findMany({
          where: {
            isLoggedIn: true,
            NOT: {
              id: userId,
            },
          },
          select: {
            id: true,
          },
        })
        const filter = value.map((v, i) => {
          return v.id
        })
        const session = await context.prisma.userSession.findFirst({
          where: {
            id: userId,
          },
        })
        const item = await context.prisma.userSession.findMany({
          where: {
            sessionId: session.sessionId,
            id: {
              in: filter,
            },
          },
        })
        return item
      },
    })

    t.nonNull.list.nonNull.field('sessionTraders', {
      type: 'UserSession',
      args: {
        id: intArg(),
      },
      resolve: async (_, args, context) => {
        // const userId = getUserId(context)
        // const value = await context.prisma.userSession.findMany({
        //     where: {
        //         isLoggedIn: true,
        //         NOT: {
        //             id: userId
        //         }
        //     },
        //     select: {
        //         id: true
        //     }
        // });
        // const filter = value.map((v, i) => {
        //     return v.id
        // })
        // const session = await context.prisma.userSession.findFirst({
        //     where: {
        //         id: userId
        //     }
        // })
        const item = await context.prisma.userSession.findMany({
          where: {
            sessionId: args.id,
            // id: {
            //     in: filter
            // }
          },
        })
        return item
      },
    })

    t.nonNull.list.nonNull.field('bestmarket', {
      type: "SpotBestMarketRate",
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        const session = await context.prisma.userSession.findFirst({
          where: {
            id: userId ?? 0,
          },
        })
        const value = await context.prisma.spotBestMarketRate.findMany({
          distinct: ['currencyId', 'sessionId', 'type'],
          where: {
            // userId: {
            //     in: dataUsers
            // },
            sessionId: session.sessionId,
          },
          orderBy: {
            id: 'desc',
          },
        })
        // console.log(value, userId)

        return value
      },
    })
    // t.nonNull.list.nonNull.field('BestmarketBySession', {
    //   type: "SpotBestMarketRate",
    //   args: {
    //     id: intArg(),
    //   },
    //   resolve: async (_, args, context) => {
    //     return context.prisma.spotBestMarketRate.findMany({
    //       where: {
    //         sessionId: args.id,
    //       },
    //       orderBy: {
    //         id: 'desc',
    //       },
    //     })
    //   },
    // })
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
