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
const { getUserTeamId, getSession } = require('../../../utils/index.js')
const { updateFwdScore } = require('../../../utils/types.js')

/**
 * @namespace CorporateForwardQuery
 */

const corporateQuery = extendType({
  type: 'Query',
  definition(t) {
    /**
     * Retrieves a list of all completed forward transactions in the corporate context.
     * @param {int} sessionId - The ID of the session to filter transactions.
     * @returns {FwdBlotter[]} List of completed forward transactions.
     * @memberOf CorporateForwardQuery
     * @name loadFwdSessionCorporate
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
     * Retrieves a list of active forward dealer calls for the current session.
     * @returns {FwdBestDealers[]} List of active forward dealer calls.
     * @memberOf CorporateForwardQuery
     * @name loadFwdCalls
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
     * @memberOf CorporateForwardQuery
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
        const userTeamId = getUserTeamId(context)
        if (!userTeamId) {
          return new GraphQLError('invalid Token')
        }

        const loadFwdCorporateDeal = await context.prisma.fwdBlotter.findMany({
          where: {
            recipientId: userTeamId,
            market: 'CORPORATE',
          },
        })

        return loadFwdCorporateDeal
      },
    })
  },
})

/**
 * @namespace CorporateForwardMutation
 */

const CorporateMutation = extendType({
  type: 'Mutation',
  definition(t) {
    /**
     * Creates a new corporate forward transaction.
     *
     * @param {int} amount - The amount of the forward transaction.
     * @param {int} tenorId - The ID of the tenor.
     * @param {int} sessionCurrencyId - The ID of the currency.
     * @param {int} sessionId - The ID of the session.
     * @param {boolean} type - The type of the transaction (true = SELL, false = BUY).
     * @returns {ForwardCorporate} The newly created corporate forward transaction.
     * @memberOf CorporateForwardMutation
     * @name createFwdCorporate
     * @function
     */
    t.field('createFwdCorporate', {
      type: 'FwdBestDealers',
      args: {
        amount: nonNull(intArg()),
        tenorId: nonNull(intArg()),
        sessionCurrencyId: nonNull(intArg()),
        type: nonNull(booleanArg()),
        sessionId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        // get the session from the sessionId
        const session = await context.prisma.session.findUnique({
          where: {
            id: args.sessionId,
          },
        })

        let ask = null
        let bid = null
        const best = await context.prisma.fwdTeamBestMarketRate.findMany({
          where: {
            sessionCurrencyId: args.sessionCurrencyId,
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
              sessionCurrencyId: args.sessionCurrencyId,
              pnlStatic: [],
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

        const delayInMilliseconds = 60000 // 60 seconds

        setTimeout(async () => {
          // Update the "finished" field to true after the delay
          await context.prisma.forwardCorporate.update({
            where: {
              id: createdForwardCorporate.id,
            },
            data: { finished: true },
          })

          let blotter = await prisma.fwdBlotter.findUnique({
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
            let pnl = await updateFwdScore({
              prisma: context.prisma,
              usersId: [
                {
                  id: blotter.recipientId,
                  type: blotter.action,
                },
              ],
              recipientId: blotter.recipientId,
              senderId: blotter.senderId,
              price: blotter.action ? blotter.bid : blotter.ask,
              amount: blotter.amount,
              sessionCurrencyId: blotter.sessionCurrencyId,
              defaultCurrencyId: session.defaultCurrencyId,
              tenorId: blotter.tenorId,
              market: 1,
            })

            await context.prisma.forwardCorporate.update({
              where: {
                id: createdForwardCorporate.id,
              },
              data: {
                pnlStatic: pnl,
              },
            })

            blotter = await context.prisma.fwdBlotter.findUnique({
              where: {
                id: createdForwardCorporate.transactionId,
              },
            })

            let fwdPositionByTeam =
              await context.prisma.fwdPositionByTeam.findMany({
                where: {
                  sessionCurrencyId: blotter.sessionCurrencyId,
                  tenorId: blotter.tenorId,
                  sessionId: blotter.sessionId,
                  OR: [
                    { teamId: blotter.recipientTeamId },
                    { teamId: blotter.senderTeamId },
                  ],
                },
              })

            await context.pubsub.publish('FWD_POSITION', {
              data: fwdPositionByTeam,
            })

            context.pubsub.publish('FWD_BLOTTER', {
              data: blotter,
              senderId: blotter.recipientId,
            })

            context.pubsub.publish('ADMIN_BLOTTER', {
              data: { ...blotter, marketType: 2 },
            })
          }
        }, delayInMilliseconds)

        return createdForward
      },
    })

    /**
     * Creates a new deal for a corporate forward transaction.
     * @param {float} spot - The spot value for the deal.
     * @param {float} deposit - The deposit value for the deal.
     * @param {float} loan - The loan value for the deal.
     * @param {int} corporateId - The ID of the corporate entity for the deal.
     * @memberOf CorporateForwardMutation
     * @name addFwdCorporateDeal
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
        const dealerId = getUserTeamId(context)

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
