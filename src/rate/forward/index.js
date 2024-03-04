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
const { getUserId } = require('../../auth/jwt.js')

/**
 * @namespace Rate
 */

const FwdRateQuery = extendType({
  type: 'Query',
  definition(t) {
    /**
     * Load MMK rate.
     * @param {int} args.currencyId - The ID of the session currency.
     * @param {int} tenorId - The ID of the tenor.
     * @returns {Array} - A list of MMK rate.
     * @memberOf fwdRateQuery
     * @name loadLastFwdUsersRate
     * @function
     */
    t.nonNull.list.nonNull.field('loadFwdUserRate', {
      type: 'FwdMarketRate',
      args: {
        currencyId: intArg()
      },
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        return context.prisma.fwdMarketRate.findMany({
          where: {
            userSessionId: userId,
            currencyId: args.currencyId
          },
        })
      },
    })
    t.int('loadFwdUserRank', {
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        const item = await context.prisma.fwdRank.findFirst({
          where: {
            userSessionId: userId,
          },
          select: {
            rank: true,
          },
        })
        return item?.rank ?? 0
      },
    })
    t.nonNull.list.nonNull.field('loadUserFwdPosition', {
      type: "FwdPosition",
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        const item = await context.prisma.fwdPosition.findMany({
          where: {
            userSessionId: userId,
          },
        })
        return item
      },
    })
    t.nonNull.list.nonNull.field('loadUserFwdPositionByCurrency', {
      type: "FwdPosition",
      args: {
        currencyId: intArg()
      },
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        const item = await context.prisma.fwdPosition.findMany({
          where: {
            userSessionId: userId,
            currencyId: args.currencyId
          },
        })
        return item
      },
    })
    t.nonNull.list.nonNull.field('loadFwdMarketRate', {
      type: 'FwdMarketRate',
      args: {
        currencyId: intArg(),
        tenorId: intArg()
      },
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        const session = getSession(context)
        const value = await context.prisma.fwdMarketRate.findMany({
          where: {
            currencyId: args.currencyId,
            tenorId: args.tenorId,
            sessionId: session.id,
            NOT: {
              userSessionId: userId,
            },
          }
        })
        return value
      },
    })

    t.nonNull.list.nonNull.field('loadFwdMarketRateBySession', {
      type: 'FwdMarketRate',
      args: {
        sessionId: intArg(),
        currencyId: intArg(),
        tenorId: intArg()
      },
      resolve: async (_, args, context) => {
        const value = await context.prisma.FwdMarketRate.findMany({
          where: {
            sessionId: args.sessionId,
            currencyId: args.currencyId,
            tenorId: args.tenorId
          }
        })
        return value
      },
    })

    t.nonNull.list.nonNull.field('loadFwdBestMarket', {
      type: "FwdBestMarketRate",
      resolve: async (_, args, context) => {
        const session = getSession(context)
        const value = await context.prisma.fwdBestMarketRate.findMany({
          where: {
            sessionId: session.id,
          },
          orderBy: {
            id: 'desc',
          },
        })
        return value
      },
    })
  },
})



