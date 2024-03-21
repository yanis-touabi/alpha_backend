const { intArg, nonNull, stringArg, extendType, arg } = require('nexus')
const { getUserId } = require('../../auth/jwt')
const { getUser } = require('../../utils')

const Mutation = extendType({
  type: 'Mutation',
  definition(t) {
    t.nonNull.field('createUserSession', {
      type: 'UserSession',
      args: {
        id: nonNull(intArg()),
        session: nonNull(stringArg()),
        code: nonNull(stringArg()),
      },
      resolve: async (_, args, context) => {
        let a = await context.prisma.session.findFirst({
          where: {
            name: args.session,
            code: args.code,
          },
        })
        let v = await context.prisma.userSession.create({
          data: {
            sessionId: a.id,
            userId: args.id,
          },
          select: {
            id,
          },
        })
        return context.prisma.userInfo.findUnique({
          where: {
            id: v.id,
          },
        })
      },
    })
  },
})

const Query = extendType({
  type: 'Query',
  definition(t) {
    t.nonNull.list.nonNull.field('usersBySession', {
      type: 'UserSession',
      args: {
        id: intArg(),
      },
      resolve: (_, args, context) => {
        return context.prisma.userSession.findMany({
          where: {
            sessionId: args.id,
          },
        })
      },
    })

    t.nonNull.field('sessionCurrencies', {
      type: 'UserSession',
      resolve: async (_, args, context) => {
        const user = getUserId(context)
        const value = await context.prisma.userSession.findUnique({
          where: {
            id: user,
          },
        })
        return value
      },
    })


    t.nonNull.list.nonNull.field('userTransactions', {
      type: 'BlotterType',
      args: {
        marketId: nonNull(intArg()),
        id: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        switch (args.marketId) {
          case 1: {
            const value = await context.prisma.spotBlotter.findMany({
              where: {
                NOT: {
                  market: 'CORPORATE'
                },
                sessionId: args.id,
                OR: [
                  {
                    recipientId: userId
                  },
                  {
                    senderId: userId
                  }
                ]
              },
              orderBy: {
                id: 'desc',
              },
            })
            return value.map((v) => ({
              ...v,
              marketType: 1,
            }))
          }
          case 2: {
            const value = await context.prisma.fwdBlotter.findMany({
              where: {
                NOT: {
                  market: 'CORPORATE'
                },
                sessionId: args.id,
                OR: [
                  {
                    recipientId: userId
                  },
                  {
                    senderId: userId
                  }
                ]
              },
              orderBy: {
                id: 'desc',
              },
            })
            return value.map((v) => ({
              ...v,
              marketType: 2,
            }))
          }
          case 3: {
            const value = await context.prisma.mmkBlotter.findMany({
              where: {
                NOT: {
                  market: 'CORPORATE'
                },
                sessionId: args.id,
                OR: [
                  {
                    recipientId: userId
                  },
                  {
                    senderId: userId
                  }
                ]
              },
              orderBy: {
                id: 'desc',
              },
            })
            return value.map((v) => ({
              ...v,
              marketType: 3,
            }))
          }
        }
        return []
      },
    })
    t.nonNull.list.nonNull.field('userCalls', {
      type: 'BlotterType',
      args: {
        marketId: nonNull(intArg()),
        id: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        switch (args.marketId) {
          case 1: {
            const value = await context.prisma.spotBlotter.findMany({
              where: {
                market: 'CORPORATE',
                sessionId: args.id,
                OR: [
                  {
                    recipientId: userId
                  },
                  {
                    senderId: userId
                  }
                ]
              },
              orderBy: {
                id: 'desc',
              },
            })
            return value.map((v) => ({
              ...v,
              marketType: 1,
            }))
          }
          case 2: {
            const value = await context.prisma.fwdBlotter.findMany({
              where: {
                market: 'CORPORATE',
                sessionId: args.id,
                OR: [
                  {
                    recipientId: userId
                  },
                  {
                    senderId: userId
                  }
                ]
              },
              orderBy: {
                id: 'desc',
              },
            })
            return value.map((v) => ({
              ...v,
              marketType: 2,
            }))
          }
          case 3: {
            const value = await context.prisma.mmkBlotter.findMany({
              where: {
                market: 'CORPORATE',
                sessionId: args.id,
                OR: [
                  {
                    recipientId: userId
                  },
                  {
                    senderId: userId
                  }
                ]
              },
              orderBy: {
                id: 'desc',
              },
            })
            return value.map((v) => ({
              ...v,
              marketType: 3,
            }))
          }
        }
        return []
      },
    })
    //EDIT SESSION
    t.nonNull.list.nonNull.field('loadMySessions', {
      type: 'UserSession',
      resolve: async (_, args, context) => {
        const user = getUser(context)
        const value = await context.prisma.userSession.findMany({
          where: {
            userId: user.id,
          },
        })
        return value
      },
    })
    //END EDIT SESSION
  },
})

module.exports = { Mutation, Query }
