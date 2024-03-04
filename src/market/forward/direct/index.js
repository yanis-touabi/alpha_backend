const { extendType, intArg, booleanArg, floatArg, nonNull } = require('nexus')
const TRANSACTION_TYPES = process.env.TRANSACTION_TYPES
const { GraphQLError } = require('graphql')
const { getUserSessionId, getSession } = require('../../../utils/index.js')

/**
 * @namespace DirectFwd
 */

const fwdQuery = extendType({
  type: 'Query',
  definition(t) {
    /**
     * Retrieves a list of completed Direct Forward transactions.
     * @param {boolean} [transactionType] - Filter by transaction type.
     * @returns {fwdBlotter[]} List of completed Direct Forward transactions.
     * @throws {GraphQLError} Throws an error if the user session is invalid.
     * @memberOf DirectFwd
     * @name loadFwdUserDirect
     * @function
     */
    t.list.field('loadFwdUserDirect', {
      type: 'FwdBlotter',
      args: {
        action: booleanArg(),
      },
      resolve: async (_, args, context) => {
        // get the userSession id of the user
        const userSessionId = getUserSessionId(context)
        const loadUserDirectFwdBlotter =
          await context.prisma.fwdBlotter.findMany({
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

        return loadUserDirectFwdBlotter
      },
    })
    /**
     * Retrieves a FairValue object by its ID.
     * @param {int} currencyId - The ID of the currency associated with the FairValue object.
     * @param {int} tenorId - The ID of the tenor associated with the FairValue object.
     * @returns {FairValue | null} The FairValue object, or null if not found.
     */
    t.field('loadFairValue', {
      type: 'FairValue',
      args: {
        currencyId: intArg(),
        tenorId: intArg(),
      },
      resolve: async (_, args, context) => {
        const session = getSession(context)
        try {
          const fairValue = await context.prisma.fairValue.findFirst({
            where: {
              sessionId: session.id,
              currencyId: args.currencyId,
              tenorId: args.tenorId,
            },
          })
          return fairValue
        } catch (error) {
          // Handle error
          console.error('Error fetching fairValue:', error)
        }
      },
    })
  },
})

const fwdMutation = extendType({
  type: 'Mutation',
  definition(t) {
    /**
     * Adds a new Direct Forward transaction to the system.
     *
     * @param {object} args - The input arguments for creating a Direct Forward transaction.
     * @param {boolean} args.type - The type of the Direct Forward transaction (true = SELL, false = BUY).
     * @param {float} args.amount - The amount associated with the Direct Forward transaction.
     * @param {int} args.ForwardRateId - The ID of the Forward Rate associated with the transaction.
     *
     * @returns {DirectForward} The newly created Direct Forward transaction.
     * @throws {GraphQLError} Throws an error if the ForwardRateView or SessionRate is not found.
     *
     * @memberOf DirectFwd
     * @name addDirectForward
     * @function
     */
    t.field('addFwdDirectTransaction', {
      type: 'FwdBlotter',
      args: {
        type: nonNull(booleanArg()),
        fwdRateId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        // fetch the recipient id
        const recipientId = getUserSessionId(context)

        // Create a new Transaction
        const transaction = await context.prisma.fwdTransaction.create({
          data: {
            type: args.type,
          },
        })

        // Create a new DirectForward associated with the Transaction
        const createdDirectForward = await context.prisma.directForward.create({
          data: {
            fwdRateId: args.fwdRateId,
            recipientId: recipientId,
            transactionId: transaction.id,
          },
        })

        // get the details about the transaction from the fwdBlotter view
        const BlotterFwd = await context.prisma.fwdBlotter.findUnique({
          where: {
            id: createdDirectForward.transactionId,
          },
        })

        // send subscription
        context.pubsub.publish('FWD_BLOTTER', {
          data: BlotterFwd,
          senderId: BlotterFwd.senderId,
        })

        return BlotterFwd
      },
    })
  },
})

module.exports = {
  fwdQuery,
  fwdMutation,
}
