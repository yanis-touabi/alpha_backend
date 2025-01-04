const { extendType, intArg, booleanArg, floatArg, nonNull } = require('nexus')
const { prisma } = require('../../../context.js')
const { GraphQLError } = require('graphql')
const { getSession, getUserTeamId } = require('../../../utils/index.js')
const { updateSpotScore } = require('../../../utils/types.js')
const { SPOT_MARKET_ID } = require('../../../constant/index.js')

/**
 * @namespace NegotiateSpotQuery
 */

const NegotiateSpotQuery = extendType({
  type: 'Query',
  definition(t) {
    /**
     * Retrieves a list of completed Negotiate Spot transactions for a specific user.
     * @param {boolean} transactionType - The type of transaction to filter (optional).
     * @returns {BlotterSpot[]} List of completed Negotiate Spot transactions.
     * @throws {GraphQLError} Throws an error if the user session is invalid.
     * @memberOf NegotiateSpotQuery
     * @name loadUserNegotiateSpot
     * @function
     */
    t.list.field('loadTeamNegotiateSpot', {
      type: 'NegotiateSpot',
      resolve: async (_, args, context) => {
        try {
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

          loadNegotiateSpot = await context.prisma.teamNegotiateSpot.findMany({
            where: {
              OR: [
                {
                  senderTeamId: userTeam.teamId,
                  sell: 0,
                  buy: 0,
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

          return loadNegotiateSpot
        } catch (error) {
          console.log('Error in loadTeamNegotiateSpot:', error)
          return new GraphQLError(
            'Error in loading your negotiate spot transactions',
          )
        }
      },
    })
  },
})

/**
 * @namespace NegotiateSpotMutation
 */

const NegotiateSpotMutation = extendType({
  type: 'Mutation',
  definition(t) {
    /**
     * Add a negotiated SPOT transaction.
     * @param {float} amount - The amount for the negotiated SPOT transaction.
     * @param {int} senderId - The ID of the sender.
     * @param {int} sessionCurrencyId - The ID of the currency.
     * @returns {object} - The created negotiated SPOT transaction.
     * @throws {GraphQLError} Throws an error if the session rate element is not found.
     * @memberOf NegotiateSpotMutation
     * @name addNegotiateSpot
     * @function
     */
    t.field('addNegotiateSpot', {
      type: 'NegotiateSpot',
      args: {
        amount: nonNull(floatArg()),
        senderId: nonNull(intArg()),
        sessionCurrencyId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        try {
          session = getSession(context)
          if (!session) return new GraphQLError('Invalid session')
          recipientId = getUserTeamId(context)
          if (!recipientId) return new GraphQLError('Recipient ID not found')

          const senderId = args.senderId

          const sessionRate = await context.prisma.sessionRate.findFirst({
            where: {
              sessionId: session.id,
              sessionCurrencyId: args.sessionCurrencyId,
            },
          })

          if (!sessionRate) {
            // Return a new GraphQLError to create a GraphQL error
            return new GraphQLError('SessionRate element not found')
          }

          let sell = null
          let buy = null
          const best = await context.prisma.spotTeamBestMarketRate.findMany({
            where: {
              sessionCurrencyId: args.sessionCurrencyId,
              sessionId: session.id,
            },
          })

          if (best.length == 2) {
            if (best[0].type) {
              buy = best[1]
              sell = best[0]
            } else {
              buy = best[0]
              sell = best[1]
            }
          } else if (best.length == 1) {
            if (best[0].type) {
              sell = best[0]
            } else {
              buy = best[0]
            }
          } else {
            return new GraphQLError('You cant do this transaction')
          }

          // Create a new Transaction
          const transaction = await context.prisma.spotTransaction.create({
            data: {
              sessionRateId: sessionRate.id, // Use the sessionRateId obtained from the previous step
              bestSpotRateAskId: buy?.bestSpotId,
              bestSpotRateBidId: sell?.bestSpotId,
            },
          })

          // Create a new NegotiateSpot
          const createdNegotiateSpot =
            await context.prisma.NegotiateSpot.create({
              data: {
                amount: args.amount,
                recipientId: recipientId,
                senderId: senderId,
                transactionId: transaction.id,
              },
            })
          context.pubsub.publish('SPOT_NEGOTIATE', {
            data: createdNegotiateSpot,
            id: createdNegotiateSpot.senderId,
          })

          // Introduce a 60-second delay using a Promise
          setTimeout(async () => {
            try {
              const isdealaccepted =
                await context.prisma.negotiateSpot.findUnique({
                  where: {
                    id: createdNegotiateSpot.id,
                  },
                })

              if (isdealaccepted?.buy == 0 && isdealaccepted?.sell == 0) {
                const rate =
                  await context.prisma.spotTeamLastQuotation.findFirst({
                    where: {
                      userTeamId: senderId,
                      sessionCurrencyId: args.sessionCurrencyId,
                    },
                    select: {
                      sell: true,
                      buy: true,
                    },
                  })

                if (!rate) {
                  console.error(
                    'No rate found for the given senderId and sessionCurrencyId',
                  )
                  return // Exit early if rate is null or undefined
                }

                const newNego = await context.prisma.negotiateSpot.update({
                  data: {
                    sell: rate.sell,
                    buy: rate.buy,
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
                      await context.prisma.negotiateSpot.update({
                        where: {
                          id: newNego.id,
                        },
                        data: {
                          finished: true,
                        },
                      })
                    context.pubsub.publish('SPOT_NEGOTIATE', {
                      data: updatedNegotiation,
                      id: updatedNegotiation.recipientId,
                    })
                  } catch (error) {
                    console.error(
                      'Error updating negotiation as finished:',
                      innerError,
                    )
                  }
                }, delayInMilliseconds)

                context.pubsub.publish('SPOT_NEGOTIATE', {
                  data: newNego,
                  id: createdNegotiateSpot.recipientId,
                })
              }
            } catch (error) {
              console.error('Error during delayed negotiation handling:', error)
            }
          }, 60000)

          return createdNegotiateSpot
        } catch (error) {
          console.error('Error in addNegotiateSpot resolver:', error)
          return new GraphQLError(
            error.message || 'An unexpected error occurred',
          )
        }
      },
    })

    /**
     * Update the sell and buy rates for a negotiated SPOT transaction.
     * @param {int} id - The ID of the negotiation to update.
     * @param {float} sell - The new sell rate for the negotiation.
     * @param {float} buy - The new buy rate for the negotiation.
     * @returns {NegotiateSpot} - The updated negotiated SPOT transaction.
     * @throws {GraphQLError} Throws an error if the negotiation element is not found or has already been completed.
     * @memberOf NegotiateSpotMutation
     * @name setNegotiateSpot
     * @function
     */
    t.field('setNegotiateSpot', {
      type: 'NegotiateSpot',
      args: {
        id: nonNull(intArg()), // You should pass the ID of the negotiation to update
        sell: nonNull(floatArg()),
        buy: nonNull(floatArg()),
      },
      resolve: async (_, args, context) => {
        try {
          // Check if the negotiation exists
          const existingNegotiation =
            await context.prisma.negotiateSpot.findUnique({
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

          if (existingNegotiation?.sell == 0 && existingNegotiation?.buy == 0) {
            // Update the negotiation with finished: true
            newNego = await context.prisma.negotiateSpot.update({
              where: {
                id: args.id,
              },
              data: {
                sell: args.sell,
                buy: args.buy,
              },
            })
            context.pubsub.publish('SPOT_NEGOTIATE', {
              data: newNego,
              id: newNego?.recipientId,
            })
          }

          const delayInMilliseconds = 180000 // 60 seconds

          // hna ndiro une minute, if he don't accept we set the trasaction status to finish
          setTimeout(async () => {
            try {
              // Update the negotiation with finished: true
              const updatedNegotiation =
                await context.prisma.negotiateSpot.update({
                  where: {
                    id: args.id,
                  },
                  data: {
                    finished: true,
                  },
                })
              context.pubsub.publish('SPOT_NEGOTIATE', {
                data: updatedNegotiation,
                id: updatedNegotiation.recipientId,
              })
            } catch (error) {
              console.error(
                `Failed to mark negotiation ${args.id} as finished:`,
                error,
              )
            }
          }, delayInMilliseconds)

          return newNego ? newNego : existingNegotiation
        } catch (error) {
          console.error('Error in setNegotiateSpot resolver:', error)
          return new GraphQLError(
            'An error occurred while setting the negotiation',
          )
        }
      },
    })

    /**
     * Accepts a negotiated SPOT transaction and updates its status.
     * @param {int} id - The ID of the negotiation to accept.
     * @param {boolean} type - The type of the transaction (true for sell, false for buy).
     * @returns {SpotBlotter} - The updated negotiated SPOT transaction.
     * @throws {GraphQLError} Throws an error if the negotiation element is not found or has already been completed.
     * @memberOf NegotiateSpotMutation
     * @name acceptNegotiateSpot
     * @function
     */
    t.field('acceptNegotiateSpot', {
      type: 'SpotBlotter',
      args: {
        id: nonNull(intArg()), // You should pass the ID of the negotiation to update
        type: nonNull(booleanArg()),
      },
      resolve: async (_, args, context) => {
        try {
          session = getSession(context)

          // Check if the negotiation exists
          const existingNegotiation =
            await context.prisma.negotiateSpot.findUnique({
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

          await context.prisma.spotTransaction.update({
            where: {
              id: existingNegotiation.transactionId,
            },
            data: {
              type: args.type,
            },
          })

          // Update the negotiation with finished: true
          const updatedNegotiation = await context.prisma.negotiateSpot.update({
            where: {
              id: args.id,
            },
            data: {
              finished: true,
            },
          })

          let SpotBlotter = await context.prisma.spotBlotter.findUnique({
            where: {
              id: updatedNegotiation.transactionId,
            },
          })

          if (!SpotBlotter) {
            return new GraphQLError(
              `SpotBlotter with id: ${updatedNegotiation.transactionId} not found`,
            )
          }

          const pnl = await updateSpotScore({
            prisma: context.prisma,
            usersId: [
              {
                id: SpotBlotter.senderId,
                type: !SpotBlotter.action,
              },
              {
                id: SpotBlotter.recipientId,
                type: SpotBlotter.action,
              },
            ],
            recipientId: SpotBlotter.recipientId,
            senderId: SpotBlotter.senderId,
            price: SpotBlotter.action ? SpotBlotter.sell : SpotBlotter.buy,
            amount: SpotBlotter.amount,
            sessionCurrencyId: SpotBlotter.sessionCurrencyId,
            defaultCurrencyId: session.defaultCurrencyId,
            market: 0.7,
          })

          await context.prisma.negotiateSpot.update({
            where: {
              id: args.id,
            },
            data: {
              pnlStatic: pnl,
            },
          })

          SpotBlotter = await context.prisma.spotBlotter.findUnique({
            where: {
              id: updatedNegotiation.transactionId,
            },
          })

          // set a publish function here
          context.pubsub.publish('SPOT_BLOTTER', {
            data: SpotBlotter,
            senderId: SpotBlotter.senderId,
          })

          context.pubsub.publish('ADMIN_BLOTTER', {
            data: { ...SpotBlotter, marketType: 1 },
          })

          return SpotBlotter
        } catch (error) {
          console.error('Error in acceptNegotiateSpot resolver:', error)
          return new GraphQLError(
            'An error occurred while accepting the negotiation, please try again',
          )
        }
      },
    })
  },
})

module.exports = {
  NegotiateSpotMutation,
  NegotiateSpotQuery,
}
