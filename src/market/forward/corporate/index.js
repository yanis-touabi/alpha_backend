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
    t.list.field('loadAllPhoneCalls', {
      type: 'BlotterForward',
      args: {
        sessionId: intArg(),
      },
      resolve: async (_, args, context) => {
        const phoneCalls = await context.prisma.blotterForward.findMany({
          where: {
            finished: true,
            method: 'CORPORATE',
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
    t.list.field('loadUserFwdCorporateDeal', {
      type: 'BlotterForward',
      args: {
        transactionType: nonNull(booleanArg()),
      },
      resolve: async (_, args, context) => {
        // get the userSeesionId of the user
        const userSessionId = getUserSessionId(context)
        if (!userSessionId) {
          return new GraphQLError('invalid Token')
        }
        let loadFwdCorporateDeal

        if (args.transactionType == null) {
          loadFwdCorporateDeal = await context.prisma.BlotterForward.findMany({
            where: {
              OR: [
                {
                  senderId: userSessionId,
                },
                {
                  recipientId: userSessionId,
                },
              ],
              method: 'CORPORATE',
            },
          })
        } else if (args.transactionType) {
          loadFwdCorporateDeal = context.prisma.BlotterForward.findMany({
            where: {
              AND: [
                {
                  recipient: userSessionId,
                },
                {
                  finished: true,
                },
              ],
              method: 'CORPORATE',
            },
          })
        } else {
          loadFwdCorporateDeal = context.prisma.BlotterForward.findMany({
            where: {
              AND: [
                {
                  senderId: userSessionId,
                },
                {
                  finished: true,
                },
              ],
              method: 'CORPORATE',
            },
          })
        }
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
    t.field('createForwardCorporate', {
      type: 'ForwardCorporate', // Assuming you have a ForwardCorporate object type defined
      args: {
        amount: nonNull(intArg()),
        tenorId: nonNull(intArg()),
        currencyId: nonNull(intArg()),
        type: nonNull(booleanArg()),
        sessionId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        // Create a new Transaction
        const transaction = await context.prisma.FwdTransaction.create({
          data: {
            type: args.type,
          },
        })

        // Use Prisma to create a new ForwardCorporate record
        const createdForwardCorporate =
          await context.prisma.forwardCorporate.create({
            data: {
              amount: args.amount,
              finished: args.finished || false,
              tenorId: args.tenorId,
              transactionId: transaction.id,
              sessionId: args.sessionId,
              currencyId: args.currencyId,
            },
          })

        // Publish a message to the "FORWARD_CORPORATE_ADDED" channel
        context.pubsub.publish('FORWARD_CORPORATE_ADDED', {
          forwardCorporateAdded: {
            createdForwardCorporate,
            sessionId: args.sessionId,
          },
        })

        // Set a delay and then update the "finished" field
        const delayInMilliseconds = 180000 // 60 seconds
        setTimeout(async () => {
          // Update the "finished" field to true after the delay
          await context.prisma.forwardCorporate.update({
            where: {
              id: createdForwardCorporate.id,
            },
            data: { finished: true },
          })

          const ForwardCorporateBestDealer =
            await prisma.forwardCorporateBestDealer.findUnique({
              where: {
                id: createdForwardCorporate.id,
                transactionId: createdForwardCorporate.transactionId,
                finished: true,
              },
            })

          if (ForwardCorporateBestDealer) {
            context.pubsub.publish('FORWARD_CORPORATE_FINISHED', {
              forwardCorporateFinished: {
                ForwardCorporateBestDealer,
                sessionId: args.sessionId,
              },
            })
          }
        }, delayInMilliseconds)

        return createdForwardCorporate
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
    t.field('createForwardCorporateDeal', {
      type: 'ForwardCorporateDeal', // Assuming you have a ForwardCorporateDeal object type defined
      args: {
        price: nonNull(floatArg()),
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

        if (!forwardCorporate) {
          // Return a new GraphQLError to create a GraphQL error
          return new GraphQLError(
            'ForwardCorporate with id ' + args.corporateId + ' not found',
          )
        }

        if (forwardCorporate.finished) {
          // Return a new GraphQLError to create a GraphQL error
          return new GraphQLError('This ForwardCorporate is finished')
        }

        // Use Prisma to create a new ForwardCorporateDeal record
        const createdForwardCorporateDeal =
          await context.prisma.forwardCorporateDeal.create({
            data: {
              price: args.price,
              dealerId: dealerId,
              corporateId: args.corporateId,
            },
          })

        const ForwardCorporateCurrentBestDealer =
          await context.prisma.ForwardCorporateCurrentBestDealer.findFirst({
            where: {
              corporateId: args.corporateId,
            },
            orderBy: {
              id: 'desc',
            },
          })

        const userSession = await context.prisma.userSession.findUnique({
          where: {
            id: createdForwardCorporateDeal.dealerId,
          },
        })

        if (
          userSession &&
          createdForwardCorporateDeal.price ===
            ForwardCorporateCurrentBestDealer.price
        ) {
          context.pubsub.publish('FORWARD_CORPORATE_DEAL_ADDED', {
            forwardCorporateDealAdded: {
              createdForwardCorporateDeal,
              sessionId: userSession.sessionId,
            },
          })
        }

        return createdForwardCorporateDeal
      },
    })
  },
})

module.exports = {
  CorporateMutation,
  corporateQuery,
}
