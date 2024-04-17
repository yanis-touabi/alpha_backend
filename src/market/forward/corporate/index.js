const {
  extendType,
  mutationType,
  intArg,
  booleanArg,
  floatArg,
  nonNull,
} = require('nexus')
const { prisma } = require('../../../context.js')
const { GraphQLError } = require('graphql')
const { getUserSessionId, getSession } = require('../../../utils/index.js')
const { updateFwdScore } = require('../../../utils/types.js')

/**
 * @namespace CorporateForward
 */

const corporateQuery = extendType({
  type: 'Query',
  definition(t) {
    /**
     * Retrieves a list of all completed phone call transactions in the corporate context.
     * @returns {ForwardCorporate[]} List of completed phone call transactions.
     * @memberOf CorporateForward
     * @name BlotterForward
     * @function
     */
    t.list.field('loadFwdSessionCorporate', {
      type: 'FwdBlotter',
      args: {
        sessionId: intArg(),
      },
      resolve: async (_, args, context) => {
        const phoneCalls = await context.prisma.fwdBlotter.findMany({
          where: {
            market: 'CORPORATE',
            sessionId: args.sessionId,
          },
        })
        return phoneCalls
      },
    })

    /**
     * Retrieves a list of completed Corporate Fwd transactions.
     * @param {boolean} [transactionType] - Filter by transaction type.
     * @returns {BlotterFwd[]} List of completed Corporate Fwd transactions.
     * @throws {GraphQLError} Throws an error if the user session is invalid.
     * @memberOf CorporateFwd
     * @name loadUserFwdCorporateDeal
     * @function
     */
    t.nonNull.list.nonNull.field('loadFwdCalls', {
      type: 'FwdBestDealers',
      resolve: async (_, args, context) => {
        const session = getSession(context)
        const phoneCalls = await context.prisma.fwdBestDealers.findMany({
          where: {
            sessionId: session.id,
            finished: false,
          },
        })
        return phoneCalls
      },
    })

    /**
     * Retrieves a list of completed Corporate Forward transactions.
     * @param {boolean} [transactionType] - Filter by transaction type.
     * @returns {BlotterForward[]} List of completed Corporate Forward transactions.
     * @throws {GraphQLError} Throws an error if the user session is invalid.
     * @memberOf CorporateForward
     * @name loadUserFwdCorporateDeal
     * @function
     */
    t.list.field('loadFwdUserCorporate', {
      type: 'FwdBlotter',
      args: {
        action: booleanArg(),
      },
      resolve: async (_, args, context) => {
        // get the userSeesionId of the user
        const userSessionId = getUserSessionId(context)
        if (!userSessionId) {
          return new GraphQLError('invalid Token')
        }

        const loadFwdCorporateDeal = await context.prisma.fwdBlotter.findMany({
          where: {
            recipientId: userSessionId,
            market: 'CORPORATE',
          },
        })

        return loadFwdCorporateDeal
      },
    })
  },
})

