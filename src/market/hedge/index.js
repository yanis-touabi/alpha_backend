const { extendType, arg, list } = require('nexus')
const { prisma } = require('../../context.js')
const { GraphQLError, graphql } = require('graphql')
const { getUserTeamId } = require('../../utils/index.js')
const { updateSpotScore, updateMmkScore } = require('../../utils/types.js')

/**
 * @namespace HedgedQuery
 */

HedgedQuery = extendType({
  type: 'Query',
  definition(t) {
    /**
     * Represents the loadHedge field in GraphQL.
     *
     * @typedef {object} LoadHedgeField
     * @returns {Array.<FwdBlotterHedge>} - List of FwdBlotterHedge records.
     * @memberOf HedgedQuery
     * @name loadHedge
     * @function
     */
    t.list.field('loadHedge', {
      type: 'FwdBlotter',
      resolve: async (_, args, context) => {
        // get the userSeesionId of the user
        const userTeamId = getUserTeamId(context)
        if (!userTeamId) {
          return new GraphQLError('invalid Token')
        }
        const loadHedge = await context.prisma.fwdHedged.findMany({
          where: {
            recipientId: userTeamId,
            isHedged: false,
          },
          orderBy: {
            id: 'desc',
          },
        })

        return loadHedge
      },
    })

    /**
     * Returns a list of SpotBlotter records that are not yet hedged.
     *
     * @typedef {object} LoadSpotHedgeField
     * @returns {Array.<SpotBlotter>} - List of SpotBlotter records.
     * @memberOf HedgedQuery
     * @name loadSpotHedge
     * @function
     */
    t.list.field('loadSpotHedge', {
      type: 'SpotBlotter',
      resolve: async (_, args, context) => {
        // get the userSeesionId of the user
        const userTeamId = getUserTeamId(context)
        if (!userTeamId) {
          return new GraphQLError('invalid Token')
        }

        const loadSpotHedge = await context.prisma.spotBlotter.findMany({
          where: {
            OR: [{ recipientId: userTeamId }, { senderId: userTeamId }],
            market: 'HEDGED',
          },
          orderBy: {
            id: 'desc',
          },
        })

        return loadSpotHedge
      },
    })

    /**
     * Represents the loadMmkHedge field in GraphQL.
     * This function is used to load all Mmk Blotter records
     * associated with the user's session in the HEDGED market.
     *
     * @typedef {object} LoadMmkHedgeField
     * @returns {Array.<MmkBlotter>} - List of MmkBlotter records.
     * @memberOf HedgedQuery
     * @name loadMmkHedge
     * @function
     */
    t.list.field('loadMmkHedge', {
      type: 'MmkBlotter',
      resolve: async (_, args, context) => {
        // get the userSeesionId of the user
        const userTeamId = getUserTeamId(context)
        if (!userTeamId) {
          return new GraphQLError('invalid Token')
        }

        const loadMmkHedge = await context.prisma.mmkBlotter.findMany({
          where: {
            OR: [{ recipientId: userTeamId }, { senderId: userTeamId }],
            OR: [{ market: 'HEDGED_DEPOSIT' }, { market: 'HEDGED_LOAN' }],
          },
          orderBy: {
            id: 'desc',
          },
        })

        return loadMmkHedge
      },
    })

    // t.field('bestSpotRate', {
    //   type: 'SpotRate',
    //   args: {
    //     currencyId: nonNull(intArg()),
    //   },
    //   resolve: async (_, args, context) => {
    //     // get the userSeesionId of the user
    //     const userTeamId = getUserTeamId(context)
    //     if (!userTeamId) {
    //       return new GraphQLError('invalid Token')
    //     }

    //     // query the best spot rate from the database
    //     const bestSpotRate = await context.prisma.BestMarketRate.findFirst({
    //       where: {
    //         currencyId: args.currencyId,
    //         userTeamId: userTeamId,
    //       },
    //     })

    //     return bestSpotRate
    //   },
    // })

    // t.list.field('loadBestMmkTransactions', {
    //   type: 'MmkBestMarketRate',
    //   args: {
    //     currencyId: nonNull(intArg()),
    //   },
    //   resolve: async (_, args, context) => {
    //     const session = getSession(context)
    //     if (!session) {
    //       return new GraphQLError('invalid Token')
    //     }
    //     return context.prisma.BestMmkRateView.findMany({
    //       where: {
    //         sessionId: session.id,
    //         currencyId: args.currencyId,
    //       },
    //     })
    //   },
    // })
  },
})

