const {
  objectType,
  nonNull,
  intArg,
  arg,
  list,
  floatArg,
  stringArg,
  booleanArg,
} = require('nexus')
const { DateTime, updateUsersGame } = require('../../utils/types')
const { getUserType, getUserId } = require('../../auth/jwt')
const { GraphQLError } = require('graphql')
const { Position } = require('../../objects/session')

function delay(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds))
}

/**
 * @namespace SessionQueries
 */

const Query = objectType({
  name: 'Query',
  definition(t) {
    /**
     * Loads a list of sessions based on the user type.
     * For superusers, it returns all sessions with detailed information.
     * For admin users, it returns sessions associated with the admin user.
     * @returns {Session[]} The list of sessions.
     * @memberOf SessionQueries
     * @name loadSessions
     * @function
     */
    t.nonNull.list.nonNull.field('loadSessions', {
      type: 'Session',
      resolve: async (_, args, context) => {
        const userType = getUserType(context)
        const adminId = getUserId(context)
        if (userType == 2) {
          const sessions = await context.prisma.session.findMany({
            include: {
              news: true,
              spread: true,
              graph: true,
              team: {
                include: {
                  userTeam: {
                    include: {
                      user: true,
                    },
                  },
                },
              },
            },
            orderBy: {
              id: 'desc',
            },
          })

          return sessions
        }
        const values = await context.prisma.adminSession.findMany({
          where: {
            adminId: adminId,
          },
          orderBy: {
            session: {
              id: 'desc',
            },
          },
          include: {
            session: {
              include: {
                news: true,
                spread: true,
                graph: true,
                team: {
                  include: {
                    userTeam: {
                      include: {
                        user: true,
                      },
                    },
                  },
                },
              },
            },
          },
        })
        const sessions = []
        values.map((v, i) => {
          sessions.push(v.session)
        })
        return sessions
      },
    })

    /**
     * Retrieves a list of markets associated with a given session. Only accessible by admin and superuser.
     * @param {int} sessionId - The ID of the session to retrieve.
     * @returns {Promise<MarketSession[]>} The list of markets for the given session.
     * @memberOf SessionQueries
     * @name loadMarketBySessionId
     * @function
     */
    t.nonNull.list.nonNull.field('loadMarketBySessionId', {
      type: 'MarketSession',
      args: {
        sessionId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const userType = getUserType(context)
        if (userType == 2 || userType == 1) {
          return context.prisma.marketSession.findMany({
            where: {
              sessionId: args.sessionId,
            },
          })
        } else {
          return new GraphQLError('You are not allowed to do that')
        }
      },
    })

    /**
     * Retrieves a list of session currencies for a given session and market. Only accessible by superuser.
     * @param {int} sessionId - The ID of the session to retrieve.
     * @param {int} marketId - The ID of the market to retrieve.
     * @returns {Promise<SessionRates[]>} The list of session currencies for the given session and market.
     * @memberOf SessionQueries
     * @name loadSessionCurrenciesByMarket
     * @function
     */
    t.nonNull.list.nonNull.field('loadSessionCurrenciesByMarket', {
      type: 'SessionRates',
      args: {
        sessionId: nonNull(intArg()),
        marketId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const userType = getUserType(context)
        if (!userType) {
          return new GraphQLError('Unauthorized, please login again')
        }
        const session = await context.prisma.session.findUnique({
          where: {
            id: args.sessionId,
          },
        })
        if (userType == 2) {
          let currencyIds = null
          if (args.marketId == 1) {
            currencyIds = await context.prisma.sessionRate.findMany({
              where: {
                sessionId: args.sessionId,
                sessionCurrency: {
                  baseCurrencyId: session.defaultCurrencyId,
                },
              },
              distinct: ['sessionCurrencyId'],
              include: {
                sessionCurrency: {
                  include: { currency: true },
                },
              },
              orderBy: {
                sessionCurrencyId: 'desc',
              },
            })

            return currencyIds.map((v) => ({
              ...v,
              marketType: 1,
            }))
          } else if (args.marketId == 2) {
            currencyIds = await context.prisma.sessionRate.findMany({
              where: {
                sessionId: args.sessionId,
              },
              distinct: ['sessionCurrencyId'],
              include: {
                sessionCurrency: true,
              },
              orderBy: {
                sessionCurrencyId: 'desc',
              },
            })
            return currencyIds.map((v) => ({
              ...v,
              marketType: 2,
            }))
          } else {
            currencyIds = await context.prisma.sessionMmkRate.findMany({
              where: {
                sessionId: args.sessionId,
              },
              distinct: ['currencyId'],
              include: {
                currency: true,
              },
              orderBy: {
                currencyId: 'desc',
              },
            })
            return currencyIds.map((v) => ({
              ...v,
              marketType: 3,
            }))
          }
        }
      },
    })

    /**
     * Retrieves a session limit by its ID. Only accessible by superuser.
     * @param {number} sessionId - The ID of the session to retrieve.
     * @returns {Promise<Session | null>} The session with the given ID, or null if not found.
     * @memberOf SessionQueries
     * @name loadSessionLimitById
     * @function
     */
    t.field('loadSessionLimitById', {
      type: 'Session',
      args: {
        sessionId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const userType = getUserType(context)
        if (!userType) {
          return new GraphQLError('Unauthorized, please login again')
        }
        if (userType == 2) {
          return context.prisma.session.findUnique({
            where: {
              id: args.sessionId,
            },
          })
        }
      },
    })

    /**
     * Retrieves the total number of sessions.
     * @returns {Promise<number>} The total number of sessions.
     * @memberOf SessionQueries
     * @name getSessionCount
     * @function
     */
    t.nonNull.field('getSessionCount', {
      type: 'Int',
      resolve: async (_, __, context) => {
        return context.prisma.session.count()
      },
    })

    /**
     * Retrieves the total number of traders.
     * @returns {Promise<number>} The total number of traders.
     * @memberOf SessionQueries
     * @name getTraderCount
     * @function
     */
    t.nonNull.field('getTraderCount', {
      type: 'Int',
      resolve: async (_, __, context) => {
        return context.prisma.user.count({
          where: {
            role: true,
          },
        })
      },
    })
  },
})

