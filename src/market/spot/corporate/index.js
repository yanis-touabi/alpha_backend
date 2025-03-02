const { extendType, nonNull, intArg, floatArg, booleanArg } = require('nexus')
const { getUserId } = require('../../../auth/jwt')
const { GraphQLError } = require('graphql')
const { getSession } = require('../../../utils/index.js')
const { updateSpotScore } = require('../../../utils/types.js')

/**
 * @namespace CorporateSpotMutation
 */

const Mutation = extendType({
  type: 'Mutation',
  definition(t) {
    /**
     * Creates a new corporate SPOT transaction with the provided data.
     * @param {int} amount - The amount for the corporate SPOT transaction.
     * @param {int} sessionCurrencyId - The ID of the currency for the transaction.
     * @param {boolean} type - The type of the transaction (true for sell, false for buy).
     * @param {int} sessionId - The ID of the session for the transaction.
     * @returns {SpotBestDealers} - The created corporate SPOT transaction.
     * @throws {GraphQLError} Throws an error if the transaction cannot be completed.
     * @memberOf CorporateSpotMutation
     * @name createSpotCorporate
     * @function
     */
    t.field('createSpotCorporate', {
      type: 'SpotBestDealers', // Assuming you have a SpotCorporate object type defined
      args: {
        amount: nonNull(intArg()),
        sessionCurrencyId: nonNull(intArg()),
        type: nonNull(booleanArg()),
        sessionId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        try {
          // get the session
          const session = await context.prisma.session.findUnique({
            where: {
              id: args.sessionId,
            },
          })

          if (!session) {
            return new GraphQLError('Invalid session ID.')
          }

          // Create a new Transaction
          const sessionRate =
            await context.prisma.spotLastSessionRate.findFirst({
              where: {
                sessionCurrencyId: args.sessionCurrencyId,
                sessionId: args.sessionId,
              },
            })

          if (!sessionRate) {
            return new GraphQLError(
              'Session rate not found for the given currency and session.',
            )
          }

          // Create a new Transaction
          let buy = null
          let sell = null
          const best = await context.prisma.spotTeamBestMarketRate.findMany({
            where: {
              sessionId: args.sessionId,
              sessionCurrencyId: args.sessionCurrencyId,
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

          const transaction = await context.prisma.spotTransaction.create({
            data: {
              type: args.type,
              sessionRateId: sessionRate.id, // Use the sessionRateId obtained from the previous step
              bestSpotRateAskId: buy?.bestSpotId,
              bestSpotRateBidId: sell?.bestSpotId,
            },
          })
          // Use Prisma to create a new SpotCorporate record
          const createdSpotCorporate =
            await context.prisma.spotCorporate.create({
              data: {
                amount: args.amount,
                finished: false,
                transactionId: transaction.id,
                pnlStatic: [],
              },
            })

          const createdSpot = await context.prisma.spotBestDealers.findUnique({
            where: {
              id: createdSpotCorporate.id,
            },
          })

          if (!createdSpot) {
            return new GraphQLError('Spot corporate creation failed.')
          }

          context.pubsub.publish('SPOT_CORPORATE', {
            data: createdSpot,
            id: 0,
          })

          const delayInMilliseconds = 80000 // 60 seconds

          setTimeout(async () => {
            try {
              await context.prisma.spotCorporate.update({
                where: {
                  id: createdSpotCorporate.id,
                },
                data: { finished: true },
              })

              let blotter = await context.prisma.spotBlotter.findUnique({
                where: {
                  id: createdSpotCorporate.transactionId,
                },
              })

              context.pubsub.publish('SPOT_CORPORATE', {
                data: {
                  ...createdSpot,
                  finished: true,
                },
                id: 0,
              })
              if (blotter) {
                let pnl = await updateSpotScore({
                  prisma: context.prisma,
                  usersId: [
                    {
                      id: blotter.recipientId,
                      type: blotter.action,
                    },
                  ],
                  recipientId: blotter.recipientId,
                  senderId: blotter.senderId,
                  price: blotter.action ? blotter.sell : blotter.buy,
                  amount: blotter.amount,
                  sessionCurrencyId: blotter.sessionCurrencyId,
                  defaultCurrencyId: session.defaultCurrencyId,
                  market: 1,
                })

                await context.prisma.spotCorporate.update({
                  where: {
                    id: createdSpotCorporate.id,
                  },
                  data: {
                    pnlStatic: pnl,
                  },
                })

                const updatedBlotter =
                  await context.prisma.spotBlotter.findUnique({
                    where: {
                      id: createdSpotCorporate?.transactionId,
                    },
                  })

                if (updatedBlotter) {
                  context.pubsub.publish('SPOT_BLOTTER', {
                    data: updatedBlotter,
                    senderId: updatedBlotter?.recipientId,
                  })

                  context.pubsub.publish('ADMIN_BLOTTER', {
                    data: { ...updatedBlotter, marketType: 1 },
                  })
                }
              }
            } catch (error) {
              console.error('Error during delayed operation:', error)
            }
          }, delayInMilliseconds)

          return createdSpotCorporate
        } catch (error) {
          console.error('Error in createSpotCorporate:', error)
          return new GraphQLError(
            'Failed to create SpotCorporate. ' +
              (error.message || 'Unknown error.'),
          )
        }
      },
    })

    /**
     * Adds a corporate SPOT deal with the provided price to an existing corporate SPOT transaction.
     * @param {float} price - The price for the corporate SPOT deal.
     * @param {int} corporateId - The ID of the corporate SPOT transaction to add the deal to.
     * @returns {SpotBestDealers} - The updated corporate SPOT transaction.
     * @throws {GraphQLError} Throws an error if the provided corporate transaction is finished or if there are any issues creating the deal.
     * @memberOf CorporateSpotMutation
     * @name addSpotCorporateDeal
     * @function
     */
    t.field('addSpotCorporateDeal', {
      type: 'SpotBestDealers', // Assuming you have a SpotCorporateDeal object type defined
      args: {
        price: nonNull(floatArg()),
        corporateId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        try {
          // fetch the dealerId
          const dealerId = getUserId(context)

          // Use Prisma to query the SpotCorporate record with the provided corporateId
          const spotCorporate = await context.prisma.spotCorporate.findUnique({
            where: {
              id: args.corporateId,
            },
          })
          if (spotCorporate?.finished) {
            // Return a new GraphQLError to create a GraphQL error
            return new GraphQLError('This Corporate is finished')
          }

          // Use Prisma to create a new SpotCorporateDeal record
          await context.prisma.spotCorporateDeal.create({
            data: {
              price: args.price,
              dealerId: dealerId,
              corporateId: args.corporateId,
            },
          })

          const createdSpot = await context.prisma.spotBestDealers.findFirst({
            where: {
              id: args.corporateId,
            },
          })

          if (!createdSpot) {
            return new GraphQLError('Failed to fetch SpotBestDealers data')
          }

          const data = await context.prisma.spotBlotter.findFirst({
            where: {
              id: createdSpot.transactionId,
            },
          })

          if (data) {
            context.pubsub.publish('ADMIN_CALLS', {
              data: { ...data, marketType: 1 },
            })
          }

          if (createdSpot.dealerId == dealerId) {
            context.pubsub.publish('SPOT_CORPORATE', {
              data: createdSpot,
              id: dealerId,
            })
          }

          return createdSpot
        } catch (error) {
          console.error('Error in addSpotCorporateDeal:', error.message)
          return new GraphQLError(
            error.message || 'An unexpected error occurred',
          )
        }
      },
    })
  },
})

/**
 * @namespace CorporateSpotQuery
 */

const Query = extendType({
  type: 'Query',
  definition(t) {
    /**
     * Retrieves a list of corporate SPOT transactions for a specific session.
     * @param {int} sessionId - The ID of the session to filter transactions (optional).
     * @returns {SpotBlotter[]} List of corporate SPOT transactions for the session.
     * @memberOf CorporateSpotQuery
     * @name loadSpotSessionCorporate
     * @function
     */
    t.nonNull.list.nonNull.field('loadSpotSessionCorporate', {
      type: 'SpotBlotter',
      args: {
        sessionId: intArg(),
      },
      resolve: async (_, args, context) => {
        const phoneCalls = await context.prisma.spotBlotter.findMany({
          where: {
            market: 'CORPORATE',
            sessionId: args.sessionId,
          },
        })
        return phoneCalls
      },
    })

    /**
     * Retrieves a list of active corporate SPOT transactions for the current session.
     * @returns {SpotBestDealers[]} List of active corporate SPOT transactions.
     * @memberOf CorporateSpotQuery
     * @name loadSpotCalls
     * @function
     */
    t.nonNull.list.nonNull.field('loadSpotCalls', {
      type: 'SpotBestDealers',
      resolve: async (_, args, context) => {
        try {
          const session = getSession(context)
          const phoneCalls = await context.prisma.spotBestDealers.findMany({
            where: {
              sessionId: session.id,
              finished: false,
            },
          })
          return phoneCalls
        } catch (error) {
          console.error('Error in loadSpotCalls:', error)
          return new GraphQLError('error in loading the calls')
        }
      },
    })

    /**
     * Retrieves a list of corporate SPOT transactions for a specific user.
     * @returns {SpotBlotter[]} List of corporate SPOT transactions for the user.
     * @memberOf CorporateSpotQuery
     * @name loadSpotUserCorporate
     * @function
     */
    t.nonNull.list.nonNull.field('loadSpotUserCorporate', {
      type: 'SpotBlotter',
      resolve: async (_, args, context) => {
        try {
          const userTeamId = getUserId(context)
          const value = await context.prisma.spotBlotter.findMany({
            where: {
              market: 'CORPORATE',
              recipientId: userTeamId,
            },
          })
          return value
        } catch (error) {
          console.error('Error in loadSpotUserCorporate:', error)
          return new GraphQLError('error in loading your corporate deals')
        }
      },
    })
  },
})

module.exports = { Mutation, Query }
