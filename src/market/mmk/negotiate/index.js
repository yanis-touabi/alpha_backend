const { extendType, intArg, booleanArg, floatArg, nonNull } = require('nexus')
const { prisma } = require('../../../context.js')
const { GraphQLError } = require('graphql')
const { getSession, getUserSessionId } = require('../../../utils/index.js')
const { updateMmkScore, checkMmkLimit } = require('../../../utils/types.js')

/**
 * @namespace NegotiateMmkQuery
 */

const NegotiateMmkQuery = extendType({
  type: 'Query',
  definition(t) {
    /**
     * Retrieves a list of completed Negotiate Mmk transactions for a specific user.
     * @param {object} args - The input arguments for the query.
     * @param {boolean} args.transactionType - The type of transaction to filter (optional).
     * @returns {BlotterMmk[]} List of completed Negotiate Mmk transactions.
     * @throws {GraphQLError} Throws an error if the user session is invalid.
     * @memberOf NegotiateMmkQuery
     * @name loadUserNegotiateMmk
     * @function
     */
    t.list.field('loadUserNegotiateMmk', {
      type: 'NegotiateMmk',
      resolve: async (_, args, context) => {
        // get the userSeesionId of the user
        const userSessionId = getUserSessionId(context)
        if (!userSessionId) {
          return new GraphQLError('invalid Token')
        }

        loadNegotiateMmk = await context.prisma.negotiateMmk.findMany({
          where: {
            OR: [
              {
                senderId: userSessionId,
                deposit: 0,
                loan: 0,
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

        return loadNegotiateMmk
      },
    })
  },
})

/**
 * @namespace NegotiateMmkMutation
 */

const NegotiateMmkMutation = extendType({
  type: 'Mutation',
  definition(t) {
    /**
     * Add a negotiated MMK transaction.
     * @param {float} args.amount - The amount for the negotiated MMK transaction.
     * @param {int} args.recipientId - The ID of the recipient.
     * @param {int} args.senderId - The ID of the sender.
     * @param {int} args.tenorId - The ID of the tenor.
     * @param {int} args.sessionCurrencyId - The ID of the session currency.
     * @param {boolean} args.type - The type of the transaction (true for sell, false for buy).
     * @returns {object} - The created negotiated MMK transaction.
     * @memberOf NegotiateMmkMutation
     * @name addNegotiateMmk
     * @function
     */
    t.field('addNegotiateMmk', {
      type: 'NegotiateMmk',
      args: {
        amount: nonNull(floatArg()),
        senderId: nonNull(intArg()),
        tenorId: nonNull(intArg()),
        currencyId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        session = getSession(context)
        recipientId = getUserSessionId(context)
        senderId = args.senderId

        const sessionRate = await context.prisma.mmkLastSessionRate.findFirst({
          where: {
            currencyId: args.currencyId,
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
            sessionMmkRateId: sessionRate.id, // Use the sessionRateId obtained from the previous step
            bestMmkRateLoanId: loan?.bestMmkId,
            bestMmkRateDepositId: deposit?.bestMmkId,
          },
        })

        // Create a new NegotiateMmk
        const createdNegotiateMmk = await context.prisma.NegotiateMmk.create({
          data: {
            amount: args.amount,
            recipientId: recipientId,
            senderId: senderId,
            tenorId: args.tenorId,
            transactionId: transaction.id,
          },
        })

        context.pubsub.publish('MMK_NEGOTIATE', {
          data: createdNegotiateMmk,
          id: createdNegotiateMmk.senderId,
        })

        // Introduce a 60-second delay using a Promise
        setTimeout(async () => {
          const isdealaccepted = await context.prisma.negotiateMmk.findUnique({
            where: {
              id: createdNegotiateMmk.id,
            },
          })
          if (isdealaccepted.loan == 0 && isdealaccepted.deposit == 0) {
            const rate = await context.prisma.MmkLastQuotation.findFirst({
              where: {
                tenorId: args.tenorId,
                userSessionId: senderId,
                currencyId: args.currencyId,
              },
              select: {
                deposit: true,
                loan: true,
              },
            })

            const newNego = await context.prisma.negotiateMmk.update({
              data: {
                deposit: rate.deposit,
                loan: rate.loan,
              },
              where: {
                id: isdealaccepted.id,
              },
            })
            context.pubsub.publish('MMK_NEGOTIATE', {
              data: newNego,
              id: createdNegotiateMmk.recipientId,
            })
          }
        }, 60000)

        return createdNegotiateMmk
      },
    })

    /**
     * Set the deposit and loan values for a negotiated MMK transaction.
     * @param {object} args - The input arguments for setting the values.
     * @param {int} args.id - The ID of the negotiation to update.
     * @param {float} args.deposit - The deposit amount for the negotiation.
     * @param {float} args.loan - The loan amount for the negotiation.
     * @returns {NegotiateMmk} - The updated negotiated MMK transaction.
     * @throws {GraphQLError} - Throws an error if the negotiation is not found or already finished.
     * @memberOf NegotiateMmkMutation
     * @name setNegotiateMmk
     * @function
     */
    t.field('setNegotiateMmk', {
      type: 'NegotiateMmk',
      args: {
        id: nonNull(intArg()), // You should pass the ID of the negotiation to update
        deposit: nonNull(floatArg()),
        loan: nonNull(floatArg()),
      },
      resolve: async (_, args, context) => {
        // Check if the negotiation exists
        const existingNegotiation =
          await context.prisma.negotiateMmk.findUnique({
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
        if (existingNegotiation.deposit == 0 && existingNegotiation.loan == 0) {
          // Update the negotiation with finished: true
          const newNego = await context.prisma.negotiateMmk.update({
            where: {
              id: args.id,
            },
            data: {
              deposit: args.deposit,
              loan: args.loan,
            },
          })

          context.pubsub.publish('MMK_NEGOTIATE', {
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
     * Accept a negotiated MMK transaction.
     * @param {int} args.id - The ID of the negotiation to update.
     * @returns {object} - The updated negotiated MMK transaction.
     * @memberOf NegotiateMmkMutation
     * @name accept
     * @function
     */
    t.field('acceptNegotiateMmk', {
      type: 'MmkBlotter',
      args: {
        id: nonNull(intArg()), // You should pass the ID of the negotiation to update
        type: nonNull(booleanArg()),
      },
      resolve: async (_, args, context) => {
        session = getSession(context)

        // Check if the negotiation exists
        const existingNegotiation =
          await context.prisma.negotiateMmk.findUnique({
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

        // get the session Infos
        const session_infos = await prisma.session.findUnique({
          where: {
            id: session.id,
          },
        })

        if (session_infos.positionLimit != 0) {
          const result = await checkMmkLimit({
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

        await context.prisma.mmkTransaction.update({
          where: {
            id: existingNegotiation.transactionId,
          },
          data: {
            type: args.type,
          },
        })

        // Update the negotiation with finished: true
        const updatedNegotiation = await context.prisma.negotiateMmk.update({
          where: {
            id: args.id,
          },
          data: {
            finished: true,
          },
        })

        const MmkBlotter = await context.prisma.mmkBlotter.findUnique({
          where: {
            id: updatedNegotiation.transactionId,
          },
        })

        if (!MmkBlotter) {
          return new GraphQLError('Blotter Mmk Forward does not exist')
        }
        // set a publish function here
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
          market: 0.7,
        })
        return MmkBlotter
      },
    })
  },
})

module.exports = {
  NegotiateMmkMutation,
  NegotiateMmkQuery,
}
