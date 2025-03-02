const { intArg, nonNull, extendType, booleanArg } = require('nexus')
const { getUserId } = require('../auth/jwt')

/**
 * @namespace TransactionQuery
 */

const Query = extendType({
  type: 'Query',
  definition(t) {
    /**
     * Retrieves a list of Spot Blotter transactions for a specific user.
     * @returns {SpotBlotter[]} List of Spot Blotter transactions for the user.
     * @throws {GraphQLError} Throws an error if the user session is invalid.
     * @memberOf TransactionQuery
     * @name loadSpotBlotter
     * @function
     */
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
    /**
     * Retrieves a list of Forward Blotter transactions for a specific user.
     * @returns {FwdBlotter[]} List of Forward Blotter transactions for the user.
     * @throws {GraphQLError} Throws an error if the user session is invalid.
     * @memberOf TransactionQuery
     * @name loadFwdBlotter
     * @function
     */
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
    /**
     * Retrieves a list of Forward Blotter transactions for a specific user filtered by currency, tenor and hedge.
     * @param {int} sessionCurrencyId - The ID of the currency to filter.
     * @param {int} tenorId - The ID of the tenor to filter.
     * @param {boolean} isHedged - The hedge status to filter.
     * @returns {FwdBlotter[]} List of Forward Blotter transactions for the user, filtered by the provided parameters.
     * @throws {GraphQLError} Throws an error if the user session is invalid.
     * @memberOf TransactionQuery
     * @name loadFwdBlotterByCurrency
     * @function
     */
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
    /**
     * Retrieves a list of MMK Blotter transactions for a specific user.
     * @returns {MmkBlotter[]} List of MMK Blotter transactions for the user.
     * @throws {GraphQLError} Throws an error if the user session is invalid.
     * @memberOf TransactionQuery
     * @name loadMmkBlotter
     * @function
     */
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
