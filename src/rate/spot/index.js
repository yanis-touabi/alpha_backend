const { nonNull, extendType, arg, intArg, floatArg } = require('nexus')
const { getUserId } = require('../../auth/jwt')
const { getSession } = require('../../utils')
const {
  checkUserTeamPrivilegeDirect,
  checkUserTeamPrivilegeNegotiate,
  checkUserTeamPrivilegeCorporate,
} = require('../../utils/types.js')
const { SPOT_MARKET_ID } = require('../../constant/index.js')

const { GraphQLError } = require('graphql')

/**
 * @namespace SpotRateMutation
 */

const Mutation = extendType({
  type: 'Mutation',
  definition(t) {
    /**
     * Adds a new spot market rate for the current user.
     * @param {RateInput} data - The data for the new spot market rate.
     * @returns {SpotMarketRate} The newly created spot market rate.
     * @memberOf SpotRateQuery
     * @name addUserSpotRate
     * @function
     */
    t.field('addUserSpotRate', {
      type: 'SpotMarketRate',
      args: {
        data: nonNull(
          arg({
            type: 'RateInput',
          }),
        ),
      },
      resolve: async (_, args, context) => {
        const user = getUserId(context)
        const session = getSession(context)
        const data = args.data

        // get the sessionCurrency object from the sessionCurrencyId
        const sessionCurrency = await context.prisma.sessionCurrency.findUnique(
          {
            where: {
              id: data.sessionCurrencyId,
            },
          },
        )

        // // check if the user has the privilege to change the rate
        // const isAuthorize = await checkUserTeamPrivilegeDirect(
        //   context.prisma,
        //   session.id,
        //   user,
        //   SPOT_MARKET_ID,
        // )

        // if (!isAuthorize) {
        //   return new GraphQLError(
        //     `You do not have access to change the spot quotation`,
        //   )
        // }

        let value = await context.prisma.spotRate.create({
          data: {
            sessionCurrencyId: data.sessionCurrencyId,
            buy: data.buy,
            sell: data.sell,
            userTeamId: user,
          },
        })

        updateCrossRate(context, sessionCurrency, data, user)

        value = await context.prisma.spotTeamMarketRate.findFirst({
          where: {
            id: value.id,
          },
        })

        context.pubsub.publish('SPOT_MARKET', {
          data: { ...value },
        })

        context.pubsub.publish('SPOT_PRICE', {
          data: { ...value },
        })

        context.pubsub.publish('ADMIN_MARKET_RATE', {
          data: { ...value, market: 1 },
        })

        return value
      },
    })
  },
})

/**
 * @namespace SpotRateQuery
 */

