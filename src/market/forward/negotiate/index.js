const { extendType, intArg, booleanArg, floatArg, nonNull } = require('nexus')
const { GraphQLError } = require('graphql')
const { getUserTeamId, getSession } = require('../../../utils/index.js')
const { updateFwdScore } = require('../../../utils/types.js')
const { getUserId } = require('../../../auth/jwt.js')

/**
 * @namespace NegotiateForwardQuery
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
    t.list.field('loadTeamNegotiateFwd', {
      type: 'NegotiateForward',
      resolve: async (_, args, context) => {
        // get the userSeesionId of the user
        const userTeamId = getUserTeamId(context)
        if (!userTeamId) {
          return new GraphQLError('invalid Token')
        }

        const userTeam = await context.prisma.userTeam.findUnique({
          where: {
            id: userTeamId,
          },
        })

        const loadNegotiateBlotterFwd =
          await context.prisma.teamNegotiateFwd.findMany({
            where: {
              OR: [
                {
                  senderTeamId: userTeam.teamId,
                  buy: 0,
                  sell: 0,
                  vDeposit: 0,
                  cvDeposit: 0,
                  vLoan: 0,
                  cvLoan: 0,
                },
                {
                  recipientTeamId: userTeam.teamId,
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

/**
 * @namespace NegotiateForwardMutation
 */

const NegotiateForwardMutation = extendType({
  type: 'Mutation',
  definition(t) {
    /**
     * Adds a new negotiation for a forward transaction.
     *
     * @param {float} amount - The amount to negotiate.
     * @param {int} senderId - The ID of the sender.
     * @param {int} tenorId - The ID of the tenor.
     * @param {int} sessionCurrencyId - The ID of the session currency.
     * @returns {NegotiateForward} The newly created negotiation.
     * @memberOf NegotiateForwardMutation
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
        try {
          let recipientId = getUserId(context)
          // get the session
          let session = getSession(context)

          if (!recipientId || !session) {
            return new GraphQLError('invalid Token')
          }

          let ask = null
          let bid = null
          const best = await context.prisma.fwdTeamBestMarketRate.findMany({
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
                pnlStatic: [],
              },
            })

          context.pubsub.publish('FWD_NEGOTIATE', {
            data: createdNegotiateForward,
            id: createdNegotiateForward.senderId,
          })

          // Introduce a 60-second delay using a Promise
          setTimeout(async () => {
            try {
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
                const rate =
                  await context.prisma.fwdTeamLastQuotation.findFirst({
                    where: {
                      tenorId: args.tenorId,
                      userTeamId: createdNegotiateForward.senderId,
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
                const delayInMilliseconds = 180000 // 60 seconds

                // hna ndiro une minute, if he don't accept we set the trasaction status to finish
                setTimeout(async () => {
                  try {
                    // Update the negotiation with finished: true
                    const updatedNegotiation =
                      await context.prisma.negotiateForward.update({
                        where: {
                          id: newNego.id,
                        },
                        data: {
                          finished: true,
                        },
                      })
                    context.pubsub.publish('FWD_NEGOTIATE', {
                      data: updatedNegotiation,
                      id: updatedNegotiation.recipientId,
                    })
                  } catch (error) {
                    console.log(
                      'Error updating negotiation as finished:',
                      error,
                    )
                  }
                }, delayInMilliseconds)
                context.pubsub.publish('FWD_NEGOTIATE', {
                  negotiateForwardAdded: newNego,
                  id: createdNegotiateForward.recipientId,
                })
              }
            } catch (error) {
              console.log('Error during delayed negotiation handling:', error)
            }
          }, 60000)

          return createdNegotiateForward
        } catch (error) {
          console.log('Error in addNegotiateFwd:', error)
          return new GraphQLError('Error in add negotiate fwd')
        }
      },
    })

    /**
     * Update a negotiated forward transaction.
     * @param {int} id - The ID of the negotiation to update.
     * @param {float} buy - The buy value for the negotiated forward transaction.
     * @param {float} sell - The sell value for the negotiated forward transaction.
     * @param {float} vDeposit - The vDeposit value for the negotiated forward transaction.
     * @param {float} vLoan - The vLoan value for the negotiated forward transaction.
     * @param {float} cvDeposit - The cvDeposit value for the negotiated forward transaction.
     * @param {float} cvLoan - The cvLoan value for the negotiated forward transaction.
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
        try {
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

          let newNego

          if (
            existingNegotiation.buy == 0 &&
            existingNegotiation.sell == 0 &&
            existingNegotiation.vDeposit == 0 &&
            existingNegotiation.vLoan == 0 &&
            existingNegotiation.cvDeposit == 0 &&
            existingNegotiation.cvLoan == 0
          ) {
            // Update the negotiation with finished: true
            newNego = await context.prisma.negotiateForward.update({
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
          }

          const delayInMilliseconds = 180000 // 60 seconds

          // hna ndiro une minute, if he don't accept we set the trasaction status to finish
          setTimeout(async () => {
            try {
              // Update the negotiation with finished: true
              const updatedNegotiation =
                await context.prisma.negotiateForward.update({
                  where: {
                    id: args.id,
                  },
                  data: {
                    finished: true,
                  },
                })
              context.pubsub.publish('FWD_NEGOTIATE', {
                data: updatedNegotiation,
                id: updatedNegotiation.recipientId,
              })
            } catch (error) {
              console.log('Error updating negotiation as finished:', error)
            }
          }, delayInMilliseconds)

          return newNego ? newNego : existingNegotiation
        } catch (error) {
          console.log('Error in setNegotiateFwd:', error)
          return new GraphQLError('something went wrong try again ')
        }
      },
    })

    /**
     * Accept a negotiated forward transaction.
     * @param {int} id - The ID of the negotiation to update.
     * @param {boolean} type - The type of the transaction (true for sell, false for buy).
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
        try {
          const session = getSession(context)

          if (!session) {
            return new GraphQLError('invalid Token')
          }

          // Check if the negotiation exists
          const existingNegotiation =
            await context.prisma.negotiateForward.findUnique({
              where: {
                id: args.id,
              },
            })

          if (!existingNegotiation) {
            // Return a new GraphQLError to create a GraphQL error
            return new GraphQLError('Negotiation element not found ')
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

          let fwdBlotter = await context.prisma.fwdBlotter.findUnique({
            where: {
              id: existingNegotiation.transactionId,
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
            market: 0.7,
          })

          await context.prisma.negotiateForward.update({
            where: {
              id: args.id,
            },
            data: {
              pnlStatic: pnl,
            },
          })

          fwdBlotter = await context.prisma.fwdBlotter.findUnique({
            where: {
              id: existingNegotiation.transactionId,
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

          context.pubsub.publish('FWD_POSITION', {
            data: fwdPositionByTeam,
          })

          context.pubsub.publish('FWD_BLOTTER', {
            data: fwdBlotter,
            senderId: fwdBlotter.senderId,
          })

          context.pubsub.publish('ADMIN_BLOTTER', {
            data: { ...fwdBlotter, marketType: 2 },
          })

          return fwdBlotter
        } catch (error) {
          console.log('Error in acceptNegotiateFwd:', error)
          return new GraphQLError('something went wrong try again ')
        }
      },
    })
  },
})

module.exports = {
  NegotiateForwardMutation,
  NegotiateForwardQuery,
}