/**
 * @namespace SessionMutations
 */

const Mutation = objectType({
  name: 'Mutation',
  definition(t) {
    /**
     * Adds session rates for currencies and tenors to a session.
     * @param {CurrencyRateInput[]} data - The list of session rate inputs.
     * @param {int} sid - The ID of the session.
     * @param {int} currentMarket - The ID of the current market.
     * @returns {Boolean} True if the session rates were added successfully, false otherwise.
     * @memberOf SessionMutations
     * @name addSessionRate
     * @function
     */
    t.nonNull.list.nonNull.field('addSessionRate', {
      type: 'SessionMmkRate',
      args: {
        data: list(arg({ type: 'CurrencyRateInput' })),
        sid: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        try {
          let data = args.data.map((obj) => ({ ...obj }))
          const userId = getUserId(context)

          if (!userId) {
            return new GraphQLError('User not found')
          }

          // get the session info from the sessionId
          const session = await context.prisma.session.findUnique({
            where: {
              id: args.sid,
            },
          })

          if (!session) {
            return new GraphQLError('Session not found')
          }

          // check if  he is an admin
          const admin = await context.prisma.admin.findUnique({
            where: {
              userId: userId,
            },
          })

          if (!admin) {
            return new GraphQLError(
              'you do not have a permission to add a session rate',
            )
          }

          // get the UserTeam that are inside the Session and logged in
          const userTeams = await context.prisma.userTeamDetails.findMany({
            where: {
              sessionId: args.sid,
              login: true,
            },
          })

          const list_userTeam = []

          await userTeams.map(async (userTeam) => {
            await list_userTeam.push(userTeam.id)
          })

          let sessionCurrency = null
          let value = null

          for (let i = 0; i < data.length; i++) {
            const currencyId = data[i].currencyId
            const spotRate = data[i].spotRate
            const mmkRate = data[i].mmkRate

            sessionCurrency = await context.prisma.sessionCurrency.findUnique({
              where: {
                sessionId_currencyId_baseCurrencyId: {
                  sessionId: args.sid,
                  currencyId: currencyId,
                  baseCurrencyId: session.defaultCurrencyId,
                },
              },
            })

            if (spotRate && !sessionCurrency) {
              sessionCurrency = await context.prisma.sessionCurrency.create({
                data: {
                  sessionId: args.sid,
                  baseCurrencyId: session.defaultCurrencyId,
                  currencyId: currencyId,
                },
              })

              value = await context.prisma.sessionRate.create({
                data: {
                  rate: spotRate,
                  sessionCurrencyId: sessionCurrency.id,
                  sessionId: args.sid,
                },
              })

              context.pubsub.publish('SESSION_RATE', {
                data: value,
              })

              initGame({
                prisma: context.prisma,
                userTeamsId: list_userTeam,
                sessionId: args.sid,
                sessionCurrencyId: sessionCurrency.id,
                market: 1,
              })
            }

            if (mmkRate) {
              const data = []
              const tenors = await context.prisma.tenor.findMany({})
              let item = await tenors.map((tenor, i) => ({
                rate: mmkRate,
                currencyId: currencyId,
                sessionId: args.sid,
                tenorId: tenor.id,
              }))

              value = await context.prisma.sessionMmkRate.createMany({
                data: item,
              })

              value = await context.prisma.sessionMmkRate.findMany({
                where: {
                  sessionId: args.sid,
                  currencyId: currencyId,
                },
              })

              context.pubsub.publish('SESSION_MMK_RATE', {
                data: value,
              })

              initGame({
                prisma: context.prisma,
                userTeamsId: list_userTeam,
                sessionId: args.sid,
                currencyId: currencyId,
                market: 3,
              })

              sessionCurrency = await context.prisma.sessionCurrency.findMany({
                where: {
                  sessionId: args.sid,
                  OR: [
                    { currencyId: currencyId },
                    { baseCurrencyId: currencyId },
                  ],
                },
              })

              sessionCurrency.map((v) => {
                initGame({
                  prisma: context.prisma,
                  userTeamsId: list_userTeam,
                  sessionId: args.sid,
                  sessionCurrencyId: v.id,
                  market: 2,
                })
              })

              const fwdLastSessionRate =
                await context.prisma.fwdLastSessionRate.findMany({
                  where: {
                    sessionId: args.sid,
                    sessionCurrencyId: sessionCurrency.id,
                  },
                })

              context.pubsub.publish('SESSION_FWD_RATE', {
                data: fwdLastSessionRate,
              })

              // updateUsersGame({
              //   prisma: context.prisma,
              //   sessionId: args.sid,
              //   sessionCurrencyId: sessionCurrency.id,
              //   market: 2,
              // })
            }

            const spotPosition = await context.prisma.spotPosition.findMany({
              where: {
                sessionId: args.sid,
                currencyId: currencyId,
                userTeamId: {
                  in: list_userTeam,
                },
              },
            })
            context.pubsub.publish('SPOT_POSITION', {
              data: spotPosition,
            })

            const mmkPosition = await context.prisma.mmkPosition.findMany({
              where: {
                sessionId: args.sid,
                currencyId: currencyId,
                userTeamId: {
                  in: list_userTeam,
                },
              },
            })
            context.pubsub.publish('MMK_POSITION', {
              data: mmkPosition,
            })

            const fwdPosition = await context.prisma.fwdPosition.findMany({
              where: {
                sessionId: args.sid,
                currencyId: currencyId,
                userTeamId: {
                  in: list_userTeam,
                },
              },
            })

            context.pubsub.publish('FWD_POSITION', {
              data: fwdPosition,
            })

            // const currency = await context.prisma.currency.findUnique({
            //   where: {
            //     id: currencyId,
            //   },
            // })

            // await context.pubsub.publish('CURRENCY', {
            //   data: { ...currency, marketId: args.currentMarket },
            // })
          }

          return value
        } catch (error) {
          console.error('Error in addSessionRate resolver:', error)
          return new GraphQLError(
            'An unexpected error occurred while adding session rate',
          )
        }
      },
    })

    /**
     * Add a new market to a session
     * @param {CurrencyRateInput[]} data - The data to add to the session
     * @param {int} marketId - The ID of the market to add
     * @param {int} sid - The ID of the session to add the market to
     * @returns {Promise<MarketSession>} - The newly created market session
     * @memberOf SessionMutations
     * @name addMarket
     * @function
     */
    t.field('addMarket', {
      type: 'MarketSession',
      args: {
        data: list(arg({ type: 'CurrencyRateInput' })),
        marketId: nonNull(intArg()),
        sid: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        try {
          // get the session
          const session = await context.prisma.session.findUnique({
            where: {
              id: args.sid,
            },
          })

          if (!session) {
            return new GraphQLError('Session not found')
          }

          const data = args.data

          // get the userTeam that are inside the Session
          const userTeams = await context.prisma.userTeamDetails.findMany({
            where: {
              sessionId: args.sid,
            },
          })

          const list_userTeam = []

          userTeams.map(async (userTeam) => {
            list_userTeam.push(userTeam.id)
          })

          let new_market

          try {
            // add the new market to the session
            new_market = await context.prisma.marketSession.create({
              data: {
                sessionId: args.sid,
                marketId: args.marketId,
              },
            })
          } catch (error) {
            return new GraphQLError(`Market already created`)
          }

          let value = null
          const list_added_currency = []

          for (let i = 0; i < data.length; i++) {
            const currencyId = data[i].currencyId
            const baseCurrencyId = session.defaultCurrencyId
            const spotRate = data[i].spotRate
            const mmkRate = data[i].mmkRate
            let sessionCurrency = null

            // get the sessionCurrency
            sessionCurrency = await context.prisma.sessionCurrency.findUnique({
              where: {
                sessionId_currencyId_baseCurrencyId: {
                  sessionId: args.sid,
                  currencyId: currencyId,
                  baseCurrencyId: baseCurrencyId,
                },
              },
            })

            if (!sessionCurrency && currencyId !== session.defaultCurrencyId) {
              sessionCurrency = await context.prisma.sessionCurrency.create({
                data: {
                  sessionId: args.sid,
                  baseCurrencyId: baseCurrencyId,
                  currencyId: currencyId,
                },
              })
              await context.prisma.sessionRate.create({
                data: {
                  rate: spotRate,
                  sessionCurrencyId: sessionCurrency.id,
                  sessionId: args.sid,
                },
              })
              await initGame({
                prisma: context.prisma,
                userTeamsId: list_userTeam,
                sessionId: args.sid,
                sessionCurrencyId: sessionCurrency.id,
                market: 1,
              })
            }

            if (mmkRate) {
              const tenors = await context.prisma.tenor.findMany({})
              let item = tenors.map((tenor, i) => ({
                rate: mmkRate,
                currencyId: currencyId,
                sessionId: args.sid,
                tenorId: tenor.id,
              }))

              await context.prisma.sessionMmkRate.createMany({
                data: item,
              })

              await initGame({
                prisma: context.prisma,
                userTeamsId: list_userTeam,
                sessionId: args.sid,
                market: args.marketId,
                currencyId: currencyId,
              })

              if (currencyId !== session.defaultCurrencyId) {
                list_added_currency.push(currencyId)
              }
            }
          }

          // n'ajouiw traitements data.currencies --> list currencies

          if (list_added_currency.length > 0) {
            sessionCurrency = await context.prisma.sessionCurrency.findMany({
              where: {
                sessionId: args.sid,
                currencyId: {
                  in: list_added_currency,
                },
              },
            })

            sessionCurrency.forEach(async (v) => {
              await initGame({
                prisma: context.prisma,
                userTeamsId: list_userTeam,
                sessionId: args.sid,
                market: 2,
                sessionCurrencyId: v.id,
              })
            })
          }

          context.pubsub.publish('ADD_MARKET', {
            data: new_market,
          })

          return new_market
        } catch (error) {
          console.error('Error in addMarket resolver:', error)
          return new GraphQLError(
            'An unexpected error occurred while adding the market',
          )
        }
      },
    })

    /**
     * Update a session config with a limit
     * @param {int} sessionId - The id of the session
     * @param {int} amount - The amount of the limit
     * @returns {Session} - The updated session
     * @memberOf SessionMutations
     * @name updateSessionConfigLimit
     * @function
     */
    t.field('updateSessionConfigLimit', {
      type: 'Session',
      args: {
        sessionId: nonNull(intArg()),
        amount: intArg(),
      },
      resolve: async (_, args, context) => {
        const userType = getUserType(context)
        if (userType == 2) {
          await context.prisma.sessionConfig.update({
            where: {
              sessionId: args.sessionId,
            },
            data: {
              playWithLimit: args.amount ? true : false,
            },
          })
          const session = await context.prisma.session.update({
            where: {
              id: args.sessionId,
            },
            data: {
              positionLimit: args.amount ? args.amount : 0,
            },
          })
          context.pubsub.publish('SESSION_CONFIG', {
            data: session,
          })
          return session
        } else {
          return new GraphQLError(
            `You're not allowed to do that thanks for your comprehension`,
          )
        }
      },
    })
  },
})

