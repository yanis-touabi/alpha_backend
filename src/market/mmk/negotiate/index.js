const { extendType, intArg, booleanArg, floatArg, nonNull } = require('nexus')
const { prisma } = require('../../../context.js')
const { GraphQLError } = require('graphql')
const { getSession, getUserTeamId } = require('../../../utils/index.js')
const { updateMmkScore } = require('../../../utils/types.js')

/**
 * @namespace NegotiateMmkQuery
 */

const NegotiateMmkQuery = extendType({
  type: 'Query',
  definition(t) {
    /**
     * Retrieves a list of completed Negotiate Mmk transactions for a specific team.
     * @param {boolean} transactionType - The type of transaction to filter (optional).
     * @returns {BlotterMmk[]} List of completed Negotiate Mmk transactions.
     * @throws {GraphQLError} Throws an error if the user session is invalid.
     * @memberOf NegotiateMmkQuery
     * @name loadTeamNegotiateMmk
     * @function
     */
    t.list.field('loadTeamNegotiateMmk', {
      type: 'NegotiateMmk',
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

          loadNegotiateMmk = await context.prisma.teamNegotiateMmk.findMany({
            where: {
              OR: [
                {
                  senderTeamId: userTeam.teamId,
                  deposit: 0,
                  loan: 0,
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

          return loadNegotiateMmk
        } catch (error) {
          console.error('Error in loadTeamNegotiateMmk:', error)
          throw new GraphQLError('error in loading negotiate mmk')
        }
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
     * @param {float} amount - The amount for the negotiated MMK transaction.
     * @param {int} recipientId - The ID of the recipient.
     * @param {int} senderId - The ID of the sender.
     * @param {int} tenorId - The ID of the tenor.
     * @param {int} sessionCurrencyId - The ID of the session currency.
     * @param {boolean} type - The type of the transaction (true for sell, false for buy).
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
        try {
          session = getSession(context)
          if (!session) {
            return new GraphQLError('Session not found')
          }
          recipientId = getUserTeamId(context)
          if (!recipientId) {
            return new GraphQLError('Invalid Token')
          }
          senderId = args.senderId

          const sessionRate = await context.prisma.mmkLastSessionRate.findFirst(
            {
              where: {
                currencyId: args.currencyId,
                sessionId: session.id,
              },
            },
          )

          if (!sessionRate) {
            // Return a new GraphQLError to create a GraphQL error
            return new GraphQLError('SessionRate element not found')
          }

          let loan = null
          let deposit = null
          const best = await context.prisma.mmkTeamBestMarketRate.findMany({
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
            try {
              const isdealaccepted =
                await context.prisma.negotiateMmk.findUnique({
                  where: {
                    id: createdNegotiateMmk.id,
                  },
                })
              if (isdealaccepted.loan == 0 && isdealaccepted.deposit == 0) {
                const rate =
                  await context.prisma.mmkTeamLastQuotation.findFirst({
                    where: {
                      tenorId: args.tenorId,
                      userTeamId: senderId,
                      currencyId: args.currencyId,
                    },
                    select: {
                      deposit: true,
                      loan: true,
                    },
                  })

                if (!rate) {
                  return new GraphQLError('Rate element not found')
                }

                const newNego = await context.prisma.negotiateMmk.update({
                  data: {
                    deposit: rate.deposit,
                    loan: rate.loan,
                  },
                  where: {
                    id: isdealaccepted.id,
                  },
                })
                const delayInMilliseconds = 180000 // 180 seconds

                // hna ndiro une minute, if he don't accept we set the trasaction status to finish
                setTimeout(async () => {
                  try {
                    // Update the negotiation with finished: true
                    const updatedNegotiation =
                      await context.prisma.negotiateMmk.update({
                        where: {
                          id: newNego.id,
                        },
                        data: {
                          finished: true,
                        },
                      })
                    context.pubsub.publish('MMK_NEGOTIATE', {
                      data: updatedNegotiation,
                      id: updatedNegotiation.recipientId,
                    })
                  } catch (error) {
                    console.error('Error finalizing negotiation:', error)
                  }
                }, delayInMilliseconds)

                context.pubsub.publish('MMK_NEGOTIATE', {
                  data: newNego,
                  id: createdNegotiateMmk.recipientId,
                })
              }
            } catch (error) {
              console.error('Error in delayed negotiation handling:', error)
              return new GraphQLError('Error in delayed negotiation handling')
            }
          }, 60000)

          return createdNegotiateMmk
        } catch (error) {
          console.error(
            'Error creating negotiation or transaction failed to pass:',
            error,
          )
          return new GraphQLError('Error creating negotiation or transaction')
        }
      },
    })

    /**
     * Set the deposit and loan values for a negotiated MMK transaction.
     * @param {int} id - The ID of the negotiation to update.
     * @param {float} deposit - The deposit amount for the negotiation.
     * @param {float} loan - The loan amount for the negotiation.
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
        try {
          // Validate input arguments
          if (args.deposit <= 0 || args.loan <= 0) {
            return new GraphQLError(
              'Deposit and Loan values must be positive numbers.',
            )
          }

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

          let updatedNegotiation

          if (
            existingNegotiation.deposit == 0 &&
            existingNegotiation.loan == 0
          ) {
            // Update the negotiation with finished: true
            updatedNegotiation = await context.prisma.negotiateMmk.update({
              where: {
                id: args.id,
              },
              data: {
                deposit: args.deposit,
                loan: args.loan,
              },
            })

            context.pubsub.publish('MMK_NEGOTIATE', {
              data: updatedNegotiation,
              id: updatedNegotiation.recipientId,
            })
          }
          const delayInMilliseconds = 180000 // 60 seconds

          // hna ndiro une minute, if he don't accept we set the trasaction status to finish
          setTimeout(async () => {
            try {
              // Check if the negotiation is still pending
              const stillPendingNegotiation =
                await context.prisma.negotiateMmk.findUnique({
                  where: {
                    id: args.id,
                  },
                })

              // If the negotiation is still not finished, update it
              if (
                stillPendingNegotiation &&
                !stillPendingNegotiation.finished
              ) {
                // Update the negotiation with finished: true
                const updatedNegotiation =
                  await context.prisma.negotiateMmk.update({
                    where: {
                      id: args.id,
                    },
                    data: {
                      finished: true,
                    },
                  })
                context.pubsub.publish('MMK_NEGOTIATE', {
                  data: updatedNegotiation,
                  id: updatedNegotiation.recipientId,
                })
              }
            } catch (error) {
              console.error('Error finalizing negotiation:', error)
              return new GraphQLError('Error finalizing negotiation')
            }
          }, delayInMilliseconds)

          return updatedNegotiation ? updatedNegotiation : existingNegotiation
        } catch (error) {
          console.error(
            'Error updating negotiation or transaction failed to pass:',
            error,
          )
          return new GraphQLError('Error updating negotiation or transaction')
        }
      },
    })

    /**
     * Accept a negotiated MMK transaction.
     * @param {int} id - The ID of the negotiation to update.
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
        try {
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

          try {
            // set a publish function here
            context.pubsub.publish('MMK_BLOTTER', {
              data: MmkBlotter,
              senderId: MmkBlotter.senderId,
            })

            context.pubsub.publish('ADMIN_BLOTTER', {
              data: { ...MmkBlotter, marketType: 3 },
            })
          } catch (error) {
            console.error(
              'Error updating negotiation or transaction failed to pass:',
              error,
            )
          }

          try {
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
          } catch (error) {
            console.error(
              'Error updating negotiation or transaction failed to pass:',
              error,
            )
          }

          try {
            let mmkPositionByTeam =
              await context.prisma.mmkPositionByTeam.findMany({
                where: {
                  currencyId: MmkBlotter.currencyId,
                  tenorId: MmkBlotter.tenorId,
                  sessionId: MmkBlotter.sessionId,
                  OR: [
                    { teamId: MmkBlotter.recipientTeamId },
                    { teamId: MmkBlotter.senderTeamId },
                  ],
                },
              })
            await context.pubsub.publish('MMK_POSITION', {
              data: mmkPositionByTeam,
            })
          } catch (error) {
            console.error('Error publishing MMK_POSITION:', error)
            return new GraphQLError('Error publishing MMK_POSITION')
          }

          return MmkBlotter
        } catch (error) {
          console.error('Error in acceptNegotiateMmk resolver:', error)
          return new GraphQLError('Error in acceptNegotiateMmk resolver')
        }
      },
    })
  },
})

module.exports = {
  NegotiateMmkMutation,
  NegotiateMmkQuery,
}
