const {
  extendType,
  intArg,
  booleanArg,
  floatArg,
  nonNull,
  arg,
} = require('nexus')
const { getUserSessionId, getSession } = require('../../utils/index.js')
const { GraphQLError } = require('graphql')

/**
 * @namespace Rates
 */

const FwdRatesQuery = extendType({
  type: 'Query',
  definition(t) {
    /**
     * FwdRates query to load FwdRates based on Currency.
     * @param {int} args.currencyId - The ID of the currency.
     * @param {page} args.page - The page number.
     * @param {pageSize} args.pageSize - The page size.
     * @returns {FwdRates[]} The list of FwdRates.
     * @memberOf Rates
     * @name loadFwdRates
     * @function
     */
    t.list.field('loadFwdRates', {
      type: 'FwdRatesView',
      args: {
        currencyId: nonNull(intArg()),
        page: intArg(),
        pageSize: intArg(),
      },
      resolve: async (_, args, context) => {
        // const session = getSession(context)
        // if (!session) {
        //   return new GraphQLError('invalid Token')
        // }
        const session = { id: 1 }
        const { currencyId, page = 1, pageSize = 10 } = args
        const skip = (page - 1) * pageSize

        const fwdRates = await context.prisma.FwdRatesView.findMany({
          where: {
            currencyId: currencyId,
            sessionId: session.id,
          },
          skip,
          take: pageSize,
        })
        return fwdRates
      },
    })
    /**
     * Represents the loadBestFwdRates field in GraphQL.
     * @typedef {object} LoadBestFwdRatesField
     * @property {object} args - The arguments for the loadBestFwdRates GraphQL field.
     * @property {number} args.currencyId - The currency ID for filtering the BestFwdRatesView entities (non-null).
     * @property {number} args.tenorId - The tenor ID for filtering the BestFwdRatesView entities (non-null).
     * @property {boolean} args.type - The type argument for filtering the BestFwdRatesView entities (nullable).
     * @returns {Array.<BestFwdRatesView>} - List of BestFwdRatesView entities.
     * @memberOf Rates
     * @name loadBestFwdRates
     * @function
     */
    t.list.field('loadBestFwdRates', {
      type: 'BestFwdRatesView',
      resolve: (_, args, context) => {
        // const session = getSession(context)
        // if (!session) {
        //   return new GraphQLError('invalid Token')
        // }
        //! I set the sessionId to 1 to test the integration don't forget to change it
        const session = { id: 1 }
        return context.prisma.bestFwdRatesView.findMany({
          where: {
            sessionId: session.id,
          },
          orderBy: [
            {
              tenorId: 'asc',
            },
            {
              currencyId: 'asc',
            },
            {
              type: 'asc',
            },
          ],
        })
      },
    })

    /**
     * Represents the loadFairValue field in GraphQL.
     *
     * @typedef {object} LoadFairValueField
     * @property {object} args - The arguments for the loadFairValue GraphQL field.
     * @property {number} args.sessionId - The session ID for filtering FairValue records.
     * @property {number} args.currencyId - The currency ID for filtering FairValue records (non-null).
     * @property {number} args.tenorId - The tenor ID for filtering FairValue records (non-null).
     * @returns {Array.<MmkFairValue>} - List of FairValue records.
     * @memberOf Rates
     * @name loadFairValue
     * @function
     */
    t.list.field('loadFairValue', {
      type: 'MmkFairValue',
      args: {
        currencyId: nonNull(intArg()),
        // tenorId: nonNull(intArg()),
      },
      resolve: (_, args, context) => {
        const session = getSession(context)
        if (!session) {
          return new GraphQLError('invalid Token')
        }

        const loadFairValue = context.prisma.fairValue.findMany({
          where: {
            currencyId: args.currencyId,
            // tenorId: args.tenorId,
            sessionId: session.id,
          },
          orderBy: {
            tenorId: 'asc',
          },
        })
        return loadFairValue
      },
    })

    t.field('loadFairValueWithTenor', {
      type: 'MmkFairValue',
      args: {
        currencyId: nonNull(intArg()),
        tenorId: nonNull(intArg()),
      },
      resolve: (_, args, context) => {
        const session = getSession(context)
        if (!session) {
          return new GraphQLError('invalid Token')
        }

        const loadFairValue = context.prisma.fairValue.findFirst({
          where: {
            currencyId: args.currencyId,
            tenorId: args.tenorId,
            sessionId: session.id,
          },
          orderBy: {
            tenorId: 'asc',
          },
        })
        return loadFairValue
      },
    })

    /**
     * Represents the loadBlotterForward field in GraphQL.
     *
     * @typedef {object} LoadBlotterForwardField
     * @property {boolean} args.transactionType - The transaction type for filtering BlotterForward records (optional).
     * @returns {Array.<BlotterForward>} - List of BlotterForward records.
     * @memberOf Rates
     * @name loadBlotterForward
     * @function
     */
    t.list.field('loadBlotterForward', {
      type: 'BlotterForward',
      resolve: async (_, args, context) => {
        // get the userSeesionId of the user
        const userSessionId = getUserSessionId(context)
        if (!userSessionId) {
          return new GraphQLError('invalid Token')
        }

        const value = await context.prisma.BlotterForward.findMany({
          where: {
            OR: [
              {
                senderId: userSessionId,
              },
              {
                recipientId: userSessionId,
              },
            ],
            isHedged: false,
          },
          orderBy: {
            transactionId: 'desc',
          },
        })
        return value
      },
    })

    /**
     * Represents the loadLastFwdUserQuotation field in GraphQL.
     *
     * @typedef {object} LoadLastFwdUserQuotationField
     * @property {int} args.currencyId - The currency ID for filtering LastFwdUserQuotation records.
     * @returns {Array.<LastFwdUserQotation>} - List of LastFwdUserQotation records.
     * @memberOf Rates
     * @name loadLastFwdUserQuotation
     * @function
     */
    t.list.field('loadLastFwdUserQuotation', {
      type: 'LastFwdUserQotation',
      args: {
        currencyId: intArg(),
      },
      resolve: async (_, args, context) => {
        const userSessionId = getUserSessionId(context)

        if (!userSessionId) {
          return new GraphQLError('invalid Token')
        }

        const loadLastFwdUserQotation =
          await context.prisma.lastFwdUserQotation.findMany({
            where: {
              currencyId: args.currencyId,
              userSessionId: userSessionId,
            },
            orderBy: {
              tenorId: 'asc', // 'asc' for ascending order, 'desc' for descending order
            },
          })

        return loadLastFwdUserQotation
      },
    })

    /**
     * Represents the loadLastFwdQuotation field in GraphQL.
     *
     * @typedef {object} loadLastFwdQuotation
     * @property {int} args.currencyId - The currency ID for filtering LastFwdUserQuotation records.
     * @property {int} args.tenorId - The tenor ID for filtering LastFwdUserQuotation records.
     * @returns {Array.<loadLastFwdQuotation>} - List of loadLastFwdQuotation records.
     * @memberOf Rates
     * @name loadLastFwdQuotation
     * @function
     */
    t.list.field('loadLastFwdQuotation', {
      type: 'LastFwdUserQotation',
      args: {
        currencyId: nonNull(intArg()),
        tenorId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const userSessionId = getUserSessionId(context)
        if (!userSessionId) {
          return new GraphQLError('invalid Token')
        }
        const loadLastFwdUserQotation =
          await context.prisma.lastFwdUserQotation.findMany({
            where: {
              currencyId: args.currencyId,
              tenorId: args.tenorId,
              userSessionId: {
                not: userSessionId,
              },
            },
            orderBy: {
              tenorId: 'asc', // 'asc' for ascending order, 'desc' for descending order
            },
          })

        //console.log(loadLastFwdUserQotation)
        return loadLastFwdUserQotation
      },
    })

    /**
     * Represents the lastFwdUserQuotation field in GraphQL.
     *
     * @typedef {object} LastFwdUserQuotationField
     * @returns {Array.<LastFwdUserQotation>} - List of LastFwdUserQotation records.
     * @memberOf Rates
     * @name lastFwdUserQuotation
     * @function
     */
    t.list.field('lastFwdUserQuotation', {
      type: 'LastFwdUserQotation',
      args: {
        userSessionId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        if (!args.userSessionId) {
          return new GraphQLError('invalid Token')
        }

        const loadLastFwdUserQotation =
          await context.prisma.lastFwdUserQotation.findMany({
            where: {
              userSessionId: args.userSessionId,
            },
          })

        return loadLastFwdUserQotation
      },
    })
  },
})