const FwdRateMutation = extendType({
  type: "Mutation",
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
    t.field("addUserFwdRate", {
      type: "FwdRate",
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
        const userSessionId = getUserSessionId(context);
        const session = getSession(context);

        let lastSpot = await context.prisma.Rate.findFirst({
          where: {
            currencyId: args.currencyCvId,
            userSessionId: userSessionId,
          },
          orderBy: {
            id: "desc",
          },
        });

        let shouldupdateRate = !lastSpot ||
          lastSpot?.sell !== args.spotValueSell ||
          lastSpot?.buy !== args.spotValueBuy
        let shouldInsert = null;
        if (
          shouldupdateRate
        ) {
          // add a new Rate record with the given values for buy and sell
          lastSpot = await context.prisma.Rate.create({
            data: {
              currencyId: args.currencyCvId,
              userSessionId: userSessionId,
              buy: args.spotValueBuy,
              sell: args.spotValueSell,
            },
          });

          // proceed with insertion only if they are different
          shouldInsert = true;
        }

        let lastMmkUseRate = await context.prisma.MmkUserRate.findFirst({
          where: {
            tenorId: args.tenorId,
            currencyId: session.defaultCurrencyId,
            userSessionId: userSessionId,
          },
          orderBy: {
            id: "desc",
          },
        });

        if (
          !lastMmkUseRate ||
          lastMmkUseRate?.loan !== args.mmkRateLoanValue ||
          lastMmkUseRate?.deposit !== args.mmkRateDepositValue
        ) {
          // add a new MmkUserRate record with the given values for deposit and loan (value)
          lastMmkUseRate = await context.prisma.MmkUserRate.create({
            data: {
              tenorId: args.tenorId,
              currencyId: session.defaultCurrencyId,
              userSessionId: userSessionId,
              deposit: args.mmkRateDepositValue,
              loan: args.mmkRateLoanValue,
            },
          });
          shouldInsert = true;
        }

        let lastMmkUserRateCv = await context.prisma.MmkUserRate.create({
          data: {
            tenorId: args.tenorId,
            currencyId: args.currencyCvId,
            userSessionId: userSessionId,
            deposit: args.mmkRateDepositCv,
            loan: args.mmkRateLoanCv,
          },
        });

        if (
          !lastMmkUserRateCv ||
          lastMmkUserRateCv?.loan !== args.mmkRateLoanValue ||
          lastMmkUserRateCv?.deposit !== args.mmkRateDepositValue
        ) {
          // add a new MmkUserRate record with the given values for deposit and loan (value)
          lastMmkUserRateCv = await context.prisma.MmkUserRate.create({
            data: {
              tenorId: args.tenorId,
              currencyId: args.currencyCvId,
              userSessionId: userSessionId,
              deposit: args.mmkRateDepositValue,
              loan: args.mmkRateLoanValue,
            },
          });
          shouldInsert = true;
        }

        if (shouldInsert) {
          // Insert into the FwdRate table
          const fwdRateToInsert = await context.prisma.fwdRate.create({
            data: {
              rateId: lastSpot.id,
              mmkUserRateValueId: lastMmkUseRate.id,
              mmkUserRateCvId: lastMmkUserRateCv.id,
            },
          });
          if (shouldupdateRate) {
            const allRate = await context.prisma.lastFwdUserQotation.findMany({
              where: {
                NOT: {
                  tenorId: args.tenorId
                }
              },
              select: {
                mmkUserRateCvId: true,
                mmkUserRateValueId: true
              }
            })
            const values = allRate.map((v) => context.prisma.fwdRate.create({
              data: {
                rateId: lastSpot.id,
                mmkUserRateCvId: v.mmkUserRateCvId,
                mmkUserRateValueId: v.mmkUserRateValueId
              }
            }))
            await context.prisma.$transaction(values)

          }
          // Background operations


          let fwdRateInsert = await context.prisma.fwdRateView.findUnique({
            where: {
              id: fwdRateToInsert.id,
            },
          });


          let loadFairValue = await context.prisma.fairValue.findMany({
            where: {
              sessionId: session.id,
              currencyId: args.currencyCvId
            },
            orderBy: {
              tenorId: "asc"
            }
          });

          let loadBestFwdRate = await context.prisma.bestFwdRateView.findMany({
            where: {
              sessionId: session.id,
              currencyId: args.currencyCvId
            },
            orderBy: {
              tenorId: "asc"
            }
          });

          // context.pubsub.publish("FAIR_VALUE", {
          //   fairValue: loadFairValue,
          //   sessionId: session.id,
          //   currencyId: args.currencyCvId,
          //   id: userSessionId
          // });

          // context.pubsub.publish("BEST_FWD_RATES", {
          //   loadBestFwdRate: loadBestFwdRate,
          //   sessionId: session.id,
          //   currencyId: args.currencyCvId,
          //   id: userSessionId
          // });


          // Publish a message to the "FWD_RATES_ADDED" channel

          return fwdRateInsert;
        } else {
          // Return null or handle as needed when no insertion is performed
          return null;
        }
      },
    });

    /**
     * FwdRate mutation to add a new bestFwdRate.
     * @param {boolean} args.type - the type of the FwdRate (true for bid, false for ask)
     * @param {int} args.fwdRateId - the ID of the FwdRate.
     * @returns {BestFwdRate} The bestFwdRate added.
     * @memberOf Rate
     * @name addBestFwdRate
     * @function
     */
  },
});



module.exports = {
  FwdRateQuery,
  FwdRateMutation,
}
