const { intArg, booleanArg, extendType, nonNull } = require('nexus')
const { prisma } = require('../../../context.js')
const { getUserTeamId, getSession } = require('../../../utils/index.js')
const { GraphQLError } = require('graphql')
const { updateMmkScore } = require('../../../utils/types.js')

/**
 * @namespace DirectMmkQuery
 */

const DirectMmkQuery = extendType({
  type: 'Query',
  definition(t) {
    /**
     * Retrieves a list of completed Direct Mmk transactions for a specific user.
     * @param {boolean} action - The type of transaction to filter (optional).
     * @returns {BlotterMmk[]} List of completed Direct Mmk transactions.
     * @throws {GraphQLError} Throws an error if the user session is invalid.
     * @memberOf DirectMmkQuery
     * @name loadMmkUserDirect
     * @function
     */
    t.list.field('loadMmkUserDirect', {
      type: 'MmkBlotter',
      args: {
        action: booleanArg(),
      },
      resolve: async (_, args, context) => {
        try {
          // get the userSeesionId of the user
          const userTeamId = getUserTeamId(context)
          if (!userTeamId) {
            return new GraphQLError('invalid Token')
          }

          const loadDirectBlotterMmk = await context.prisma.mmkBlotter.findMany(
            {
              where: {
                OR: [
                  {
                    senderId: userTeamId,
                  },
                  {
                    recipientId: userTeamId,
                  },
                ],
                market: 'DIRECT',
                action: args.action,
              },
            },
          )

          return loadDirectBlotterMmk
        } catch (error) {
          console.error('Error in loadMmkUserDirect:', error)
          return new GraphQLError(
            'Error in loading your direct MMK transactions',
          )
        }
      },
    })
  },
})

/**
 * @namespace DirectMmkMutation
 */

const MmkMutation = extendType({
  type: 'Mutation',
  definition(t) {
    /**
     * Add a direct MMK transaction.
     * @param {boolean} type - The type of the transaction (true for sell, false for buy).
     * @param {int} mmkRateId - The ID of the user rate.
     * @param {int} currencyId - The ID of the currency.
     * @param {int} tenorId - The ID of the tenor.
     * @returns {MmkBlotter} - The created direct MMK transaction.
     * @memberOf DirectMmkMutation
     * @name addMmkDirectTransaction
     * @function
     */
    t.field('addMmkDirectTransaction', {
      type: 'MmkBlotter',
      args: {
        type: nonNull(booleanArg()),
        mmkRateId: nonNull(intArg()),
        currencyId: nonNull(intArg()),
        tenorId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        try {
          // fetch the recipient id
          const recipientId = getUserTeamId(context)
          const session = getSession(context)

          // Fetch the SessionRate associated with the sessionCurrencyId
          const sessionRate = await context.prisma.mmkLastSessionRate.findFirst(
            {
              where: {
                currencyId: args.currencyId,
                tenorId: args.tenorId,
                sessionId: session.id,
              },
            },
          )

          if (!sessionRate) {
            // Return a new GraphQLError to create a GraphQL error
            return new GraphQLError('SessionRate element not found')
          }

          let loan = null
          let deposit = null
          const best = await context.prisma.mmkTeamBestMarketRate.findMany({
            where: {
              currencyId: args.currencyId,
              sessionId: session.id,
              tenorId: args.tenorId,
            },
          })

          if (best.length == 2) {
            if (best[0].type) {
              loan = best[1]
              deposit = best[0]
            } else {
              loan = best[0]
              deposit = best[1]
            }
          } else if (best.length == 1) {
            if (best[0].type) {
              deposit = best[0]
            } else {
              loan = best[0]
            }
          } else {
            return new GraphQLError('You cant do this transaction')
          }

          // Create a new Transaction
          const transaction = await context.prisma.mmkTransaction.create({
            data: {
              type: args.type,
              sessionMmkRateId: sessionRate.id, // Use the sessionRateId obtained from the previous step
              bestMmkRateLoanId: loan?.bestMmkId,
              bestMmkRateDepositId: deposit?.bestMmkId,
            },
          })

          // create the new mmkDirectTransaction
          const mmkDirectTransaction = await context.prisma.directMmk.create({
            data: {
              mmkRateId: args.mmkRateId,
              recipientId: recipientId,
              transactionId: transaction.id,
            },
          })

          const mmkBlotter = await context.prisma.mmkBlotter.findUnique({
            where: {
              id: mmkDirectTransaction.transactionId,
            },
          })

          if (!mmkBlotter) {
            return new GraphQLError('MMK blotter not found')
          }

          context.pubsub.publish('MMK_BLOTTER', {
            data: mmkBlotter,
            senderId: mmkBlotter.senderId,
          })

          context.pubsub.publish('ADMIN_BLOTTER', {
            data: { ...mmkBlotter, marketType: 3 },
          })

          await updateMmkScore({
            prisma: context.prisma,
            usersId: [
              {
                id: mmkBlotter.senderId,
                type: !mmkBlotter.action,
              },
              {
                id: mmkBlotter.recipientId,
                type: mmkBlotter.action,
              },
            ],
            price: mmkBlotter.action ? mmkBlotter.deposit : mmkBlotter.loan,
            amount: mmkBlotter.amount,
            currencyId: mmkBlotter.currencyId,
            tenorId: mmkBlotter.tenorId,
            market: 0.5,
          })

          let mmkPositionByTeam =
            await context.prisma.mmkPositionByTeam.findMany({
              where: {
                currencyId: mmkBlotter.currencyId,
                tenorId: mmkBlotter.tenorId,
                sessionId: mmkBlotter.sessionId,
                OR: [
                  { teamId: mmkBlotter.recipientTeamId },
                  { teamId: mmkBlotter.senderTeamId },
                ],
              },
            })

          await context.pubsub.publish('MMK_POSITION', {
            data: mmkPositionByTeam,
          })

          return mmkBlotter
        } catch (error) {
          // Log the error for debugging
          console.log('Error in addMmkDirectTransaction:', error)

          // Return a generic error message to the client
          return new GraphQLError(
            'An error occurred while processing the MMK direct transaction. Please try again.',
          )
        }
      },
    })
  },
})

module.exports = {
  MmkMutation,
  DirectMmkQuery,
}