const FwdRatesMutation = extendType({
  type: 'Mutation',
  definition(t) {
    /**
     * Mutation to add a new FwdRates.
     *
     * @param {Object} args - Input arguments for adding FwdRates.
     * @param {float} args.spotValueBuy - The bid amount of the FwdRates.
     * @param {float} args.spotValueSell - The ask amount of the FwdRates.
     * @param {float} args.mmkRateDepositValue - The deposit value for MmkUserRates value.
     * @param {float} args.mmkRateLoanValue - The loan value for MmkUserRates value.
     * @param {float} args.mmkRateDepositCv - The counter value for deposit in MmkUserRates counter value.
     * @param {float} args.mmkRateLoanCv - The counter value for loan in MmkUserRates counter value.
     * @param {int} args.tenorId - The tenorId of the FwdRates.
     * @param {int} args.currencyCvId - The currencyId for Mmk rate conter value.
     *
     * @returns {FwdRatesView | null} The new FwdRates added or null if no insertion is performed.
     *
     * @memberOf Rates
     * @name addFwdRates
     * @function
     */
    t.field('addFwdRates', {
      type: 'FwdRatesView',
      args: {
        spotValueBuy: nonNull(floatArg()),
        spotValueSell: nonNull(floatArg()),
        mmkRateDepositValue: nonNull(floatArg()),
        mmkRateLoanValue: nonNull(floatArg()),
        mmkRateDepositCv: nonNull(floatArg()),
        mmkRateLoanCv: nonNull(floatArg()),
        tenorId: nonNull(intArg()),
        currencyCvId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        // get the userSeesionId of the user
        const userSessionId = getUserSessionId(context)
        const session = getSession(context)

        let lastSpot = await context.prisma.Rate.findFirst({
          where: {
            currencyId: args.currencyCvId,
            userSessionId: userSessionId,
          },
          orderBy: {
            id: 'desc',
          },
        })

        let shouldupdateRate =
          !lastSpot ||
          lastSpot?.sell !== args.spotValueSell ||
          lastSpot?.buy !== args.spotValueBuy
        let shouldInsert = null
        if (shouldupdateRate) {
          // add a new Rate record with the given values for buy and sell
          lastSpot = await context.prisma.Rate.create({
            data: {
              currencyId: args.currencyCvId,
              userSessionId: userSessionId,
              buy: args.spotValueBuy,
              sell: args.spotValueSell,
            },
          })

          // proceed with insertion only if they are different
          shouldInsert = true
        }

        let lastMmkUseRate = await context.prisma.MmkUserRates.findFirst({
          where: {
            tenorId: args.tenorId,
            currencyId: session.defaultCurrencyId,
            userSessionId: userSessionId,
          },
          orderBy: {
            id: 'desc',
          },
        })

        if (
          !lastMmkUseRate ||
          lastMmkUseRate?.loan !== args.mmkRateLoanValue ||
          lastMmkUseRate?.deposit !== args.mmkRateDepositValue
        ) {
          // add a new MmkUserRates record with the given values for deposit and loan (value)
          lastMmkUseRate = await context.prisma.MmkUserRates.create({
            data: {
              tenorId: args.tenorId,
              currencyId: session.defaultCurrencyId,
              userSessionId: userSessionId,
              deposit: args.mmkRateDepositValue,
              loan: args.mmkRateLoanValue,
            },
          })
          shouldInsert = true
        }

        let lastMmkUserRateCv = await context.prisma.MmkUserRates.create({
          data: {
            tenorId: args.tenorId,
            currencyId: args.currencyCvId,
            userSessionId: userSessionId,
            deposit: args.mmkRateDepositCv,
            loan: args.mmkRateLoanCv,
          },
        })

        if (
          !lastMmkUserRateCv ||
          lastMmkUserRateCv?.loan !== args.mmkRateLoanValue ||
          lastMmkUserRateCv?.deposit !== args.mmkRateDepositValue
        ) {
          // add a new MmkUserRates record with the given values for deposit and loan (value)
          lastMmkUserRateCv = await context.prisma.MmkUserRates.create({
            data: {
              tenorId: args.tenorId,
              currencyId: args.currencyCvId,
              userSessionId: userSessionId,
              deposit: args.mmkRateDepositValue,
              loan: args.mmkRateLoanValue,
            },
          })
          shouldInsert = true
        }

        if (shouldInsert) {
          // Insert into the FwdRates table
          const fwdRateToInsert = await context.prisma.fwdRates.create({
            data: {
              rateId: lastSpot.id,
              mmkUserRatesValueId: lastMmkUseRate.id,
              mmkUserRatesCvId: lastMmkUserRateCv.id,
            },
          })
          if (shouldupdateRate) {
            const allRates = await context.prisma.lastFwdUserQotation.findMany({
              where: {
                NOT: {
                  tenorId: args.tenorId,
                },
              },
              select: {
                mmkUserRatesCvId: true,
                mmkUserRatesValueId: true,
              },
            })
            const values = allRates.map((v) =>
              context.prisma.fwdRates.create({
                data: {
                  rateId: lastSpot.id,
                  mmkUserRatesCvId: v.mmkUserRatesCvId,
                  mmkUserRatesValueId: v.mmkUserRatesValueId,
                },
              }),
            )
            await context.prisma.$transaction(values)
          }
          // Background operations

          let fwdRateInsert = await context.prisma.fwdRatesView.findUnique({
            where: {
              id: fwdRateToInsert.id,
            },
          })

          let loadFairValue = await context.prisma.fairValue.findMany({
            where: {
              sessionId: session.id,
              currencyId: args.currencyCvId,
            },
            orderBy: {
              tenorId: 'asc',
            },
          })

          let loadBestFwdRates = await context.prisma.bestFwdRatesView.findMany(
            {
              where: {
                sessionId: session.id,
                currencyId: args.currencyCvId,
              },
              orderBy: {
                tenorId: 'asc',
              },
            },
          )

          context.pubsub.publish('FAIR_VALUE', {
            fairValue: loadFairValue,
            sessionId: session.id,
            currencyId: args.currencyCvId,
            id: userSessionId,
          })

          context.pubsub.publish('BEST_FWD_RATES', {
            loadBestFwdRates: loadBestFwdRates,
            sessionId: session.id,
            currencyId: args.currencyCvId,
            id: userSessionId,
          })

          // Publish a message to the "FWD_RATES_ADDED" channel

          return fwdRateInsert
        } else {
          // Return null or handle as needed when no insertion is performed
          return null
        }
      },
    })

    /**
     * FwdRates mutation to add a new bestFwdRates.
     * @param {boolean} args.type - the type of the FwdRates (true for bid, false for ask)
     * @param {int} args.fwdRatesId - the ID of the FwdRates.
     * @returns {BestFwdRates} The bestFwdRates added.
     * @memberOf Rates
     * @name addBestFwdRates
     * @function
     */
    t.field('addBestForwardRates', {
      type: 'BestFwdRates',
      args: {
        type: nonNull(booleanArg()),
        fwdRatesId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const bestFwdRates = await context.prisma.bestFwdRates.create({
          data: {
            type: args.type,
            fwdRatesId: args.fwdRatesId,
          },
        })

        return bestFwdRates
      },
    })
  },
})