const CorporateMutation = extendType({
  type: 'Mutation',
  definition(t) {
    /**
     * Creates a new corporate forward transaction.
     *
     * @param {int} args.amount - The amount of the forward transaction.
     * @param {int} args.tenorId - The ID of the tenor.
     * @param {int} args.currencyId - The ID of the currency.
     * @param {boolean} args.type - The type of the transaction (true = SELL, false = BUY).
     * @returns {ForwardCorporate} The newly created corporate forward transaction.
     * @memberOf CorporateForward
     * @name addCorporateForward
     * @function
     */
    t.field('createFwdCorporate', {
      type: 'FwdBestDealers',
      args: {
        amount: nonNull(intArg()),
        tenorId: nonNull(intArg()),
        currencyId: nonNull(intArg()),
        type: nonNull(booleanArg()),
        sessionId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        let ask = null
        let bid = null
        const best = await context.prisma.fwdBestMarketRate.findMany({
          where: {
            currencyId: args.currencyId,
            sessionId: args.sessionId,
            tenorId: args.tenorId,
          },
        })

        if (best.length == 2) {
          if (best[0].type) {
            ask = best[1]
            bid = best[0]
          } else {
            ask = best[0]
            bid = best[1]
          }
        } else if (best.length == 1) {
          if (best[0].type) {
            bid = best[0]
          } else {
            ask = best[0]
          }
        } else {
          console.log('rani hna')
          return new GraphQLError('You cant do this transaction')
        }

        // Create a new Transaction
        const transaction = await context.prisma.fwdTransaction.create({
          data: {
            type: args.type,
            bestFwdRateAskId: ask?.id,
            bestFwdRateBidId: bid?.id,
          },
        })

        // Use Prisma to create a new ForwardCorporate record
        const createdForwardCorporate =
          await context.prisma.forwardCorporate.create({
            data: {
              amount: args.amount,
              tenorId: args.tenorId,
              transactionId: transaction.id,
              sessionId: args.sessionId,
              currencyId: args.currencyId,
            },
          })
        const createdForward = await context.prisma.fwdBestDealers.findUnique({
          where: {
            id: createdForwardCorporate.id,
          },
        })
        context.pubsub.publish('FWD_CORPORATE', {
          data: createdForward,
          id: 0,
        })

        const delayInMilliseconds = 20000 // 60 seconds

        setTimeout(async () => {
          // Update the "finished" field to true after the delay
          await context.prisma.forwardCorporate.update({
            where: {
              id: createdForwardCorporate.id,
            },
            data: { finished: true },
          })

          const blotter = await prisma.fwdBlotter.findUnique({
            where: {
              id: createdForwardCorporate.transactionId,
            },
          })

          context.pubsub.publish('FWD_CORPORATE', {
            data: {
              ...createdForward,
              finished: true,
            },
            id: 0,
          })

          if (blotter) {
            await updateFwdScore({
              prisma: context.prisma,
              usersId: [
                {
                  id: blotter.recipientId,
                  type: blotter.action,
                },
              ],
              price: blotter.action ? blotter.bid : blotter.ask,
              amount: blotter.amount,
              currencyId: blotter.currencyId,
              tenorId: blotter.tenorId,
              market: 1,
            })
            context.pubsub.publish('FWD_BLOTTER', {
              data: blotter,
              senderId: blotter.recipientId,
            })
            context.pubsub.publish('FWD_BLOTTER', {
              data: blotter,
              marketId: 2,
            })
            context.pubsub.publish('ADMIN_BLOTTER', {
              data: blotter,
              marketId: 2,
            })
          }
        }, delayInMilliseconds)

        return createdForward
      },
    })

    /**
     * Creates a new deal for a corporate forward transaction.
     *
     * @param {float} args.price - The price of the deal.
     * @param {int} args.corporateId - The ID of the corporate forward transaction.
     *
     * @returns {ForwardCorporateDeal} The newly created corporate forward deal.
     * @memberOf CorporateForward
     * @name addCorporateDealForward
     * @function
     */
    t.field('addFwdCorporateDeal', {
      type: 'FwdBestDealers', // Assuming you have a ForwardCorporateDeal object type defined
      args: {
        spot: nonNull(floatArg()),
        deposit: nonNull(floatArg()),
        loan: nonNull(floatArg()),
        corporateId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        // fetch the dealerId
        const dealerId = getUserSessionId(context)

        // Use Prisma to query the ForwardCorporate record with the provided corporateId
        const forwardCorporate =
          await context.prisma.forwardCorporate.findUnique({
            where: {
              id: args.corporateId,
            },
          })
        if (forwardCorporate.finished) {
          // Return a new GraphQLError to create a GraphQL error
          return new GraphQLError('This Corporate is finished')
        }

        // Use Prisma to create a new ForwardCorporateDeal record
        await context.prisma.forwardCorporateDeal.create({
          data: {
            spot: args.spot,
            deposit: args.deposit,
            loan: args.loan,
            dealerId: dealerId,
            corporateId: args.corporateId,
          },
        })

        const createdForward = await context.prisma.fwdBestDealers.findFirst({
          where: {
            id: args.corporateId,
          },
        })
        const data = await context.prisma.fwdBlotter.findFirst({
          where: {
            id: createdForward.transactionId,
          },
        })
        context.pubsub.publish('ADMIN_CALLS', {
          data: { ...data, marketType: 2 },
        })

        if (createdForward.dealerId == dealerId) {
          context.pubsub.publish('FWD_CORPORATE', {
            data: createdForward,
            id: dealerId,
          })
        }

        return createdForward
      },
    })
  },
})

module.exports = {
  CorporateMutation,
  corporateQuery,
}
