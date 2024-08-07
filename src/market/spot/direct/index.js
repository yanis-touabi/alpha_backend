const { intArg, booleanArg, extendType, nonNull } = require('nexus')
const { getUserTeamId, getSession } = require('../../../utils/index.js')
const { GraphQLError } = require('graphql')
const { prisma } = require('../../../context.js')
const { updateSpotScore } = require('../../../utils/types.js')
/**
 * @namespace DirectSpotQuery
 */

const DirectSpotQuery = extendType({
  type: 'Query',
  definition(t) {
    /**
     * Retrieves a list of completed Direct Spot transactions for a specific user.
     * @param {object} args - The input arguments for the query.
     * @param {boolean} args.action - The type of transaction to filter (optional).
     * @returns {SpotBlotter[]} List of completed Direct Spot transactions.
     * @throws {GraphQLError} Throws an error if the user session token is invalid.
     * @memberOf DirectSpotQuery
     * @name loadSpotUserDirect
     * @function
     */
    t.list.field('loadSpotUserDirect', {
      type: 'SpotBlotter',
      args: {
        action: booleanArg(),
      },
      resolve: async (_, args, context) => {
        // get the userTeamId of the user
        const userTeamId = getUserTeamId(context)
        if (!userTeamId) {
          return new GraphQLError('invalid Token')
        }

        const loadDirectBlotterSpot = await context.prisma.SpotBlotter.findMany(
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

        return loadDirectBlotterSpot
      },
    })
  },
})

/**
 * @namespace SpotMutation
 */

const SpotMutation = extendType({
  type: 'Mutation',
  definition(t) {
    /**
     * Adds a direct SPOT transaction.
     * @param {boolean} args.type - The type of the transaction (true for sell, false for buy).
     * @param {int} args.spotRateId - The ID of the spot rate.
     * @param {int} args.currencyId - The ID of the currency for the transaction.
     * @returns {SpotBlotter} The created direct SPOT transaction.
     * @throws {GraphQLError} Throws an error if the SessionRate element is not found.
     * @memberOf SpotMutation
     * @name addSpotDirectTransaction
     * @function
     */
    t.field('addSpotDirectTransaction', {
      type: 'SpotBlotter',
      args: {
        type: nonNull(booleanArg()),
        spotRateId: nonNull(intArg()),
        sessionCurrencyId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        // fetch the recipient id
        const recipientId = getUserTeamId(context)
        const session = getSession(context)

        console.log('rani hna')

        // Fetch the SessionRate associated with the sessionCurrencyId
        const sessionRate = await context.prisma.spotLastSessionRate.findFirst({
          where: {
            sessionId: session.id,
            sessionCurrencyId: args.sessionCurrencyId,
          },
        })

        if (!sessionRate) {
          // Return a new GraphQLError to create a GraphQL error
          return new GraphQLError('SessionRate element not found')
        }

        let sell = null
        let buy = null

        const best = await context.prisma.spotBestMarketRate.findMany({
          where: {
            sessionCurrencyId: args.sessionCurrencyId,
            sessionId: session.id,
          },
        })

        if (best.length == 2) {
          if (best[0].type) {
            buy = best[1]
            sell = best[0]
          } else {
            buy = best[0]
            sell = best[1]
          }
        } else if (best.length == 1) {
          if (best[0].type) {
            sell = best[0]
          } else {
            buy = best[0]
          }
        } else {
          return new GraphQLError('You cant do this transaction')
        }

        // Create a new Transaction
        const transaction = await context.prisma.spotTransaction.create({
          data: {
            type: args.type,
            sessionRateId: sessionRate.id, // Use the sessionRateId obtained from the previous step
            bestSpotRateAskId: buy?.bestSpotId,
            bestSpotRateBidId: sell?.bestSpotId,
          },
        })

        // create the new spotDirectTransaction
        const spotDirectTransaction = await context.prisma.directSpot.create({
          data: {
            rateId: args.spotRateId,
            recipientId: recipientId,
            transactionId: transaction.id,
          },
        })

        const SpotBlotter = await context.prisma.spotBlotter.findUnique({
          where: {
            id: spotDirectTransaction.transactionId,
          },
        })

        context.pubsub.publish('SPOT_BLOTTER', {
          data: SpotBlotter,
          senderId: SpotBlotter.senderId,
        })

        context.pubsub.publish('ADMIN_BLOTTER', {
          data: SpotBlotter,
          marketId: 1,
        })

        await updateSpotScore({
          prisma: context.prisma,
          usersId: [
            {
              id: SpotBlotter.senderId,
              type: !SpotBlotter.action,
            },
            {
              id: SpotBlotter.recipientId,
              type: SpotBlotter.action,
            },
          ],
          price: SpotBlotter.action ? SpotBlotter.sell : SpotBlotter.buy,
          amount: SpotBlotter.amount,
          sessionCurrencyId: SpotBlotter.sessionCurrencyId,
          defaultCurrencyId: session.defaultCurrencyId,
          market: 0.5,
        })

        console.log('spotBlotter', SpotBlotter)
        return SpotBlotter
      },
    })
  },
})

module.exports = {
  SpotMutation,
  DirectSpotQuery,
}
