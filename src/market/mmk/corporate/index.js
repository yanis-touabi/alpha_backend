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
const { updateMmkScore } = require('../../../utils/types.js')

/**
 * @namespace CorporateMmkQuery
 */

const corporateQuery = extendType({
  type: 'Query',
  definition(t) {
    /**
     * Retrieves a list of completed phone call transactions in the corporate context for a specific session.
     * @param {int} sessionId - The ID of the session to filter by.
     * @returns {MmkBlotter[]} List of completed phone call transactions for the specified session in the corporate context.
     * @memberOf CorporateMmkQuery
     * @name loadMmkSessionCorporate
     * @function
     */
    t.list.field('loadMmkSessionCorporate', {
      type: 'MmkBlotter',
      args: {
        sessionId: intArg(),
      },
      resolve: async (_, args, context) => {
        const phoneCalls = await context.prisma.mmkBlotter.findMany({
          where: {
            market: 'CORPORATE',
            sessionId: args.sessionId,
          },
        })
        return phoneCalls
      },
    })

    /**
     * Retrieves a list of ongoing phone call transactions in the MMK context.
     * @returns {MmkBestDealers[]} List of ongoing phone call transactions.
     * @memberOf CorporateMmkQuery
     * @name loadMmkCalls
     * @function
     */
    t.nonNull.list.nonNull.field('loadMmkCalls', {
      type: 'MmkBestDealers',
      resolve: async (_, args, context) => {
        const session = getSession(context)
        const phoneCalls = await context.prisma.mmkBestDealers.findMany({
          where: {
            sessionId: session.id,
            finished: false,
          },
        })
        return phoneCalls
      },
    })

    /**
     * Retrieves a list of completed MMK corporate transactions for a specific user.
     * @param {boolean} action - The type of transaction to filter (optional).
     * @returns {MmkBlotter[]} List of completed MMK corporate transactions.
     * @throws {GraphQLError} Throws an error if the user session is invalid.
     * @memberOf CorporateMmkQuery
     * @name loadMmkUserCorporate
     * @function
     */
    t.list.field('loadMmkTeamCorporate', {
      type: 'MmkBlotter',
      args: {
        action: booleanArg(),
      },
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

        const loadMmkCorporateDeal = await context.prisma.mmkBlotter.findMany({
          where: {
            recipientTeamId: userTeam.teamId,
            market: 'CORPORATE',
          },
        })

        return loadMmkCorporateDeal
      },
    })
  },
})

/**
 * @namespace CorporateMmkMutation
 */

