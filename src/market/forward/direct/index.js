const { extendType, intArg, booleanArg, floatArg, nonNull } = require('nexus')
const { getUserSessionId, getSession } = require('../../../utils/index.js')
const { updateFwdScore, checkFwdLimit } = require('../../../utils/types.js')
const { GraphQLError } = require('graphql')

/**
 * @namespace DirectFwd
 */

const fwdQuery = extendType({
  type: 'Query',
  definition(t) {
    /**
     * Retrieves a list of completed Direct Forward transactions.
     * @param {boolean} args.action - Filter by transaction type.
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
     * Retrieves a list of fair values for a specific currency in the current session.
     * @param {object} args - The input arguments for the query.
     * @param {int} args.currencyId - The ID of the currency to filter fair values.
     * @returns {FairValue[]} List of fair values for the specified currency in the current session.
     * @memberOf DirectFwd
     * @name loadFairValue
     * @function
     */
    t.nonNull.list.nonNull.field('loadFairValue', {
      type: 'FairValue',
      args: {
        currencyId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const session = getSession(context)
        const fairValue = await context.prisma.fairValue.findMany({
          where: {
            sessionId: session.id,
            currencyId: args.currencyId,
          },
        })
        return fairValue
      },
    })

    /**
     * Retrieves the fair value for a specific currency and tenor in the current session.
     * @param {object} args - The input arguments for the query.
     * @param {int} args.tenorId - The ID of the tenor to filter fair values.
     * @param {int} args.currencyId - The ID of the currency to filter fair values.
     * @returns {FairValue} The fair value for the specified currency and tenor in the current session.
     * @memberOf DirectFwd
     * @name loadFairValueByTenor
     * @function
     */
    t.field('loadFairValueByTenor', {
      type: 'FairValue',
      args: {
        tenorId: nonNull(intArg()),
        currencyId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const session = getSession(context)
        const fairValue = await context.prisma.fairValue.findFirst({
          where: {
            sessionId: session.id,
            tenorId: args.tenorId,
            currencyId: args.currencyId,
          },
        })
        return fairValue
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
     * @param {boolean} args.type - The type of the Direct Forward transaction (true = SELL, false = BUY).
     * @param {int} args.ForwardRateId - The ID of the Forward Rate associated with the transaction.
     *
     * @returns {FwdBlotter} The newly created Direct Forward transaction.
     * @throws {GraphQLError} Throws an error if the ForwardRateView or SessionRate is not found.
     *
     * @memberOf DirectFwd
     * @name addFwdDirectTransaction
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

        const rate = await context.prisma.fwdMarketRate.findFirst({
          where: {
            id: args.fwdRateId,
          },
        })

        // get the session Infos
        const session_infos = await prisma.session.findUnique({
          where: {
            id: rate.sessionId,
          },
        })

        if (session_infos.positionLimit != 0) {
          const result = await checkFwdLimit({
            prisma: context.prisma,
            positionLimit: session_infos.positionLimit,
            userSessionId: rate.userSessionId,
            currencyId: rate.currencyId,
            type: args.type,
            tenorId: rate.tenorId,
            amount: session_infos.direct,
          })
          if (!result) {
            return new GraphQLError(
              'you cant do this transaction cause the other trader reached his limit',
            )
          }
        }

        let ask = null
        let bid = null
        const best = await context.prisma.fwdBestMarketRate.findMany({
          where: {
            currencyId: rate.currencyId,
            sessionId: rate.sessionId,
            tenorId: rate.tenorId,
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
            bestFwdRateAskId: ask?.bestFwdId,
            bestFwdRateBidId: bid?.bestFwdId,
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
        const fwdBlotter = await context.prisma.fwdBlotter.findUnique({
          where: {
            id: createdDirectForward.transactionId,
          },
        })

        // send subscription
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
          currencyId: fwdBlotter.currencyId,
          tenorId: fwdBlotter.tenorId,
          market: 0.5,
        })

        return fwdBlotter
      },
    })
  },
})

module.exports = {
  fwdQuery,
  fwdMutation,
}
