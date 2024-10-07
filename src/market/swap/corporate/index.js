const { extendType, intArg, booleanArg, floatArg, nonNull } = require('nexus')
const { prisma } = require('../../../context.js')
const { GraphQLError } = require('graphql')
const { getuserTeamId, getSession } = require('../../../utils/index.js')

/**
 * @namespace SwapCorporate
 */

const CorporateSwapQuery = extendType({
  type: 'Query',
  definition(t) {
    /**
     * Retrieves a list of completed Corporate swap transactions for a specific user.
     * @param {object} args - The input arguments for the query.
     * @param {boolean} args.transactionType - The type of transaction to filter (optional).
     * @returns {BlotterSwap[]} List of completed Corporate swap transactions.
     * @throws {GraphQLError} Throws an error if the user session is invalid.
     * @memberOf SwapCorporate
     * @name loadUserCorporateSwap
     * @function
     */
    t.list.field('loadUserCorporateSwap', {
      type: 'BlotterSwap',
      args: {
        transactionType: nonNull(booleanArg()),
      },
      resolve: async (_, args, context) => {
        // get the userSeesionId of the user
        const userTeamId = getuserTeamId(context)
        if (!userTeamId) {
          return new GraphQLError('invalid Token')
        }
        let loadCorporateBlotterSwap

        if (args.transactionType == null) {
          loadCorporateBlotterSwap = await context.prisma.BlotterSwap.findMany({
            where: {
              method: 'CORPORATE',
            },
          })
        } else if (args.transactionType) {
          loadCorporateBlotterSwap = context.prisma.BlotterSwap.findMany({
            where: {
              method: 'CORPORATE',
            },
          })
        } else {
          loadCorporateBlotterSwap = context.prisma.BlotterSwap.findMany({
            where: {
              method: 'CORPORATE',
            },
          })
        }

        return loadCorporateBlotterSwap
      },
    })
  },
})

