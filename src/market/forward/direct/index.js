const { extendType, intArg, booleanArg, floatArg, nonNull } = require('nexus')
const { getUserTeamId, getSession } = require('../../../utils/index.js')
const { updateFwdScore } = require('../../../utils/types.js')
const { GraphQLError } = require('graphql')

/**
 * @namespace DirectFwdQuery
 */

const fwdQuery = extendType({
  type: 'Query',
  definition(t) {
    /**
     * Retrieves a list of completed Direct Forward transactions.
     * @param {boolean} action - Filter by transaction type.
     * @returns {fwdBlotter[]} List of completed Direct Forward transactions.
     * @throws {GraphQLError} Throws an error if the user session is invalid.
     * @memberOf DirectFwdQuery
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
        const userTeamId = getUserTeamId(context)
        const loadUserDirectFwdBlotter =
          await context.prisma.fwdBlotter.findMany({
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

        return loadUserDirectFwdBlotter
      },
    })

    /**
     * Retrieves a list of fair values for a specific currency in the current session.
     * @param {int} sessionCurrencyId - The ID of the currency to filter fair values.
     * @returns {FairValue[]} List of fair values for the specified currency in the current session.
     * @memberOf DirectFwdQuery
     * @name loadFairValue
     * @function
     */
    t.nonNull.list.nonNull.field('loadFairValue', {
      type: 'FairValue',
      args: {
        sessionCurrencyId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const session = getSession(context)
        const fairValue = await context.prisma.fairValue.findMany({
          where: {
            sessionId: session.id,
            sessionCurrencyId: args.sessionCurrencyId,
          },
        })
        return fairValue
      },
    })

    /**
     * Retrieves the fair value for a specific currency and tenor in the current session.
     * @param {int} tenorId - The ID of the tenor to filter fair values.
     * @param {int} sessionCurrencyId - The ID of the currency to filter fair values.
     * @returns {FairValue} The fair value for the specified currency and tenor in the current session.
     * @memberOf DirectFwdQuery
     * @name loadFairValueByTenor
     * @function
     */
    t.field('loadFairValueByTenor', {
      type: 'FairValue',
      args: {
        tenorId: nonNull(intArg()),
        sessionCurrencyId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const session = getSession(context)
        const fairValue = await context.prisma.fairValue.findFirst({
          where: {
            sessionId: session.id,
            tenorId: args.tenorId,
            sessionCurrencyId: args.sessionCurrencyId,
          },
        })
        return fairValue
      },
    })
  },
})

/**
 * @namespace DirectFwdMutation
 */

const fwdMutation = extendType({
  type: 'Mutation',
  definition(t) {
    /**
     * Adds a new Direct Forward transaction to the system.
     *
     * @param {boolean} type - The type of the Direct Forward transaction (true = SELL, false = BUY).
     * @param {int} ForwardRateId - The ID of the Forward Rate associated with the transaction.
     *
     * @returns {FwdBlotter} The newly created Direct Forward transaction.
     * @throws {GraphQLError} Throws an error if the ForwardRateView or SessionRate is not found.
     *
     * @memberOf DirectFwdMutation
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
        try {
          // fetch the recipient id
          const recipientId = getUserTeamId(context)
          const session = getSession(context)

          if (!recipientId || !session) {
            return new GraphQLError('invalid Token, please signin again')
          }

          const rate = await context.prisma.fwdMarketRate.findFirst({
            where: {
              id: args.fwdRateId,
            },
          })

          if (!rate) {
            return new GraphQLError('You cant do this transaction')
          }

          let ask = null
          let bid = null
          const best = await context.prisma.fwdTeamBestMarketRate.findMany({
            where: {
              sessionCurrencyId: rate.sessionCurrencyId,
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
          const createdDirectForward =
            await context.prisma.directForward.create({
              data: {
                fwdRateId: args.fwdRateId,
                recipientId: recipientId,
                transactionId: transaction.id,
                pnlStatic: [],
              },
            })

          // get the details about the transaction from the fwdBlotter view
          let fwdBlotter = await context.prisma.fwdBlotter.findUnique({
            where: {
              id: createdDirectForward.transactionId,
            },
          })

          let pnl = await updateFwdScore({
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
            recipientId: fwdBlotter.recipientId,
            senderId: fwdBlotter.senderId,
            price: fwdBlotter.action ? fwdBlotter.bid : fwdBlotter.ask,
            amount: fwdBlotter.amount,
            sessionCurrencyId: fwdBlotter.sessionCurrencyId,
            defaultCurrencyId: session.defaultCurrencyId,
            tenorId: fwdBlotter.tenorId,
            market: 0.5,
          })

          await context.prisma.directForward.update({
            where: {
              id: createdDirectForward.id,
            },
            data: {
              pnlStatic: pnl,
            },
          })

          fwdBlotter = await context.prisma.fwdBlotter.findUnique({
            where: {
              id: createdDirectForward.transactionId,
            },
          })

          let fwdPositionByTeam =
            await context.prisma.fwdPositionByTeam.findMany({
              where: {
                sessionCurrencyId: fwdBlotter.sessionCurrencyId,
                tenorId: fwdBlotter.tenorId,
                sessionId: fwdBlotter.sessionId,
                OR: [
                  { teamId: fwdBlotter.recipientTeamId },
                  { teamId: fwdBlotter.senderTeamId },
                ],
              },
            })

          await context.pubsub.publish('FWD_POSITION', {
            data: fwdPositionByTeam,
          })

          // send subscription
          context.pubsub.publish('FWD_BLOTTER', {
            data: fwdBlotter,
            senderId: fwdBlotter.senderId,
          })

          context.pubsub.publish('ADMIN_BLOTTER', {
            data: { ...fwdBlotter, marketType: 2 },
          })

          return fwdBlotter
        } catch (error) {
          console.log('something went wrong in direct forward function', error)
          return new GraphQLError('something went wrong, please try again')
        }
      },
    })
  },
})

module.exports = {
  fwdQuery,
  fwdMutation,
}
