const { extendType, intArg, booleanArg, floatArg, nonNull } = require('nexus')
const { GraphQLError } = require('graphql')
const { getUserSessionId, getSession } = require('../../../utils/index.js')
const { updateFwdScore, checkFwdLimit } = require('../../../utils/types.js')
const { getUserId } = require('../../../auth/jwt.js')

/**
 * @namespace NegotiateForward
 */
const NegotiateForwardQuery = extendType({
  type: 'Query',
  definition(t) {
    /**
     * Retrieves a list of completed Negotiate Forward transactions.
     * @param {boolean} [transactionType] - Filter by transaction type.
     * @returns {BlotterForward[]} List of completed Negotiate Forward transactions.
     * @throws {GraphQLError} Throws an error if the user session is invalid.
     * @memberOf NegotiateForward
     * @name loadUserNegotiateFwd
     * @function
     */
    t.list.field('loadUserNegotiateFwd', {
      type: 'NegotiateForward',
      resolve: async (_, args, context) => {
        // get the userSeesionId of the user
        const userSessionId = getUserSessionId(context)
        if (!userSessionId) {
          return new GraphQLError('invalid Token')
        }

        const loadNegotiateBlotterFwd =
          await context.prisma.negotiateForward.findMany({
            where: {
              OR: [
                {
                  senderId: userSessionId,
                  buy: 0,
                  sell: 0,
                  vDeposit: 0,
                  cvDeposit: 0,
                  vLoan: 0,
                  cvLoan: 0,
                },
                {
                  recipientId: userSessionId,
                },
              ],
              finished: false,
            },
            orderBy: {
              id: 'desc',
            },
          })
        return loadNegotiateBlotterFwd
      },
    })
  },
})