const swapCorporateMutation = extendType({
  type: 'Mutation',
  definition(t) {
    /**
     * Create a new Corporate Swap.
     * @param {floqt} args.amount - The amount for the swap.
     * @param {int} args.tenorId - The ID of the tenor.
     * @param {int} args.currencyId - The ID of the session currency.
     * @param {boolean} args.type - The type of the transaction (true for sell, false for buy).
     * @returns {object} - The created Corporate Swap.
     * @memberOf SwapCorporate
     * @name addCorporateSwap
     * @function
     */
    t.field('createSwapCorporate', {
      type: 'CorporateSwap',
      args: {
        amount: nonNull(floatArg()),
        tenorId: nonNull(intArg()),
        currencyId: nonNull(intArg()),
        type: nonNull(booleanArg()),
      },
      resolve: async (_, args, context) => {
        session = getSession(context)

        const sessionRate = await prisma.sessionRate.findFirst({
          where: {
            currencyId: args.currencyId,
          },
        })

        if (!sessionRate) {
          // Return a new GraphQLError to create a GraphQL error
          return new GraphQLError('SessionRate record not found')
        }

        // Create a new Transaction
        const transaction = await prisma.Transaction.create({
          data: {
            type: args.type,
            sessionRateId: sessionRate.id, // Use the sessionRateId obtained from the previous step
          },
        })

        // get the last mmkRateId
        const mmkRate = await context.prisma.lastMmkTransaction.findFirst({
          where: {
            session: session.id,
            tenorId: args.tenorId,
            currencyId: session.currencyId,
          },
        })

        // get the best marketRate from the best market view
        const spotBestMarketRateId = await prisma.spotBestMarketRate.findFirst({
          where: {
            sessionId: session.id,
            currencyId: session.currencyId,
            type: args.type ? 1 : 0,
          },
        })

        // Use Prisma to create a new ForwardCorporate record
        const createdSwapCorporate = await context.prisma.CorporateSwap.create({
          data: {
            amount: args.amount,
            spotBestMarketRateId: spotBestMarketRateId.id,
            mmkRateId: mmkRate.id,
            transactionId: transaction.id,
            isFinished: false,
          },
        })

        // Publish a message to the "SWAP_CORPORATE_ADDED" channel
        context.pubsub.publish('SWAP_CORPORATE_ADDED', {
          swapCorporateAdded: {
            createdSwapCorporate,
            sessionId: session.sessionId,
          },
        })

        // Set a delay and then update the "finished" field
        const delayInMilliseconds = 60000 // 60 seconds
        setTimeout(async () => {
          // Update the "finished" field to true after the delay
          await context.prisma.CorporateSwap.update({
            where: {
              id: createdSwapCorporate.id,
            },
            data: { isFinished: true },
          })

          const SwapCorporateBestDealer =
            await context.prisma.swapCorporateBestDealer.findUnique({
              where: {
                id: createdSwapCorporate.id,
                transactionId: createdSwapCorporate.transactionId,
                isFinished: true,
              },
            })

          if (SwapCorporateBestDealer) {
            context.pubsub.publish('SWAP_CORPORATE_FINISHED', {
              swapCorporateFinished: {
                SwapCorporateBestDealer,
                sessionId: session.sessionId,
              },
            })
          }
        }, delayInMilliseconds)

        return createdSwapCorporate
      },
    })
    /**
     * Create a new Corporate Swap Deal.
     *
     * @param {float} args.amount_dealer - The amount for the dealer's side of the deal.
     * @param {int} args.corporateId - The ID of the Corporate Swap associated with the deal.
     * @returns {object} - The created Corporate Swap Deal.
     * @memberOf SwapCorporate
     * @name addCorporateSwapDeal
     * @function
     */
    t.field('createSwapCorporateDeal', {
      type: 'SwapCorporateDeal', // Assuming you have a ForwardCorporateDeal object type defined
      args: {
        amount_dealer: nonNull(floatArg()),
        corporateId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        // fetch the dealerId
        const dealerId = parseInt(getuserTeamId(context), 10)

        // Use Prisma to query the SwapCorporate record with the provided corporateId
        const swapCorporate = await context.prisma.CorporateSwap.findUnique({
          where: {
            id: args.corporateId,
          },
        })

        if (!swapCorporate) {
          // Return a new GraphQLError to create a GraphQL error
          return new GraphQLError(
            'SwapCorporate with id ' + args.corporateId + ' not found',
          )
        }

        if (swapCorporate.isFinished) {
          // Return a new GraphQLError to create a GraphQL error
          return new GraphQLError('This SwapCorporate is finished')
        }

        // Use Prisma to create a new ForwardCorporateDeal record
        const createdSwapCorporateDeal =
          await context.prisma.DealerCorporateSwap.create({
            data: {
              amount_dealer: args.amount_dealer,
              dealerId: dealerId,
              corporateId: args.corporateId,
            },
          })

        const SwapCorporateCurrentBestDealer =
          await context.prisma.SwapCorporateCurrentBestDealer.findFirst({
            where: {
              corporateId: args.corporateId,
            },
            orderBy: {
              id: 'desc',
            },
          })

        const userSession = await context.prisma.userSession.findUnique({
          where: {
            id: SwapCorporateCurrentBestDealer.dealerId,
          },
        })

        if (
          userSession &&
          createdSwapCorporateDeal.amount_dealer ===
            SwapCorporateCurrentBestDealer.amount_dealer
        ) {
          context.pubsub.publish('SWAP_CORPORATE_DEAL_ADDED', {
            swapCorporateDealAdded: {
              createdSwapCorporateDeal,
              sessionId: userSession.sessionId,
            },
          })
        }

        return createdSwapCorporateDeal
      },
    })
  },
})

module.exports = {
  swapCorporateMutation,
  CorporateSwapQuery,
}
