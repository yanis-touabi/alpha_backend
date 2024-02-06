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
 * @namespace Rate
 */

const FwdRateQuery = extendType({
  type: 'Query',
  definition(t) {
    /**
     * FwdRate query to load FwdRate based on Currency.
     * @param {int} args.currencyId - The ID of the currency.
     * @param {page} args.page - The page number.
     * @param {pageSize} args.pageSize - The page size.
     * @returns {FwdRate[]} The list of FwdRate.
     * @memberOf Rate
     * @name loadFwdRate
     * @function
     */
    t.list.field('loadFwdRate', {
      type: 'FwdRateView',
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

        const fwdRate = await context.prisma.FwdRateView.findMany({
          where: {
            currencyId: currencyId,
            sessionId: session.id,
          },
          skip,
          take: pageSize,
        })
        return fwdRate
      },
    })
    /**
     * Represents the loadBestFwdRate field in GraphQL.
     * @typedef {object} LoadBestFwdRateField
     * @property {object} args - The arguments for the loadBestFwdRate GraphQL field.
     * @property {number} args.currencyId - The currency ID for filtering the BestFwdRateView entities (non-null).
     * @property {number} args.tenorId - The tenor ID for filtering the BestFwdRateView entities (non-null).
     * @property {boolean} args.type - The type argument for filtering the BestFwdRateView entities (nullable).
     * @returns {Array.<BestFwdRateView>} - List of BestFwdRateView entities.
     * @memberOf Rate
     * @name loadBestFwdRate
     * @function
     */
    t.list.field('loadFwdBestMarketRate', {
      type: 'FwdBestMarketRate',
      resolve: (_, args, context) => {
        // const session = getSession(context)
        // if (!session) {
        //   return new GraphQLError('invalid Token')
        // }
        //! I set the sessionId to 1 to test the integration don't forget to change it
        const session = { id: 1 }
        return context.prisma.FwdBestMarketRate.findMany({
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
     * @memberOf Rate
     * @name loadFairValue
     * @function
     */
    // t.list.field('loadFairValue', {
    //   type: 'MmkFairValue',
    //   args: {
    //     currencyId: nonNull(intArg()),
    //     // tenorId: nonNull(intArg()),
    //   },
    //   resolve: (_, args, context) => {
    //     const session = getSession(context)
    //     if (!session) {
    //       return new GraphQLError('invalid Token')
    //     }

    //     const loadFairValue = context.prisma.fairValue.findMany({
    //       where: {
    //         currencyId: args.currencyId,
    //         // tenorId: args.tenorId,
    //         sessionId: session.id,
    //       },
    //       orderBy: {
    //         tenorId: 'asc',
    //       },
    //     })
    //     return loadFairValue
    //   },
    // })

    // t.field('loadFairValueWithTenor', {
    //   type: 'MmkFairValue',
    //   args: {
    //     currencyId: nonNull(intArg()),
    //     tenorId: nonNull(intArg()),
    //   },
    //   resolve: (_, args, context) => {
    //     const session = getSession(context)
    //     if (!session) {
    //       return new GraphQLError('invalid Token')
    //     }

    //     const loadFairValue = context.prisma.fairValue.findFirst({
    //       where: {
    //         currencyId: args.currencyId,
    //         tenorId: args.tenorId,
    //         sessionId: session.id,
    //       },
    //       orderBy: {
    //         tenorId: 'asc',
    //       },
    //     })
    //     return loadFairValue
    //   },
    // })

    /**
     * Represents the loadBlotterForward field in GraphQL.
     *
     * @typedef {object} LoadBlotterForwardField
     * @property {boolean} args.transactionType - The transaction type for filtering BlotterForward records (optional).
     * @returns {Array.<BlotterForward>} - List of BlotterForward records.
     * @memberOf Rate
     * @name loadBlotterForward
     * @function
     */
    t.list.field('loadFwdUserBlotter', {
      type: 'FwdUserBlotter',
      resolve: async (_, args, context) => {
        // get the userSeesionId of the user
        const userSessionId = getUserSessionId(context)
        if (!userSessionId) {
          return new GraphQLError('invalid Token')
        }

        const value = await context.prisma.FwdUserBlotter.findMany({
          where: {
            userId: userSessionId,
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
     * @memberOf Rate
     * @name loadLastFwdUserQuotation
     * @function
     */
    t.list.field('loadLastFwdUserQuotation', {
      type: 'FwdLastQuotation',
      args: {
        currencyId: intArg(),
      },
      resolve: async (_, args, context) => {
        const userSessionId = getUserSessionId(context)

        if (!userSessionId) {
          return new GraphQLError('invalid Token')
        }

        const loadLastFwdUserQotation =
          await context.prisma.fwdLastQuotation.findMany({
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
     * @memberOf Rate
     * @name loadLastFwdQuotation
     * @function
     */
    t.list.field('loadLastFwdPlayerQuotation', {
      type: 'FwdLastQuotation',
      args: {
        currencyId: nonNull(intArg()),
        tenorId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const userSessionId = getUserSessionId(context)
        if (!userSessionId) {
          return new GraphQLError('invalid Token')
        }
        const loadLastFwdPlayerQotation =
          await context.prisma.fwdLastQuotation.findMany({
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

        return loadLastFwdPlayerQotation
      },
    })

    /**
     * Represents the lastFwdUserQuotation field in GraphQL.
     *
     * @typedef {object} LastFwdUserQuotationField
     * @returns {Array.<LastFwdUserQotation>} - List of LastFwdUserQotation records.
     * @memberOf Rate
     * @name lastFwdUserQuotation
     * @function
     */
    t.list.field('lastFwdUserQuotation', {
      type: 'FwdLastQuotation',
      args: {
        userSessionId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        if (!args.userSessionId) {
          return new GraphQLError('invalid Token')
        }

        const loadLastFwdUserQotation =
          await context.prisma.fwdLastQuotation.findMany({
            where: {
              userSessionId: args.userSessionId,
            },
          })

        return loadLastFwdUserQotation
      },
    })
  },
})

const FwdRateMutation = extendType({
  type: 'Mutation',
  definition(t) {
    /**
     * Mutation to add a new FwdRate.
     *
     * @param {Object} args - Input arguments for adding FwdRate.
     * @param {float} args.spotValueBuy - The bid amount of the FwdRate.
     * @param {float} args.spotValueSell - The ask amount of the FwdRate.
     * @param {float} args.mmkRateDepositValue - The deposit value for MmkUserRate value.
     * @param {float} args.mmkRateLoanValue - The loan value for MmkUserRate value.
     * @param {float} args.mmkRateDepositCv - The counter value for deposit in MmkUserRate counter value.
     * @param {float} args.mmkRateLoanCv - The counter value for loan in MmkUserRate counter value.
     * @param {int} args.tenorId - The tenorId of the FwdRate.
     * @param {int} args.currencyCvId - The currencyId for Mmk rate conter value.
     *
     * @returns {FwdRateView | null} The new FwdRate added or null if no insertion is performed.
     *
     * @memberOf Rate
     * @name addFwdRate
     * @function
     */
    t.field('addFwdRate', {
      type: 'FwdRateView',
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

        let lastMmkUseRate = await context.prisma.MmkRate.findFirst({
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
          // add a new MmkUserRate record with the given values for deposit and loan (value)
          lastMmkUseRate = await context.prisma.MmkRate.create({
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

        let lastMmkUserRateCv = await context.prisma.MmkRate.create({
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
          // add a new MmkUserRate record with the given values for deposit and loan (value)
          lastMmkUserRateCv = await context.prisma.MmkRate.create({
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
          // Insert into the FwdRate table
          const fwdRateToInsert = await context.prisma.fwdRate.create({
            data: {
              rateId: lastSpot.id,
              mmkUserRateValueId: lastMmkUseRate.id,
              mmkUserRateCvId: lastMmkUserRateCv.id,
            },
          })
          // Background operations
          processInBackground(context, fwdRateToInsert, args)
          if (shouldupdateRate) {
            const allRate = await context.prisma.fwdLastQuotation.findMany({
              where: {
                NOT: {
                  tenorId: args.tenorId,
                },
              },
              select: {
                mmkUserRateCvId: true,
                mmkUserRateValueId: true,
              },
            })
            const values = allRate.map((v) =>
              context.prisma.fwdRate.create({
                data: {
                  rateId: lastSpot.id,
                  mmkUserRateCvId: v.mmkUserRateCvId,
                  mmkUserRateValueId: v.mmkUserRateValueId,
                },
              }),
            )
            await context.prisma.$transaction(values)
          }
          // Background operations

          let fwdRateInsert = await context.prisma.fwdRateView.findUnique({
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

          let loadBestFwdRate =
            await context.prisma.fwdBestMarketRate.findMany({
              where: {
                sessionId: session.id,
                currencyId: args.currencyCvId,
              },
              orderBy: {
                tenorId: 'asc',
              },
            })

          context.pubsub.publish('FAIR_VALUE', {
            fairValue: loadFairValue,
            sessionId: session.id,
            currencyId: args.currencyCvId,
            id: userSessionId,
          })

          context.pubsub.publish('BEST_FWD_RATES', {
            loadBestFwdRate: loadBestFwdRate,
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
  },
})

// Function to perform background operations
async function processInBackground(context, fwdRateToInsert, args) {
  const fwdrate = await context.prisma.fwdRateView.findUnique({
    where: {
      id: fwdRateToInsert.id,
    },
  })

  let bestFwdRateBid = null
  let bestFwdRateAsk = null

  // ! change the type when inserting, true for ask, false for bid

  const lastMaxQotationBid = await context.prisma.fwdLastQuotation.findFirst({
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
  })

  const lastMaxBidId = await context.prisma.fwdBestRateHistory.findFirst({
    where: {
      type: false,
      currencyId: args.currencyId,
      tenorId: args.tenorId,
    },
    select: {
      fwdRateId: true,
      id: true,
    },
    orderBy: {
      id: 'desc',
    },
  })

  if (!lastMaxBidId) {
    // Insert a new row into BestFwdRate for max bid
    bestFwdRateBid = await context.prisma.bestFwdRate.create({
      data: {
        type: false,
        fwdRateId: fwdrate.id,
      },
    })
  } else if (lastMaxQotationBid.id != lastMaxBidId.fwdRateId) {
    bestFwdRateBid = await context.prisma.bestFwdRate.create({
      data: {
        type: false,
        fwdRateId: lastMaxQotationBid.id,
      },
    })
  }

  const lastMinQotationAsk = await context.prisma.fwdLastQuotation.findFirst({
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
  })

  const lastMinAskId = await context.prisma.fwdBestRateHistory.findFirst({
    where: {
      currencyId: args.currencyId,
      tenorId: args.tenorId,
      type: true,
    },
    select: {
      fwdRateId: true,
      id: true,
    },
    orderBy: {
      id: 'desc',
    },
  })

  if (!lastMinAskId) {
    // Insert a new row into BestFwdRate for max bid
    bestFwdRateAsk = await context.prisma.bestFwdRate.create({
      data: {
        type: true,
        fwdRateId: fwdrate.id,
      },
    })
  } else if (lastMinQotationAsk.id != lastMinAskId.fwdRateId) {
    bestFwdRateAsk = await context.prisma.bestFwdRate.create({
      data: {
        type: true,
        fwdRateId: lastMinQotationAsk.id,
      },
    })
  }

  if (bestFwdRateBid) {
    let bestFwdRate = await context.prisma.fwdBestMarketRate.findUnique({
      where: {
        bestFwdRateHistoryId_fwdRateId: {
          bestFwdRateHistoryId: bestFwdRateBid.id,
          fwdRateId: bestFwdRateBid.fwdRateId,
        },
      },
    })
    // Publish a message to the "BEST_FWD_RATES_ADDED" channel
    context.pubsub.publish('BEST_FWD_RATES', {
      bestFwdRate: {
        bestFwdRate,
        sessionId: session.id,
      },
    })
  }

  if (bestFwdRateAsk) {
    let bestFwdRate = await context.prisma.fwdBestMarketRate.findUnique({
      where: {
        bestFwdRateHistoryId_fwdRateId: {
          bestFwdRateHistoryId: bestFwdRateAsk.id,
          fwdRateId: bestFwdRateAsk.fwdRateId,
        },
      },
    })
    // Publish a message to the "BEST_FWD_RATES_ADDED" channel
    context.pubsub.publish('BEST_FWD_RATES', {
      bestFwdRate: {
        bestFwdRate,
        sessionId: session.id,
      },
    })
  }
}

module.exports = {
  FwdRateQuery,
  FwdRateMutation,
}
