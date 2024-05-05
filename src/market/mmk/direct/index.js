const { intArg, booleanArg, extendType, nonNull } = require('nexus')
const { prisma } = require('../../../context.js')
const { getUserSessionId, getSession } = require('../../../utils/index.js')
const { GraphQLError } = require('graphql')
const { updateMmkScore, checkLimit } = require('../../../utils/types.js')

/**
 * @namespace DirectMmkQuery
 */

const DirectMmkQuery = extendType({
  type: 'Query',
  definition(t) {
    /**
     * Retrieves a list of completed Direct Mmk transactions for a specific user.
     * @param {object} args - The input arguments for the query.
     * @param {boolean} args.action - The type of transaction to filter (optional).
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
        // get the userSeesionId of the user
        const userSessionId = getUserSessionId(context)
        if (!userSessionId) {
          return new GraphQLError('invalid Token')
        }

        const loadDirectBlotterMmk = await context.prisma.MmkBlotter.findMany({
          where: {
            OR: [
              {
                senderId: userSessionId,
              },
              {
                recipientId: userSessionId,
              },
            ],
            market: 'DIRECT',
            action: args.action,
          },
        })

        return loadDirectBlotterMmk
      },
    })
  },
})

/**
 * @namespace MmkMutation
 */

const MmkMutation = extendType({
  type: 'Mutation',
  definition(t) {
    /**
     * Add a direct MMK transaction.
     * @returns {object} args - The created direct MMK transaction.
     * @param {boolean} args.type - The type of the transaction (true for sell, false for buy).
     * @param {int} args.mmkRateId - The ID of the user rate.
     * @param {int} args.currencyId - The ID of the currency.
     * @param {int} args.tenorId - The ID of the tenor.
     * @returns {MmkBlotter} - The created direct MMK transaction.
     * @memberOf MmkMutation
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
        // fetch the recipient id
        const recipientId = getUserSessionId(context)
        const session = getSession(context)

        // get the session Infos
        const session_infos = await prisma.session.findUnique({
          where: {
            id: session.id,
          },
        })

        if (session_infos.positionLimit != 0) {
          // get the userSeesionId of the user
          const mmkRate = await context.prisma.mmkRate.findUnique({
            where: {
              id: args.mmkRateId,
            },
          })
          const result = await checkMmkLimit({
            prisma: context.prisma,
            positionLimit: session_infos.positionLimit,
            userSessionId: mmkRate.userSessionId,
            currencyId: args.currencyId,
            type: args.type,
            tenorId: args.tenorId,
            amount: session_infos.direct,
          })
          if (!result) {
            return new GraphQLError(
              'you cant do this transaction cause the other trader reached his limit',
            )
          }
        }

        // Fetch the SessionRate associated with the sessionCurrencyId
        const sessionRate = await context.prisma.mmkLastSessionRate.findFirst({
          where: {
            currencyId: args.currencyId,
            tenorId: args.tenorId,
            sessionId: session.id,
          },
        })

        if (!sessionRate) {
          // Return a new GraphQLError to create a GraphQL error
          return new GraphQLError('SessionRate element not found')
        }

        let loan = null
        let deposit = null
        const best = await context.prisma.mmkBestMarketRate.findMany({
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

        const MmkBlotter = await context.prisma.mmkBlotter.findUnique({
          where: {
            id: mmkDirectTransaction.transactionId,
          },
        })

        context.pubsub.publish('MMK_BLOTTER', {
          data: MmkBlotter,
          senderId: MmkBlotter.senderId,
        })

        context.pubsub.publish('ADMIN_BLOTTER', {
          data: MmkBlotter,
          marketId: 3,
        })

        await updateMmkScore({
          prisma: context.prisma,
          usersId: [
            {
              id: MmkBlotter.senderId,
              type: !MmkBlotter.action,
            },
            {
              id: MmkBlotter.recipientId,
              type: MmkBlotter.action,
            },
          ],
          price: MmkBlotter.action ? MmkBlotter.deposit : MmkBlotter.loan,
          amount: MmkBlotter.amount,
          currencyId: MmkBlotter.currencyId,
          tenorId: MmkBlotter.tenorId,
          market: 0.5,
        })
        return MmkBlotter
      },
    })
  },
})

module.exports = {
  MmkMutation,
  DirectMmkQuery,
}