// Function to perform background operations
async function processInBackground(context, fwdRateToInsert, args) {
  const fwdrate = await context.prisma.fwdRatesView.findUnique({
    where: {
      id: fwdRateToInsert.id,
    },
  })

  let bestFwdRatesBid = null
  let bestFwdRatesAsk = null

  // ! change the type when inserting, true for ask, false for bid

  const lastMaxQotationBid = await context.prisma.lastFwdUserQotation.findFirst(
    {
      where: {
        currencyId: args.currencyId,
        tenorId: args.tenorId,
      },
      select: {
        id: true,
        bid: true,
      },
      orderBy: {
        bid: 'desc', // Order by 'bid' column in descending order
      },
    },
  )

  const lastMaxBidId = await context.prisma.bestFwdRatesHistory.findFirst({
    where: {
      type: false,
      currencyId: args.currencyId,
      tenorId: args.tenorId,
    },
    select: {
      fwdRatesId: true,
      id: true,
    },
    orderBy: {
      id: 'desc',
    },
  })

  if (!lastMaxBidId) {
    // Insert a new row into BestFwdRates for max bid
    bestFwdRatesBid = await context.prisma.bestFwdRates.create({
      data: {
        type: false,
        fwdRatesId: fwdrate.id,
      },
    })
  } else if (lastMaxQotationBid.id != lastMaxBidId.fwdRatesId) {
    bestFwdRatesBid = await context.prisma.bestFwdRates.create({
      data: {
        type: false,
        fwdRatesId: lastMaxQotationBid.id,
      },
    })
  }

  const lastMinQotationAsk = await context.prisma.lastFwdUserQotation.findFirst(
    {
      where: {
        currencyId: args.currencyId,
        tenorId: args.tenorId,
      },
      select: {
        id: true,
        ask: true,
      },
      orderBy: {
        ask: 'asc', // Order by 'ask' column in ascending order
      },
    },
  )

  const lastMinAskId = await context.prisma.bestFwdRatesHistory.findFirst({
    where: {
      currencyId: args.currencyId,
      tenorId: args.tenorId,
      type: true,
    },
    select: {
      fwdRatesId: true,
      id: true,
    },
    orderBy: {
      id: 'desc',
    },
  })

  if (!lastMinAskId) {
    // Insert a new row into BestFwdRates for max bid
    bestFwdRatesAsk = await context.prisma.bestFwdRates.create({
      data: {
        type: true,
        fwdRatesId: fwdrate.id,
      },
    })
  } else if (lastMinQotationAsk.id != lastMinAskId.fwdRatesId) {
    bestFwdRatesAsk = await context.prisma.bestFwdRates.create({
      data: {
        type: true,
        fwdRatesId: lastMinQotationAsk.id,
      },
    })
  }

  if (bestFwdRatesBid) {
    let bestFwdRates = await context.prisma.bestFwdRatesView.findUnique({
      where: {
        bestFwdRatesHistoryId_fwdRatesId: {
          bestFwdRatesHistoryId: bestFwdRatesBid.id,
          fwdRatesId: bestFwdRatesBid.fwdRatesId,
        },
      },
    })
    // Publish a message to the "BEST_FWD_RATES_ADDED" channel
    context.pubsub.publish('BEST_FWD_RATES', {
      bestFwdRates: {
        bestFwdRates,
        sessionId: session.id,
      },
    })
  }

  if (bestFwdRatesAsk) {
    let bestFwdRates = await context.prisma.bestFwdRatesView.findUnique({
      where: {
        bestFwdRatesHistoryId_fwdRatesId: {
          bestFwdRatesHistoryId: bestFwdRatesAsk.id,
          fwdRatesId: bestFwdRatesAsk.fwdRatesId,
        },
      },
    })
    // Publish a message to the "BEST_FWD_RATES_ADDED" channel
    context.pubsub.publish('BEST_FWD_RATES', {
      bestFwdRates: {
        bestFwdRates,
        sessionId: session.id,
      },
    })
  }
}

module.exports = {
  FwdRatesQuery,
  FwdRatesMutation,
}
