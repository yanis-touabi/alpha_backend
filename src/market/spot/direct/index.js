const { intArg, booleanArg, extendType, nonNull } = require('nexus')
const { getUserTeamId, getSession } = require('../../../utils/index.js')
const { GraphQLError } = require('graphql')
const { prisma } = require('../../../context.js')
const { updateSpotScore } = require('../../../utils/types.js')
const { checkSpotLimit } = require('../../../utils/types.js')

/**
 * @namespace DirectSpotQuery
 */

const DirectSpotQuery = extendType({
  type: 'Query',
  definition(t) {
    /**
     * Retrieves a list of completed Direct Spot transactions for a specific user.
     * @param {boolean} action - The type of transaction to filter (optional).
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
        try {
          // get the userTeamId of the user
          const userTeamId = getUserTeamId(context)
          if (!userTeamId) {
            return new GraphQLError('invalid Token')
          }

          const loadDirectBlotterSpot =
            await context.prisma.spotBlotter.findMany({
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
            })

          return loadDirectBlotterSpot
        } catch (error) {
          console.error('Error in loadSpotUserDirect:', error)
          return new GraphQLError(
            'Error in loading your spot direct transactions',
          )
        }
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
     * @param {boolean} type - The type of the transaction (true for sell, false for buy).
     * @param {int} spotRateId - The ID of the spot rate.
     * @param {int} currencyId - The ID of the currency for the transaction.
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

        if (!recipientId || !session) {
          return new GraphQLError('invalid Token')
        }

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

        const best = await context.prisma.spotTeamBestMarketRate.findMany({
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

        // get the spotRate data from the spotRateId
        const spotRate = await context.prisma.spotRate.findUnique({
          where: {
            id: args.spotRateId,
          },
        })

        if (!spotRate) {
          return new GraphQLError('SpotRate element not found')
        }

        //TODO if you want to play without limit uncomment this
        // // check spotLimit for the recipientId
        // checkRecipientLimit = await checkSpotLimit({
        //   prisma: context.prisma,
        //   positionLimit: session.positionLimit,
        //   userTeamId: recipientId,
        //   sessionCurrencyId: args.type
        //     ? spotRate.sessionCurrencyId
        //     : args.sessionCurrencyId,
        //   type: args.type,
        //   amount: session.direct,
        // })

        // if (!checkRecipientLimit) {
        //   return new GraphQLError('You cant do this transaction')
        // }

        // // check spotLimit for the senderId
        // checkSenderLimit = await checkSpotLimit({
        //   prisma: context.prisma,
        //   positionLimit: session.positionLimit,
        //   userTeamId: spotRate.userTeamId,
        //   sessionCurrencyId: args.type
        //     ? args.sessionCurrencyId
        //     : spotRate.sessionCurrencyId,
        //   type: args.type,
        //   amount: session.direct,
        // })

        // if (!checkSenderLimit) {
        //   return new GraphQLError('the sender cant do this transaction')
        // }

        //TODO end limit check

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
            transactionId: transaction?.id,
            pnlStatic: [],
          },
        })

        let spotBlotter = await context.prisma.spotBlotter.findUnique({
          where: {
            id: spotDirectTransaction?.transactionId,
          },
        })

        if (!spotBlotter) {
          return new GraphQLError('something went wrong with the transaction')
        }

        const pnl = await updateSpotScore({
          prisma: context.prisma,
          usersId: [
            {
              id: spotBlotter.senderId,
              type: !spotBlotter.action,
            },
            {
              id: spotBlotter.recipientId,
              type: spotBlotter.action,
            },
          ],
          recipientId: spotBlotter.recipientId,
          senderId: spotBlotter.senderId,
          price: spotBlotter.action ? spotBlotter.sell : spotBlotter.buy,
          amount: spotBlotter.amount,
          sessionCurrencyId: spotBlotter.sessionCurrencyId,
          defaultCurrencyId: session.defaultCurrencyId,
          market: 0.5,
        })

        await context.prisma.directSpot.update({
          where: {
            id: spotDirectTransaction?.id,
          },
          data: {
            pnlStatic: pnl,
          },
        })

        spotBlotter = await context.prisma.spotBlotter.findUnique({
          where: {
            id: spotDirectTransaction?.transactionId,
          },
        })

        context.pubsub.publish('SPOT_BLOTTER', {
          data: spotBlotter,
          senderId: spotBlotter.senderId,
        })

        context.pubsub.publish('ADMIN_BLOTTER', {
          data: { ...spotBlotter, marketType: 1 },
        })

        return spotBlotter
      },
    })
  },
})

module.exports = {
  SpotMutation,
  DirectSpotQuery,
}