const Query = extendType({
  type: 'Query',
  definition(t) {
    /**
     * Retrieves a list of spot market rates for the current user.
     * @returns {SpotMarketRate[]} List of spot market rates for the current user.
     * @memberOf SpotRateQuery
     * @name loadSpotUserRate
     * @function
     */
    t.nonNull.list.nonNull.field('loadSpotUserRate', {
      type: 'SpotMarketRate',
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        if (!userId) {
          return new GraphQLError('Unauthorized, please login again')
        }
        const value = await context.prisma.spotMarketRate.findMany({
          where: {
            userTeamId: userId,
          },
        })
        return value
      },
    })

    // begin change
    /**
     * Retrieves a list of spot market rates for the current team.
     * @returns {SpotMarketRate[]} List of spot market rates for the current team.
     * @memberOf SpotRateQuery
     * @name loadSpotUserRate
     * @function
     */
    t.nonNull.list.nonNull.field('loadSpotTeamRate', {
      type: 'SpotMarketRate',
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        if (!userId) {
          return new GraphQLError('Unauthorized, please login again')
        }
        // get the userTeam element so we can extract the teamId
        const userTeam = await context.prisma.userTeam.findUnique({
          where: {
            id: userId,
          },
        })

        const value = await context.prisma.spotTeamMarketRate.findMany({
          where: {
            teamId: userTeam.teamId,
          },
        })

        return value
      },
    })
    // end change

    /**
     * Retrieves the spot market rate rank for the current user.
     * @returns {number} The spot market rate rank for the current user.
     * @memberOf SpotRateQuery
     * @name loadSpotUserRank
     * @function
     */
    t.int('loadSpotUserRank', {
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        if (!userId) {
          return new GraphQLError('Unauthorized, please login again')
        }
        const item = await context.prisma.spotRank.findFirst({
          where: {
            userTeamId: userId,
          },
          select: {
            rank: true,
          },
        })
        return item?.rank ?? 0
      },
    })

    /**
     * Retrieves the spot market rate rank for the current team.
     * @returns {number} The spot market rate rank for the current team.
     * @memberOf SpotRateQuery
     * @name loadSpotTeamRank
     * @function
     */
    t.int('loadSpotTeamRank', {
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        if (!userId) {
          return new GraphQLError('Unauthorized, please login again')
        }
        // get the userTeam element so we can extract the teamId
        const userTeam = await context.prisma.userTeam.findUnique({
          where: {
            id: userId,
          },
        })
        const item = await context.prisma.spotTeamRank.findFirst({
          where: {
            teamId: userTeam.teamId,
          },
          select: {
            rank: true,
          },
        })
        return item?.rank ?? 0
      },
    })

    /**
     * Retrieves a list of spot user score for the current user.
     * @returns {SpotUserScore[]} List of spot user score for the current user.
     * @memberOf SpotRateQuery
     * @name loadSpotUserScore
     * @function
     */
    t.nonNull.list.nonNull.field('loadSpotUserScore', {
      type: 'SpotUserScore',
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        if (userId) {
          const item = await context.prisma.spotUserScore.findMany({
            where: {
              userTeamId: userId,
            },
          })
          return item
        }
        return []
      },
    })

    /**
     * Retrieves a list of spot positions for the current user.
     * @returns {SpotPosition[]} List of spot positions for the current user.
     * @memberOf SpotRateQuery
     * @name loadUserSpotPosition
     * @function
     */
    t.nonNull.list.nonNull.field('loadUserSpotPosition', {
      type: 'SpotPosition',
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        const session = getSession(context)
        if (userId) {
          const item = await context.prisma.spotPosition.findMany({
            where: {
              userTeamId: userId,
              sessionId: session.id,
            },
          })
          return item
        }
        return []
      },
    })

    // begin change

    /**
     * Retrieves a list of spot positions for the current user.
     * @returns {SpotPosition[]} List of spot positions for the current user.
     * @memberOf SpotRateQuery
     * @name loadTeamSpotPosition
     * @function
     */
    t.nonNull.list.nonNull.field('loadTeamSpotPosition', {
      type: 'SpotPosition',
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        const session = getSession(context)
        if (userId) {
          const userTeam = await context.prisma.userTeam.findUnique({
            where: {
              id: userId,
            },
          })
          const item = await context.prisma.spotPositionByTeam.findMany({
            where: {
              sessionId: session.id,
              teamId: userTeam.teamId,
            },
          })
          return item
        }
        return []
      },
    })

    // end change

    /**
     * Retrieves the spot position for the current user and specified currency.
     * @param {int} sessionCurrencyId - The ID of the currency.
     * @returns {SpotPosition} The spot position for the current user and specified currency.
     * @memberOf SpotRateQuery
     * @name loadUserSpotPositionByCurrency
     * @function
     */
    t.field('loadUserSpotPositionByCurrency', {
      type: 'SpotPosition',
      args: {
        sessionCurrencyId: intArg(),
      },
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        if (!userId) {
          return new GraphQLError('Unauthorized, please login again')
        }
        const item = await context.prisma.spotPosition.findFirst({
          where: {
            userTeamId: userId,
            sessionCurrencyId: args.sessionCurrencyId,
          },
        })
        return item
      },
    })

    // begin change

    /**
     * Retrieves the spot position for the current team and specified currency.
     * @param {int} sessionCurrencyId - The ID of the currency.
     * @returns {SpotPosition} The spot position for the current user and specified currency.
     * @memberOf SpotRateQuery
     * @name loadTeamSpotPositionByCurrency
     * @function
     */
    t.nonNull.list.nonNull.field('loadTeamSpotPositionByCurrency', {
      type: 'SpotPosition',
      args: {
        sessionCurrencyId: intArg(),
      },
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        const session = getSession(context)

        if (!userId || !session) {
          return new GraphQLError('Unauthorized, please login again')
        }

        const userTeam = await context.prisma.userTeam.findUnique({
          where: {
            id: userId,
          },
        })

        // check if the sessionCurrencyId sent in the parameter is a cross or not
        const sessionCurrency = await context.prisma.sessionCurrency.findUnique(
          {
            where: {
              id: args.sessionCurrencyId,
            },
          },
        )

        if (sessionCurrency.baseCurrencyId == session.defaultCurrencyId) {
          const item = await context.prisma.spotPositionByTeam.findFirst({
            where: {
              teamId: userTeam.teamId,
              sessionCurrencyId: args.sessionCurrencyId,
            },
          })
          if (!item) {
            return []
          }
          return [item]
        } else {
          // get the sessionCurrencyIds of the cross
          const sessionCurrencyIds =
            await context.prisma.sessionCurrency.findMany({
              where: {
                OR: [
                  {
                    baseCurrencyId: session.defaultCurrencyId,
                    currencyId: sessionCurrency.baseCurrencyId,
                    sessionId: session.id,
                  },
                  {
                    baseCurrencyId: session.defaultCurrencyId,
                    currencyId: sessionCurrency.currencyId,
                    sessionId: session.id,
                  },
                ],
              },
            })

          if (!sessionCurrencyIds) {
            return new GraphQLError('something went wrong')
          }

          let listSessionCurrencyIds = [args.sessionCurrencyId]

          sessionCurrencyIds.map(async (sessionCurrencyId) => {
            listSessionCurrencyIds.push(sessionCurrencyId.id)
          })

          const item = await context.prisma.spotPositionByTeam.findMany({
            where: {
              teamId: userTeam.teamId,
              sessionCurrencyId: {
                in: listSessionCurrencyIds,
              },
            },
          })

          if (!item) {
            return new GraphQLError('Item not found')
          }

          return item
        }
      },
    })

    // end change

    /**
     * Retrieves a list of spot market rates for a specific user session ID.
     * @param {int} userTeamId - The ID of the user session.
     * @returns {SpotMarketRate[]} List of spot market rates for the specified user session ID.
     * @memberOf SpotRateQuery
     * @name loadSpotUserRateById
     * @function
     */
    t.nonNull.list.nonNull.field('loadSpotUserRateById', {
      type: 'SpotMarketRate',
      args: {
        userTeamId: intArg(),
      },
      resolve: async (_, args, context) => {
        const session = getSession(context)
        const value = await context.prisma.spotLastQuotation.findMany({
          where: {
            userTeamId: args.userTeamId,
            sessionId: session.id,
          },
        })

        context.pubsub.publish('SPOT_MARKET', {
          data: { ...value },
        })

        return value
      },
    })

    // begin change
    /**
     * Retrieves a list of spot market rates for a specific team session ID.
     * @param {int} userTeamId - The ID of the user session.
     * @returns {SpotMarketRate[]} List of spot market rates for the specified team session ID.
     * @memberOf SpotRateQuery
     * @name loadSpotUserRateById
     * @function
     */
    t.nonNull.list.nonNull.field('loadSpotTeamRateById', {
      type: 'SpotMarketRate',
      args: {
        userTeamId: intArg(),
      },
      resolve: async (_, args, context) => {
        const session = getSession(context)
        const value = await context.prisma.spotTeamLastQuotation.findMany({
          where: {
            userTeamId: args.userTeamId,
            sessionId: session.id,
          },
        })

        // oumb3ad nregleha
        // context.pubsub.publish('SPOT_MARKET', {
        //   data: { ...value },
        // })

        return value
      },
    })
    // end change

    /**
     * Retrieves a list of spot market rates for a specific currency, excluding the current user.
     * @param {int} sessionCurrencyId - The ID of the currency.
     * @returns {SpotMarketRate[]} List of spot market rates for the specified currency.
     * @memberOf SpotRateQuery
     * @name loadSpotMarketRate
     * @function
     */
    t.nonNull.list.nonNull.field('loadSpotMarketRate', {
      type: 'SpotMarketRate',
      args: {
        sessionCurrencyId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        const session = getSession(context)
        if (!userId || !session) {
          return new GraphQLError('Unauthorized, please login again')
        }
        const value = await context.prisma.SpotMarketRate.findMany({
          where: {
            sessionId: session.id,
            sessionCurrencyId: args.sessionCurrencyId,
            NOT: {
              userTeamId: userId,
            },
          },
        })
        return value
      },
    })

    // begin change
    /**
     * Retrieves a list of spot market rates for a specific currency, excluding the current user.
     * @param {int} sessionCurrencyId - The ID of the currency.
     * @returns {SpotMarketRate[]} List of spot market rates for the specified currency.
     * @memberOf SpotRateQuery
     * @name loadSpotMarketRate
     * @function
     */
    t.nonNull.list.nonNull.field('loadSpotTeamMarketRate', {
      type: 'SpotMarketRate',
      args: {
        sessionCurrencyId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        const session = getSession(context)

        if (!userId || !session) {
          return new GraphQLError('Unauthorized, please login again')
        }

        const userTeam = await context.prisma.userTeam.findUnique({
          where: {
            id: userId,
          },
        })

        const value = await context.prisma.spotTeamMarketRate.findMany({
          where: {
            sessionId: session.id,
            sessionCurrencyId: args.sessionCurrencyId,
            NOT: {
              teamId: userTeam?.teamId,
            },
          },
        })

        return value
      },
    })
    // end change

    /**
     * Retrieves a list of spot market rates for a specific session and currency.
     * @param {int} sessionId - The ID of the session.
     * @param {int} sessionCurrencyId - The ID of the currency.
     * @returns {SpotMarketRate[]} List of spot market rates for the specified session and currency.
     * @memberOf SpotRateQuery
     * @name loadSpotMarketRateBySession
     * @function
     */
    t.nonNull.list.nonNull.field('loadSpotMarketRateBySession', {
      type: 'SpotMarketRate',
      args: {
        sessionId: intArg(),
        sessionCurrencyId: intArg(),
      },
      resolve: async (_, args, context) => {
        const value = await context.prisma.SpotMarketRate.findMany({
          where: {
            sessionId: args.sessionId,
            sessionCurrencyId: args.sessionCurrencyId,
          },
        })
        return value
      },
    })

    // begin change
    /**
     * Retrieves a list of spot market rates for a specific session and currency.
     * @param {int} sessionId - The ID of the session.
     * @param {int} sessionCurrencyId - The ID of the currency.
     * @returns {SpotMarketRate[]} List of spot market rates for the specified session and currency.
     * @memberOf SpotRateQuery
     * @name loadSpotMarketRateBySession
     * @function
     */
    t.nonNull.list.nonNull.field('loadSpotTeamMarketRateBySession', {
      type: 'SpotMarketRate',
      args: {
        sessionId: intArg(),
        sessionCurrencyId: intArg(),
      },
      resolve: async (_, args, context) => {
        const value = await context.prisma.spotTeamMarketRate.findMany({
          where: {
            sessionId: args.sessionId,
            sessionCurrencyId: args.sessionCurrencyId,
          },
        })
        return value
      },
    })
    // end change

    /**
     * Retrieves a list of best spot market rates for the current session.
     * @returns {SpotBestMarketRate[]} List of best spot market rates for the current session.
     * @memberOf SpotRateQuery
     * @name loadSpotBestMarket
     * @function
     */
    t.nonNull.list.nonNull.field('loadSpotBestMarket', {
      type: 'SpotBestMarketRate',
      resolve: async (_, args, context) => {
        const session = getSession(context)
        const value = await context.prisma.spotBestMarketRate.findMany({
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

    // begin changrd<e
    /**
     * Retrieves a list of best spot market rates for the current session.
     * @returns {SpotBestMarketRate[]} List of best spot market rates for the current session.
     * @memberOf SpotRateQuery
     * @name loadSpotBestMarket
     * @function
     */
    t.list.field('loadSpotTeamBestMarket', {
      type: 'SpotBestMarketRate',
      resolve: async (_, args, context) => {
        const session = getSession(context)
        const value = await context.prisma.spotTeamBestMarketRate.findMany({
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
    // end change

    // begin change
    t.list.field('loadLastUserTeamPrivilege', {
      type: 'LastUserTeamPrivilege',
      args: {
        userTeamId: intArg(),
      },
      resolve: async (_, args, context) => {
        const value = await context.prisma.lastUserTeamPrivilege.findMany({
          where: {
            userTeamId: args.userTeamId,
          },
        })
        return value
      },
    })
    // end change

    // begin change
    t.nonNull.list.nonNull.field('getUsersCrossRates', {
      type: 'SpotMarketRate',
      args: {
        sessionCrossCurrency: intArg(),
        recipienTeamIdtId: intArg(),
        senderTeamId: intArg(),
      },
      resolve: async (_, args, context) => {
        const session = getSession(context)
        sessionCurrency = await prisma.sessionCurrency.findUnique({
          where: {
            id: args.sessionCurrencyId,
          },
        })
        if (sessionCurrency.baseCurrencyId !== defaultCurrencyId) {
          sessionCurrency1 = await prisma.sessionCurrency.findUnique({
            where: {
              sessionId_currencyId_baseCurrencyId: {
                sessionId: sessionCurrency.sessionId,
                baseCurrencyId: session.defaultCurrencyId,
                currencyId: sessionCurrency.currencyId,
              },
            },
          })

          sessionCurrency2 = await prisma.sessionCurrency.findUnique({
            where: {
              sessionId_currencyId_baseCurrencyId: {
                sessionId: sessionCurrency.sessionId,
                baseCurrencyId: session.defaultCurrencyId,
                currencyId: sessionCurrency.baseCurrencyId,
              },
            },
          })

          const spotRate = await prisma.spotTeamMarketRate.findMany({
            where: {
              OR: [
                { sessionCurrencyId: sessionCurrency1.id },
                { sessionCurrencyId: sessionCurrency2.id },
              ],
              OR: [
                { userTeamId: args.recipientTeamId },
                { userTeamId: args.senderTeamId },
              ],
            },
          })

          return spotRate
        } else {
          return GraphQLError('something went wrong, try again later !')
        }
      },
    })
    // end change

    // ********************************* STAT FUNCTIONS ***************************************

    // begin change

    /**
     * Retrieves a list of user ranks for the specified session ID.
     * @param {int} sessionId - The ID of the session.
     * @returns {SpotRank[]} List of user ranks for the specified session ID.
     * @memberOf SpotRateQuery
     * @name userRankBySession
     * @function
     */
    t.list.field('userRankBySession', {
      type: 'SpotRank',
      args: {
        sessionId: intArg(),
      },
      resolve: async (_, args, context) => {
        const item = await context.prisma.spotRank.findMany({
          where: {
            sessionId: args.sessionId,
          },
        })
        return item
      },
    })

    /**
     * Retrieves a list of team ranks for the specified session ID.
     * @param {int} sessionId - The ID of the session.
     * @returns {SpotRank[]} List of team ranks for the specified session ID.
     * @memberOf SpotRateQuery
     * @name teamRankBySession
     * @function
     */
    t.list.field('teamRankBySession', {
      type: 'SpotRank',
      args: {
        sessionId: intArg(),
      },
      resolve: async (_, args, context) => {
        const item = await context.prisma.spotTeamRank.findMany({
          where: {
            sessionId: args.sessionId,
          },
        })
        return item
      },
    })

    /**
     * Retrieves a list of transactions for the specified session ID.
     * @param {int} sessionId - The ID of the session.
     * @returns {SpotBlotter[]} List of transactions for the specified session ID.
     * @memberOf SpotRateQuery
     * @name transactionBySession
     * @function
     */
    t.list.field('transactionBySession', {
      type: 'SpotBlotter',
      args: {
        sessionId: intArg(),
      },
      resolve: async (_, args, context) => {
        const item = await context.prisma.spotBlotter.findMany({
          where: {
            sessionId: args.sessionId,
          },
          orderBy: {
            id: 'asc',
          },
        })
        return item
      },
    })

    /**
     * Retrieves a list of best spot rate histories for the specified session ID.
     * @param {int} sessionId - The ID of the session.
     * @returns {SpotBestRateHistory[]} List of best spot rate histories for the specified session ID.
     * @memberOf SpotRateQuery
     * @name spotBestRateHistoryBySession
     * @function
     */
    t.list.field('spotBestRateHistoryBySession', {
      type: 'SpotBestRateHistory',
      args: {
        sessionId: intArg(),
      },
      resolve: async (_, args, context) => {
        const item = await context.prisma.spotTeamBestRateHistory.findMany({
          where: {
            sessionId: args.sessionId,
          },
          orderBy: {
            id: 'asc',
          },
        })
        return item
      },
    })

    /**
     * Retrieves a list of best spot rate histories for the specified session ID.
     * @param {int} sessionId - The ID of the session.
     * @returns {SpotBestRateHistory[]} List of best spot rate histories for the specified session ID.
     * @memberOf SpotRateQuery
     * @name spotTeamBestRateHistoryBySession
     * @function
     */
    t.list.field('spotTeamBestRateHistoryBySession', {
      type: 'SpotBestRateHistory',
      args: {
        sessionId: intArg(),
      },
      resolve: async (_, args, context) => {
        const item = await context.prisma.spotTeamBestRateHistory.findMany({
          where: {
            sessionId: args.sessionId,
          },
          orderBy: {
            id: 'asc',
          },
        })
        return item
      },
    })

    /**
     * Retrieves a list of spot rate histories for the specified session ID.
     * @param {int} sessionId - The ID of the session.
     * @returns {GeneralSpotQuotation[]} List of spot rate histories for the specified session ID.
     * @memberOf SpotRateQuery
     * @name spotRateHistoryBySession
     * @function
     */
    t.list.field('spotRateHistoryBySession', {
      type: 'GeneralSpotQuotation',
      args: {
        sessionId: intArg(),
      },
      resolve: async (_, args, context) => {
        const item = await context.prisma.generalSpotQuotation.findMany({
          where: {
            sessionId: args.sessionId,
          },
          orderBy: {
            id: 'asc',
          },
        })
        return item
      },
    })

    // end change
  },
})

const updateCrossRate = async (context, sessionCurrency, data, user) => {
  // get all the cross currency that contains the given currencyId
  const crossSessionCurrencies = await context.prisma.sessionCurrency.findMany({
    where: {
      sessionId: session.id,
      AND: [
        {
          OR: [
            { baseCurrencyId: sessionCurrency.currencyId },
            { currencyId: sessionCurrency.currencyId },
          ],
        },
        {
          baseCurrencyId: {
            not: sessionCurrency.baseCurrencyId,
          },
        },
      ],
    },
  })

  if (!crossSessionCurrencies) {
    return null
  }

  crossSessionCurrencies.map(async (crossSessionCurrency) => {
    let crossValue = null
    let sCurrencyId = null
    let sBaseCurrencyId = null
    let spotCrossValue = null
    let value = null
    if (crossSessionCurrency.baseCurrencyId === sessionCurrency.currencyId) {
      // find the sessionCurrencyId of the counter party cross
      sCurrencyId = await context.prisma.sessionCurrency.findUnique({
        where: {
          sessionId_currencyId_baseCurrencyId: {
            baseCurrencyId: sessionCurrency.baseCurrencyId,
            currencyId: crossSessionCurrency.currencyId,
            sessionId: sessionCurrency.sessionId,
          },
        },
      })
      // get the spotRate of the counter party cross
      spotCrossValue = await context.prisma.spotTeamMarketRate.findFirst({
        where: {
          sessionCurrencyId: sCurrencyId.id,
          userTeamId: user,
        },
      })
      if (spotCrossValue) {
        // find the counter currency value with the default currency
        crossValue = await context.prisma.spotRate.create({
          data: {
            sessionCurrencyId: crossSessionCurrency.id,
            buy: spotCrossValue.buy / data.sell,
            sell: spotCrossValue.sell / data.buy,
            userTeamId: user,
          },
        })

        value = await context.prisma.spotTeamMarketRate.findFirst({
          where: {
            id: crossValue.id,
          },
        })

        context.pubsub.publish('SPOT_MARKET', {
          data: { ...value },
        })

        context.pubsub.publish('SPOT_PRICE', {
          data: { ...value },
        })

        context.pubsub.publish('ADMIN_MARKET_RATE', {
          data: { ...value, market: 1 },
        })
      }
    } else {
      // find the sessionCurrencyId of the counter party cross
      sBaseCurrencyId = await context.prisma.sessionCurrency.findUnique({
        where: {
          sessionId_currencyId_baseCurrencyId: {
            baseCurrencyId: sessionCurrency.baseCurrencyId,
            currencyId: crossSessionCurrency.baseCurrencyId,
            sessionId: sessionCurrency.sessionId,
          },
        },
      })
      // get the spotRate of the counter party cross
      spotCrossValue = await context.prisma.spotTeamMarketRate.findFirst({
        where: {
          sessionCurrencyId: sBaseCurrencyId.id,
          userTeamId: user,
        },
      })

      if (spotCrossValue) {
        // find the counter currency value with the default currency
        crossValue = await context.prisma.spotRate.create({
          data: {
            sessionCurrencyId: crossSessionCurrency.id,
            buy: data.buy / spotCrossValue.sell,
            sell: data.sell / spotCrossValue.buy,
            userTeamId: user,
          },
        })

        value = await context.prisma.spotTeamMarketRate.findFirst({
          where: {
            id: crossValue.id,
          },
        })

        context.pubsub.publish('SPOT_MARKET', {
          data: { ...value },
        })

        context.pubsub.publish('SPOT_PRICE', {
          data: { ...value },
        })

        context.pubsub.publish('ADMIN_MARKET_RATE', {
          data: { ...value, market: 1 },
        })
      }
    }
  })
}

module.exports = { Mutation, Query }
