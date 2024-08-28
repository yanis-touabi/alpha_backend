const { intArg, nonNull, extendType, booleanArg } = require('nexus')
const { getUserId } = require('../auth/jwt')

const Query = extendType({
  type: 'Query',
  definition(t) {
    t.nonNull.list.nonNull.field('loadSpotBlotter', {
      type: 'SpotBlotter',
      resolve: async (_, args, context) => {
        const user = getUserId(context)

        const userTeam = await context.prisma.userTeam.findUnique({
          where: {
            id: user,
          },
        })

        const value = await context.prisma.spotBlotter.findMany({
          where: {
            OR: [
              {
                senderTeamId: userTeam.teamId,
              },
              {
                recipientTeamId: userTeam.teamId,
              },
            ],
          },
          orderBy: {
            id: 'asc',
          },
        })
        return value.map((v) => {
          if (v.senderId == user) {
            return {
              ...v,
              action: !v.action,
              senderId: v.recipientId,
              senderTeamId: v.recipientTeamId,
              senderTeamName: v.recipientTeamName,
              recipientId: v.senderId,
              recipientTeamId: v.senderTeamId,
              recipientTeamName: v.senderTeamName,
              fullnameRecipient: v.fullnameSender,
              fullnameSender: v.fullnameRecipient,
              buy: v.sell,
              sell: v.buy,
              pnlStatic: v.pnlStatic.reverse(),
            }
          }
          return v
        })
      },
    })
    t.nonNull.list.nonNull.field('loadFwdBlotter', {
      type: 'FwdBlotter',
      resolve: async (_, args, context) => {
        const user = getUserId(context)
        const userTeam = await context.prisma.userTeam.findUnique({
          where: {
            id: user,
          },
        })
        const value = await context.prisma.fwdHedged.findMany({
          where: {
            OR: [
              {
                senderTeamId: userTeam.teamId,
              },
              {
                recipientTeamId: userTeam.teamId,
              },
            ],
          },
          orderBy: {
            id: 'asc',
          },
        })
        return value
      },
    })
    t.nonNull.list.nonNull.field('loadFwdBlotterByCurrency', {
      type: 'FwdBlotter',
      args: {
        sessionCurrencyId: nonNull(intArg()),
        tenorId: nonNull(intArg()),
        isHedged: nonNull(booleanArg()),
      },
      resolve: async (_, args, context) => {
        const user = getUserId(context)
        const value = await context.prisma.fwdHedged.findMany({
          where: {
            OR: [
              {
                senderId: user,
              },
              {
                recipientId: user,
              },
            ],
            sessionCurrencyId: args.sessionCurrencyId,
            tenorId: args.tenorId,
            isHedged: args.isHedged,
          },
          orderBy: {
            id: 'asc',
          },
        })
        return value
      },
    })
    t.nonNull.list.nonNull.field('loadMmkBlotter', {
      type: 'MmkBlotter',
      resolve: async (_, args, context) => {
        const user = getUserId(context)
        const userTeam = await context.prisma.userTeam.findUnique({
          where: {
            id: user,
          },
        })
        const value = await context.prisma.mmkBlotter.findMany({
          where: {
            OR: [
              {
                senderTeamId: userTeam.teamId,
              },
              {
                recipientTeamId: userTeam.teamId,
              },
            ],
          },
          orderBy: {
            id: 'asc',
          },
        })

        return value.map((v) => {
          if (v.senderId == user) {
            return {
              ...v,
              action: !v.action,
              senderId: v.recipientId,
              senderTeamId: v.recipientTeamId,
              senderTeamName: v.recipientTeamName,
              recipientId: v.senderId,
              recipientTeamId: v.senderTeamId,
              recipientTeamName: v.senderTeamName,
              fullnameRecipient: v.fullnameSender,
              fullnameSender: v.fullnameRecipient,
              loan: v.deposit,
              deposit: v.loan,
            }
          }
          return v
        })
      },
    })
  },
})

module.exports = { Query }