const NegotiateForwardMutation = extendType({
  type: 'Mutation',
  definition(t) {
    /**
     * Adds a new negotiation for a forward transaction.
     *
     * @param {float} args.amount - The amount to negotiate.
     * @param {int} args.senderId - The ID of the sender.
     * @param {int} args.tenorId - The ID of the tenor.
     * @param {int} args.sessionCurrencyId - The ID of the session currency.
     * @returns {NegotiateForward} The newly created negotiation.
     * @memberOf NegotiateForward
     * @name addNegotiateFwd
     * @function
     */
    t.field('addNegotiateFwd', {
      type: 'NegotiateForward',
      args: {
        amount: nonNull(floatArg()),
        senderId: nonNull(intArg()),
        tenorId: nonNull(intArg()),
        sessionCurrencyId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        let recipientId = getUserId(context)

        // get the session
        let session = getSession(context)

        let ask = null
        let bid = null
        const best = await context.prisma.fwdBestMarketRate.findMany({
          where: {
            sessionCurrencyId: args.sessionCurrencyId,
            sessionId: session.id,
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
            bestFwdRateAskId: ask?.id,
            bestFwdRateBidId: bid?.id,
          },
        })

        // Create a new NegotiateForward
        const createdNegotiateForward =
          await context.prisma.negotiateForward.create({
            data: {
              amount: args.amount,
              recipientId: recipientId,
              senderId: args.senderId,
              sessionCurrencyId: args.sessionCurrencyId,
              tenorId: args.tenorId,
              transactionId: transaction.id,
            },
          })

        context.pubsub.publish('FWD_NEGOTIATE', {
          data: createdNegotiateForward,
          id: createdNegotiateForward.senderId,
        })

        // Introduce a 60-second delay using a Promise
        setTimeout(async () => {
          const isdealaccepted =
            await context.prisma.NegotiateForward.findUnique({
              where: {
                id: createdNegotiateForward.id,
              },
            })

          if (
            isdealaccepted.buy == 0 &&
            isdealaccepted.sell == 0 &&
            isdealaccepted.vDeposit == 0 &&
            isdealaccepted.cvDeposit == 0 &&
            isdealaccepted.vLoan == 0 &&
            isdealaccepted.cvLoan == 0
          ) {
            const rate = await context.prisma.fwdLastQuotation.findFirst({
              where: {
                tenorId: args.tenorId,
                userSessionId: createdNegotiateForward.senderId,
                sessionCurrencyId: args.sessionCurrencyId,
              },
              select: {
                buy: true,
                sell: true,
                vDeposit: true,
                vLoan: true,
                cvDeposit: true,
                cvLoan: true,
              },
            })
            const newNego = await context.prisma.negotiateForward.update({
              data: {
                buy: rate.buy,
                sell: rate.sell,
                vDeposit: rate.vDeposit,
                vLoan: rate.vLoan,
                cvDeposit: rate.cvDeposit,
                cvLoan: rate.cvLoan,
              },
              where: {
                id: isdealaccepted.id,
              },
            })
            context.pubsub.publish('FWD_NEGOTIATE', {
              negotiateForwardAdded: newNego,
              id: createdNegotiateForward.recipientId,
            })
          }
        }, 60000)

        return createdNegotiateForward
      },
    })

    /**
     * Update a negotiated forward transaction.
     * @param {object} args - The input arguments for the mutation.
     * @param {int} args.id - The ID of the negotiation to update.
     * @param {float} args.buy - The buy value for the negotiated forward transaction.
     * @param {float} args.sell - The sell value for the negotiated forward transaction.
     * @param {float} args.vDeposit - The vDeposit value for the negotiated forward transaction.
     * @param {float} args.vLoan - The vLoan value for the negotiated forward transaction.
     * @param {float} args.cvDeposit - The cvDeposit value for the negotiated forward transaction.
     * @param {float} args.cvLoan - The cvLoan value for the negotiated forward transaction.
     * @returns {object} - The updated negotiated forward transaction.
     * @memberOf NegotiateForwardMutation
     * @name setNegotiateFwd
     * @function
     */
    t.field('setNegotiateFwd', {
      type: 'NegotiateForward',
      args: {
        id: nonNull(intArg()), // You should pass the ID of the negotiation to update
        buy: nonNull(floatArg()),
        sell: nonNull(floatArg()),
        vDeposit: nonNull(floatArg()),
        vLoan: nonNull(floatArg()),
        cvDeposit: nonNull(floatArg()),
        cvLoan: nonNull(floatArg()),
      },

      resolve: async (_, args, context) => {
        // Check if the negotiation exists
        const existingNegotiation =
          await context.prisma.negotiateForward.findUnique({
            where: {
              id: args.id,
            },
          })

        if (!existingNegotiation) {
          // Return a new GraphQLError to create a GraphQL error
          return new GraphQLError(
            'Negotiation element with id: ' +
              args.id +
              ' not found or finished',
          )
        }

        if (
          existingNegotiation.buy == 0 &&
          existingNegotiation.sell == 0 &&
          existingNegotiation.vDeposit == 0 &&
          existingNegotiation.vLoan == 0 &&
          existingNegotiation.cvDeposit == 0 &&
          existingNegotiation.cvLoan == 0
        ) {
          // Update the negotiation with finished: true
          const newNego = await context.prisma.negotiateForward.update({
            where: {
              id: args.id,
            },
            data: {
              buy: args.buy,
              sell: args.sell,
              vDeposit: args.vDeposit,
              vLoan: args.vLoan,
              cvDeposit: args.cvDeposit,
              cvLoan: args.cvLoan,
            },
          })

          context.pubsub.publish('FWD_NEGOTIATE', {
            data: newNego,
            id: newNego.recipientId,
          })
          return newNego
        }

        // set a publish function here

        return existingNegotiation
      },
    })

    /**
     * Accept a negotiated forward transaction.
     * @param {object} args - The input arguments for the mutation.
     * @param {int} args.id - The ID of the negotiation to update.
     * @param {boolean} args.type - The type of the transaction (true for sell, false for buy).
     * @returns {object} - The updated forward transaction.
     * @memberOf NegotiateForwardMutation
     * @name acceptNegotiateFwd
     * @function
     */
    t.field('acceptNegotiateFwd', {
      type: 'FwdBlotter',
      args: {
        id: nonNull(intArg()), // You should pass the ID of the negotiation to update
        type: nonNull(booleanArg()),
      },
      resolve: async (_, args, context) => {
        const session = getSession(context)

        // Check if the negotiation exists
        const existingNegotiation =
          await context.prisma.negotiateForward.findUnique({
            where: {
              id: args.id,
            },
          })

        const session_infos = await prisma.session.findUnique({
          where: {
            id: session.id,
          },
        })

        if (session_infos.positionLimit != 0) {
          const result = await checkFwdLimit({
            prisma: context.prisma,
            positionLimit: session_infos.positionLimit,
            userSessionId: existingNegotiation.senderId,
            currencyId: existingNegotiation.currencyId,
            type: args.type,
            tenorId: existingNegotiation.tenorId,
            amount: existingNegotiation.amount,
          })
          if (result) {
            return new GraphQLError(
              'you cant do this transaction cause the other trader reached his limit',
            )
          }
        }

        await context.prisma.fwdTransaction.update({
          where: {
            id: existingNegotiation.transactionId,
          },
          data: {
            type: args.type,
          },
        })

        // Update the negotiation with finished: true
        await context.prisma.negotiateForward.update({
          where: {
            id: args.id,
          },
          data: {
            finished: true,
          },
        })

        const fwdBlotter = await context.prisma.fwdBlotter.findUnique({
          where: {
            id: existingNegotiation.transactionId,
          },
        })

        context.pubsub.publish('FWD_BLOTTER', {
          data: fwdBlotter,
          senderId: fwdBlotter.senderId,
        })

        context.pubsub.publish('ADMIN_BLOTTER', {
          data: fwdBlotter,
          marketId: 2,
        })

        await updateFwdScore({
          prisma: context.prisma,
          usersId: [
            {
              id: fwdBlotter.senderId,
              type: !fwdBlotter.action,
            },
            {
              id: fwdBlotter.recipientId,
              type: fwdBlotter.action,
            },
          ],
          price: fwdBlotter.action ? fwdBlotter.bid : fwdBlotter.ask,
          amount: fwdBlotter.amount,
          sessionCurrencyId: fwdBlotter.sessionCurrencyId,
          defaultCurrencyId: session.defaultCurrencyId,
          tenorId: fwdBlotter.tenorId,
          market: 0.7,
        })

        return fwdBlotter
      },
    })
  },
})

module.exports = {
  NegotiateForwardMutation,
  NegotiateForwardQuery,
}