/**
 * Initializes a game session for the given users and session.
 * It creates a record in the `SpotUserScore` table for each user and session.
 * The initial values are the last rate of the session.
 * @param {int} market - The market to initialize the game for.
 * @param {int[]} userTeamsId - The IDs of the users that are part of the session.
 * @param {int} sessionId - The ID of the session to initialize the game for.
 * @param {int} sessionCurrencyId - The ID of the session currency to use.
 * @param {int} currencyId - The ID of the currency to use.
 * @returns {Promise<void>}
 */
const initGame = async ({
  prisma,
  market,
  userTeamsId,
  sessionId,
  sessionCurrencyId = null,
  currencyId = null,
}) => {
  try {
    const data = []

    if (market == 1) {
      const rate = await prisma.spotLastSessionRate.findFirst({
        where: {
          sessionId: sessionId,
          sessionCurrencyId: sessionCurrencyId,
        },
      })
      let item = userTeamsId.map((userTeamId, i) => ({
        avgSell: rate.rate,
        avgBuy: rate.rate,
        sessionCurrencyId: sessionCurrencyId,
        userTeamId: userTeamId,
      }))
      data.push(
        prisma.spotUserScore.createMany({
          data: item,
        }),
      )
    } else if (market == 3) {
      const rate = await prisma.mmkLastSessionRate.findMany({
        where: {
          sessionId: sessionId,
          currencyId: currencyId,
        },
      })

      const item = rate.flatMap((rateObj) =>
        userTeamsId.map((userTeamId) => ({
          avgLoan: rateObj.rate,
          avgDeposit: rateObj.rate,
          currencyId: currencyId,
          userTeamId: userTeamId,
          tenorId: rateObj.tenorId,
        })),
      )
      data.push(
        prisma.mmkUserScore.createMany({
          data: item,
        }),
      )
    } else if (market == 2) {
      const rate = await prisma.fwdLastSessionRate.findMany({
        where: {
          sessionId: sessionId,
          sessionCurrencyId: sessionCurrencyId,
        },
      })
      const item = rate.flatMap((rateObj) =>
        userTeamsId.map((userTeamId) => ({
          avgBid: rateObj.rate,
          avgAsk: rateObj.rate,
          sessionCurrencyId: sessionCurrencyId,
          userTeamId: userTeamId,
          tenorId: rateObj.tenorId,
        })),
      )
      data.push(
        prisma.fwdUserScore.createMany({
          data: item,
        }),
      )
    }
    if (data.length > 0) {
      await prisma.$transaction(data)
    }
  } catch (error) {
    console.error('Error in initGame function:', error)
    throw new Error(`Failed to initialize game`)
  }
}

module.exports = {
  Query,
  Mutation,
}