/**
 * @namespace HedgedMutation
 */

// ********************************* HEDGE MUTATIONS **************************************** //

const HedgedMutation = extendType({
  type: 'Mutation',
  definition(t) {
    // Begin Code

    /**
     * Represents the addFwdHedge field in GraphQL.
     * This function creates a new hedged record in the database.
     *
     * @typedef {object} AddFwdHedgeField
     * @param {TableFieldsInput} data - The data for the new hedged record.
     * @param {number} transactionId - The ID of the transaction to hedge.
     * @param {boolean} type - The type of action to hedge (true for deposit, false for loan).
     * @returns {Hedged} - The newly created hedged record.
     * @memberOf HedgedMutation
     * @name addFwdHedge
     * @function
     */
    t.field('addFwdHedge', {
      type: 'Hedged',
      args: { data: arg({ type: 'HedgeValue' }) },
      resolve: async (_, args, context) => {
        args = args.data
        // get details about the transaction from the blotter
        const blotter = await context.prisma.fwdBlotter.findUnique({
          where: {
            id: args.transactionId,
          },
        })

        const session = await context.prisma.session.findUnique({
          where: {
            id: blotter.sessionId,
          },
        })

        // get the fairValue
        const fairValue = await context.prisma.fairValue.findFirst({
          where: {
            sessionCurrencyId: blotter.sessionCurrencyId,
            sessionId: blotter.sessionId,
          },
        })

        if (!fairValue) {
          return new GraphQLError('you cant do this transaction')
        }
        // initializa the value
        let value = {
          transactionId: args.transactionId,
        }

        let item = args.data
        let type = args.type

        if (blotter.action == args.type) {
          value.userTeamId = blotter.recipientId
        } else {
          value.userTeamId = blotter.senderId
          type = !args.type
        }

        const HedgedRecipient = await context.prisma.hedged.findUnique({
          where: {
            userTeamId_transactionId: {
              transactionId: args.transactionId,
              userTeamId: value.userTeamId,
            },
          },
        })

        var spotTransaction
        var mmkDepositTransaction
        var mmkLoanTransaction
        var insertionErrors = []

        // get best for each market qnd take into qccount the number of required queries
        // check spot
        if (item.isSpot && !HedgedRecipient?.spotTransactionId) {
          const sessionRate =
            await context.prisma.spotLastSessionRate.findFirst({
              where: {
                sessionCurrencyId: blotter.sessionCurrencyId,
                sessionId: blotter.sessionId,
              },
            })

          if (fairValue.spotAskId && fairValue.spotBidId) {
            spotTransaction = await context.prisma.spotTransaction.create({
              data: {
                type: !type,
                sessionRateId: sessionRate.id,
                bestSpotRateAskId: fairValue.spotAskId,
                bestSpotRateBidId: fairValue.spotBidId,
              },
            })

            value.spotTransactionId = spotTransaction.id
          }
        }
        let sessionMmkRate
        if (item.isLoan || item.isDeposit) {
          sessionMmkRate = await context.prisma.mmkLastSessionRate.findFirst({
            where: {
              currencyId: blotter.currencyId,
              sessionId: blotter.sessionId,
              tenorId: fairValue.tenorId,
            },
          })
        }

        if (item.isDeposit && !HedgedRecipient?.mmkTransactionDepositId) {
          if (fairValue.cvDepositId && fairValue.vLoanId) {
            mmkDepositTransaction = await context.prisma.mmkTransaction.create({
              data: {
                type: true,
                sessionMmkRateId: sessionMmkRate?.id,
                bestMmkRateDepositId: fairValue.vDepositId,
                bestMmkRateLoanId: fairValue.cvLoanId,
              },
            })

            value.mmkTransactionDepositId = mmkDepositTransaction.id
          }
        }

        if (item.isLoan && !HedgedRecipient?.mmkTransactionLoanId) {
          if (fairValue.cvDepositId && fairValue.vLoanId) {
            mmkLoanTransaction = await context.prisma.mmkTransaction.create({
              data: {
                type: false,
                sessionMmkRateId: sessionMmkRate.id,
                bestMmkRateDepositId: fairValue.cvDepositId,
                bestMmkRateLoanId: fairValue.vLoanId,
              },
            })
            value.mmkTransactionLoanId = mmkLoanTransaction.id
          }
        }

        let value_for_creation = { ...value, pnlStatic: [] }

        // insert new field into hedged table
        const newHedged = await context.prisma.hedged.upsert({
          where: {
            userTeamId_transactionId: {
              transactionId: value.transactionId,
              userTeamId: value.userTeamId,
            },
          },
          update: { ...value },
          create: { ...value_for_creation },
        })

        // manage subscriptions
        if (
          item.isSpot &&
          HedgedRecipient?.spotTransactionId !== newHedged?.spotTransactionId
        ) {
          let spotBlotter = await context.prisma.spotBlotter.findUnique({
            where: {
              id: spotTransaction.id,
            },
          })

          let pnl = await updateSpotScore({
            prisma: context.prisma,
            usersId: [
              {
                id: spotBlotter.senderId,
                type: !spotBlotter.action,
              },
              {
                id: spotBlotter.recipientId,
                type: spotBlotter.action,
              },
            ],
            recipientId: spotBlotter.recipientId,
            senderId: spotBlotter.senderId,
            price: spotBlotter.action ? spotBlotter.sell : spotBlotter.buy,
            amount: spotBlotter.amount,
            sessionCurrencyId: spotBlotter.sessionCurrencyId,
            defaultCurrencyId: session.defaultCurrencyId,
            market: 1,
          })

          await context.prisma.hedged.update({
            where: {
              userTeamId_transactionId: {
                transactionId: value.transactionId,
                userTeamId: value.userTeamId,
              },
            },
            data: {
              pnlStatic: pnl,
            },
          })

          spotBlotter = await context.prisma.spotBlotter.findUnique({
            where: {
              id: spotTransaction.id,
            },
          })

          context.pubsub.publish('SPOT_BLOTTER', {
            data: spotBlotter,
            senderId: spotBlotter.senderId,
          })
        }

        if (
          item.isDeposit &&
          HedgedRecipient?.mmkTransactionDepositId !==
            newHedged?.mmkTransactionDepositId
        ) {
          const mmkBlotterDeposit = await context.prisma.mmkBlotter.findUnique({
            where: {
              id: mmkDepositTransaction.id,
            },
          })

          context.pubsub.publish('MMK_BLOTTER', {
            data: mmkBlotterDeposit,
            senderId: mmkBlotterDeposit.senderId,
          })
          await updateMmkScore({
            prisma: context.prisma,
            usersId: [
              {
                id: mmkBlotterDeposit.senderId,
                type: !mmkBlotterDeposit.action,
              },
              {
                id: mmkBlotterDeposit.recipientId,
                type: mmkBlotterDeposit.action,
              },
            ],
            price: mmkBlotterDeposit.action
              ? mmkBlotterDeposit.deposit
              : mmkBlotterDeposit.loan,
            amount: mmkBlotterDeposit.amount,
            currencyId: mmkBlotterDeposit.currencyId,
            tenorId: mmkBlotterDeposit.tenorId,
            market: 1,
          })
        }
        if (
          item.isLoan &&
          HedgedRecipient?.mmkTransactionLoanId !==
            newHedged?.mmkTransactionLoanId
        ) {
          const mmkBlotterLoan = await context.prisma.mmkBlotter.findUnique({
            where: {
              id: mmkLoanTransaction.id,
            },
          })

          context.pubsub.publish('MMK_BLOTTER', {
            data: mmkBlotterLoan,
            senderId: mmkBlotterLoan.senderId,
          })
          await updateMmkScore({
            prisma: context.prisma,
            usersId: [
              {
                id: mmkBlotterLoan.senderId,
                type: !mmkBlotterLoan.action,
              },
              {
                id: mmkBlotterLoan.recipientId,
                type: mmkBlotterLoan.action,
              },
            ],
            price: mmkBlotterLoan.action
              ? mmkBlotterLoan.deposit
              : mmkBlotterLoan.loan,
            amount: mmkBlotterLoan.amount,
            currencyId: mmkBlotterLoan.currencyId,
            tenorId: mmkBlotterLoan.tenorId,
            market: 1,
          })
        }

        return newHedged
      },
    })

    /**
     * Adds multiple hedged records for a list of Forward transactions.
     *
     * @typedef {object} AddManyFwdHedgeField
     * @param {Array.<TableFieldsInput>} data - The array of data for the new hedged records.
     * @param {Array.<number>} transactionIds - The array of transaction IDs to hedge.
     * @param {boolean} type - The type of action to hedge (true for deposit, false for loan).
     * @returns {Array.<Hedged>} - The array of newly created hedged records.
     * @memberOf HedgedMutation
     * @name addManyFwdHedge
     * @function
     */
    t.list.field('addManyFwdHedge', {
      type: 'Hedged',
      args: {
        data: arg({ type: list('HedgeValue') }),
      },
      resolve: async (_, args, context) => {
        args = args.data.map((obj) => {
          return {
            ...obj.data,
            transactionId: obj.transactionId,
            type: obj.type,
          }
        })

        const newHedgedRecords = []
        const spotBlotters = []
        const mmkBlotters = []
        for (let i = 0; i < args.length; i++) {
          const transactionId = args[i].transactionId
          let type = args[i].type
          const isSpot = args[i].isSpot
          const isLoan = args[i].isLoan
          const isDeposit = args[i].isDeposit

          var spotTransaction
          var mmkDepositTransaction
          var mmkLoanTransaction

          // get details about the transaction from the blotter
          const blotter = await context.prisma.fwdBlotter.findUnique({
            where: {
              id: transactionId,
            },
          })

          const session = await context.prisma.session.findUnique({
            where: {
              id: blotter.sessionId,
            },
          })

          // get the fairValue
          const fairValue = await context.prisma.fairValue.findFirst({
            where: {
              sessionCurrencyId: blotter.sessionCurrencyId,
              sessionId: blotter.sessionId,
            },
          })
          if (!fairValue) {
            return new GraphQLError('you cant do this transaction')
          }
          let value = {
            transactionId: transactionId,
          }

          if (blotter.action == type) {
            value.userTeamId = blotter.recipientId
          } else {
            value.userTeamId = blotter.senderId
            type = !type
          }

          const HedgedRecipient = await context.prisma.hedged.findUnique({
            where: {
              userTeamId_transactionId: {
                transactionId: transactionId,
                userTeamId: value.userTeamId,
              },
            },
          })

          if (isSpot && !HedgedRecipient?.spotTransactionId) {
            const sessionRate =
              await context.prisma.spotLastSessionRate.findFirst({
                where: {
                  sessionCurrencyId: blotter.sessionCurrencyId,
                  sessionId: blotter.sessionId,
                },
              })
            spotTransaction = await context.prisma.spotTransaction.create({
              data: {
                type: !type,
                sessionRateId: sessionRate.id,
                bestSpotRateAskId: fairValue.spotAskId,
                bestSpotRateBidId: fairValue.spotBidId,
              },
            })

            value.spotTransactionId = spotTransaction.id
          }

          let sessionMmkRate
          if (isLoan || isDeposit) {
            sessionMmkRate = await context.prisma.mmkLastSessionRate.findFirst({
              where: {
                currencyId: blotter.currencyId,
                sessionId: blotter.sessionId,
                tenorId: fairValue.tenorId,
              },
            })
          }

          if (isDeposit && !HedgedRecipient?.mmkTransactionDepositId) {
            mmkDepositTransaction = await context.prisma.mmkTransaction.create({
              data: {
                type: true,
                sessionMmkRateId: sessionMmkRate?.id,
                bestMmkRateDepositId: fairValue.vDepositId,
                bestMmkRateLoanId: fairValue.cvLoanId,
              },
            })

            value.mmkTransactionDepositId = mmkDepositTransaction.id
          }

          if (isLoan && !HedgedRecipient?.mmkTransactionLoanId) {
            mmkLoanTransaction = await context.prisma.mmkTransaction.create({
              data: {
                type: false,
                sessionMmkRateId: sessionMmkRate.id,
                bestMmkRateDepositId: fairValue.cvDepositId,
                bestMmkRateLoanId: fairValue.vLoanId,
              },
            })
            value.mmkTransactionLoanId = mmkLoanTransaction.id
          }

          let value_for_creation = { ...value, pnlStatic: [] }

          // insert new field into hedged table
          const newHedged = await context.prisma.hedged.upsert({
            where: {
              userTeamId_transactionId: {
                transactionId: value.transactionId,
                userTeamId: value.userTeamId,
              },
            },
            update: { ...value },
            create: { ...value_for_creation },
          })

          newHedgedRecords.push(newHedged)

          // manage subscriptions
          if (
            isSpot &&
            HedgedRecipient?.spotTransactionId !== newHedged?.spotTransactionId
          ) {
            let spotBlotter = await context.prisma.spotBlotter.findUnique({
              where: {
                id: spotTransaction?.id,
              },
            })
            let pnl = await updateSpotScore({
              prisma: context.prisma,
              usersId: [
                {
                  id: spotBlotter.senderId,
                  type: !spotBlotter.action,
                },
                {
                  id: spotBlotter.recipientId,
                  type: spotBlotter.action,
                },
              ],
              recipientId: spotBlotter.recipientId,
              senderId: spotBlotter.senderId,
              price: spotBlotter.action ? spotBlotter.sell : spotBlotter.buy,
              amount: spotBlotter.amount,
              sessionCurrencyId: spotBlotter.sessionCurrencyId,
              defaultCurrencyId: session.defaultCurrencyId,
              market: 1,
            })
            await context.prisma.hedged.update({
              where: {
                userTeamId_transactionId: {
                  transactionId: value.transactionId,
                  userTeamId: value.userTeamId,
                },
              },
              data: {
                pnlStatic: pnl,
              },
            })

            spotBlotter = await context.prisma.spotBlotter.findUnique({
              where: {
                id: spotTransaction.id,
              },
            })

            context.pubsub.publish('SPOT_BLOTTER', {
              data: spotBlotter,
              senderId: spotBlotter.senderId,
            })
          }
          if (
            isDeposit &&
            HedgedRecipient?.mmkTransactionDepositId !==
              newHedged?.mmkTransactionDepositId
          ) {
            const mmkBlotterDeposit =
              await context.prisma.mmkBlotter.findUnique({
                where: {
                  id: mmkDepositTransaction?.id,
                  market: 'HEDGED_DEPOSIT',
                },
              })
            await updateMmkScore({
              prisma: context.prisma,
              usersId: [
                {
                  id: mmkBlotterDeposit.senderId,
                  type: !mmkBlotterDeposit.action,
                },
                {
                  id: mmkBlotterDeposit.recipientId,
                  type: mmkBlotterDeposit.action,
                },
              ],
              price: mmkBlotterDeposit.action
                ? mmkBlotterDeposit.deposit
                : mmkBlotterDeposit.loan,
              amount: mmkBlotterDeposit.amount,
              currencyId: mmkBlotterDeposit.currencyId,
              tenorId: mmkBlotterDeposit.tenorId,
              market: 1,
            })
            mmkBlotters.push(mmkBlotterDeposit)
          }
          if (
            isLoan &&
            HedgedRecipient?.mmkTransactionLoanId !==
              newHedged?.mmkTransactionLoanId
          ) {
            const mmkBlotterLoan = await context.prisma.mmkBlotter.findUnique({
              where: {
                id: mmkLoanTransaction?.id,
                market: 'HEDGED_LOAN',
              },
            })
            mmkBlotters.push(mmkBlotterLoan)
            await updateMmkScore({
              prisma: context.prisma,
              usersId: [
                {
                  id: mmkBlotterLoan.senderId,
                  type: !mmkBlotterLoan.action,
                },
                {
                  id: mmkBlotterLoan.recipientId,
                  type: mmkBlotterLoan.action,
                },
              ],
              price: mmkBlotterLoan.action
                ? mmkBlotterLoan.deposit
                : mmkBlotterLoan.loan,
              amount: mmkBlotterLoan.amount,
              currencyId: mmkBlotterLoan.currencyId,
              tenorId: mmkBlotterLoan.tenorId,
              market: 1,
            })
          }

          context.pubsub.publish('LIST_SPOT_BLOTTER', {
            data: spotBlotters,
          })

          context.pubsub.publish('LIST_MMK_BLOTTER', {
            data: mmkBlotters,
          })
        }

        return newHedgedRecords
      },
    })

    // End Code
  },
})

module.exports = {
  HedgedQuery,
  HedgedMutation,
}