const CorporateMutation = extendType({
  type: 'Mutation',
  definition(t) {
    /**
     * Creates a new corporate mmk transaction.
     *
     * @param {int} amount - The amount of the mmk transaction.
     * @param {int} tenorId - The ID of the tenor.
     * @param {int} currencyId - The ID of the currency.
     * @param {int} sessionId - The ID of the session.
     * @param {boolean} type - The type of the transaction (true = SELL, false = BUY).
     * @returns {MmkCorporate} The newly created corporate mmk transaction.
     * @memberOf CorporateMmkMutation
     * @name addCorporateMmk
     * @function
     */
    t.field('createMmkCorporate', {
      type: 'MmkBestDealers', // Assuming you have a MmkCorporate object type defined
      args: {
        amount: nonNull(intArg()),
        tenorId: nonNull(intArg()),
        currencyId: nonNull(intArg()),
        type: nonNull(booleanArg()),
        sessionId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        try {
          // Create a new Transaction
          const sessionRate = await context.prisma.mmkLastSessionRate.findFirst(
            {
              where: {
                currencyId: args.currencyId,
                tenorId: args.tenorId,
                sessionId: args.sessionId,
              },
            },
          )

          if (!sessionRate) {
            return new GraphQLError(
              'Session rate not found. Please check the provided inputs.',
            )
          }

          // Create a new Transaction
          let loan = null
          let deposit = null

          const best = await context.prisma.mmkTeamBestMarketRate.findMany({
            where: {
              sessionId: args.sessionId,
              currencyId: args.currencyId,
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
              type: args.type,
              sessionMmkRateId: sessionRate.id, // Use the sessionRateId obtained from the previous step
              bestMmkRateLoanId: loan?.bestMmkId,
              bestMmkRateDepositId: deposit?.bestMmkId,
            },
          })

          // Use Prisma to create a new MmkCorporate record
          const createdMmkCorporate = await context.prisma.mmkCorporate.create({
            data: {
              amount: args.amount,
              finished: false,
              tenorId: args.tenorId,
              transactionId: transaction.id,
            },
          })

          const createdMmk = await context.prisma.mmkBestDealers.findUnique({
            where: {
              id: createdMmkCorporate.id,
            },
          })

          if (!createdMmk) {
            return new GraphQLError(
              'Failed to fetch the created MMK corporate record.',
            )
          }

          context.pubsub.publish('MMK_CORPORATE', {
            data: createdMmk,
            id: 0,
          })

          const delayInMilliseconds = 60000 // 60 seconds

          setTimeout(async () => {
            try {
              // Update the "finished" field to true after the delay
              await context.prisma.mmkCorporate.update({
                where: {
                  id: createdMmkCorporate.id,
                },
                data: { finished: true },
              })

              const blotter = await context.prisma.mmkBlotter.findUnique({
                where: {
                  id: createdMmkCorporate.transactionId,
                },
              })
              context.pubsub.publish('MMK_CORPORATE', {
                data: {
                  ...createdMmk,
                  finished: true,
                },
                id: 0,
              })
              if (blotter) {
                context.pubsub.publish('MMK_BLOTTER', {
                  data: blotter,
                  senderId: blotter.recipientId,
                })
                context.pubsub.publish('ADMIN_BLOTTER', {
                  data: { ...blotter, marketType: 3 },
                })
                await updateMmkScore({
                  prisma: context.prisma,
                  usersId: [
                    {
                      id: blotter.recipientId,
                      type: blotter.action,
                    },
                  ],
                  price: blotter.action ? blotter.deposit : blotter.loan,
                  amount: blotter.amount,
                  currencyId: blotter.currencyId,
                  tenorId: blotter.tenorId,
                  market: 1,
                })
                context.pubsub.publish('SPOT_BLOTTER', {
                  data: blotter,
                  senderId: blotter.recipientId,
                })
                let mmkPositionByTeam =
                  await context.prisma.mmkPositionByTeam.findMany({
                    where: {
                      currencyId: blotter.currencyId,
                      tenorId: blotter.tenorId,
                      sessionId: blotter.sessionId,
                      OR: [
                        { teamId: blotter.recipientTeamId },
                        { teamId: blotter.senderTeamId },
                      ],
                    },
                  })

                await context.pubsub.publish('MMK_POSITION', {
                  data: mmkPositionByTeam,
                })
              }
            } catch (error) {
              console.error('Error during timeout update process:', error)
            }
          }, delayInMilliseconds)

          return createdMmk
        } catch (error) {
          console.error('Error during timeout update process:', error)
          return new GraphQLError(
            'An unexpected error occurred while creating the MMK corporate record.',
          )
        }
      },
    })

    /**
     * Creates a new deal for a corporate mmk transaction.
     *
     * @param {float} price - The price of the deal.
     * @param {int} corporateId - The ID of the corporate mmk transaction.
     *
     * @returns {MmkCorporateDeal} The newly created corporate mmk deal.
     * @memberOf CorporateMmkMutation
     * @name addCorporateDealMmk
     * @function
     */
    t.field('addMmkCorporateDeal', {
      type: 'MmkBestDealers', // Assuming you have a MmkCorporateDeal object type defined
      args: {
        price: nonNull(floatArg()),
        corporateId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        try {
          // fetch the dealerId
          const dealerId = getUserTeamId(context)

          // Validate dealerId
          if (!dealerId) {
            return new GraphQLError(
              'Dealer ID could not be determined. Please check your session.',
            )
          }

          // Use Prisma to query the MmkCorporate record with the provided corporateId
          const mmkCorporate = await context.prisma.mmkCorporate.findUnique({
            where: {
              id: args.corporateId,
            },
          })
          if (!mmkCorporate) {
            return new GraphQLError(
              `Corporate record with ID ${args.corporateId} not found.`,
            )
          }
          if (mmkCorporate.finished) {
            // Return a new GraphQLError to create a GraphQL error
            return new GraphQLError('This Corporate is finished')
          }

          // Use Prisma to create a new MmkCorporateDeal record
          const newDeal = await context.prisma.mmkCorporateDeal.create({
            data: {
              price: args.price,
              dealerId: dealerId,
              corporateId: args.corporateId,
            },
          })

          if (!newDeal) {
            return new GraphQLError('Failed to create a new corporate deal.')
          }

          const createdMmk = await context.prisma.mmkBestDealers.findFirst({
            where: {
              id: args.corporateId,
            },
          })

          const data = await context.prisma.mmkBlotter.findFirst({
            where: {
              id: createdMmk.transactionId,
            },
          })

          if (!data) {
            return new GraphQLError('Failed to fetch related blotter data.')
          }

          context.pubsub.publish('ADMIN_CALLS', {
            data: { ...data, marketType: 3 },
          })

          if (createdMmk.dealerId == dealerId) {
            context.pubsub.publish('MMK_CORPORATE', {
              data: createdMmk,
              id: dealerId,
            })
          }

          return createdMmk
        } catch (error) {
          console.error('Error in addMmkCorporateDeal:', error)
          return new GraphQLError('An unexpected error occurred.')
        }
      },
    })
  },
})

module.exports = {
  CorporateMutation,
  corporateQuery,
}
