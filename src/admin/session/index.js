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
const { DateTime } = require('../../utils/types')
const { getUserType, getUserId } = require('../../auth/jwt')
const { GraphQLError } = require('graphql')
const { Position } = require('../../objects/session')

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
          return context.prisma.session.findMany({
            include: {
              news: true,
              spread: true,
              graph: true,
              users: true,
            },
            orderBy: {
              id: 'desc',
            },
          })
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
                users: true,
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

    t.nonNull.list.nonNull.field('loadMarketBySessionId', {
      type: 'MarketSession',
      args: {
        sessionId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const userType = getUserType(context)
        if (userType == 2) {
          return context.prisma.marketSession.findMany({
            where: {
              sessionId: args.sessionId,
            },
          })
        }
      },
    })

    t.list.field('loadSessionCurrenciesByMarket', {
      type: 'SessionRate',
      args: {
        sessionId: nonNull(intArg()),
        marketId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const userType = getUserType(context)
        if (userType == 2) {
          let currencyIds = null
          if (args.marketId == 1) {
            currencyIds = await context.prisma.sessionRate.findMany({
              where: {
                sessionId: args.sessionId,
              },
              distinct: ['sessionCurrencyId'],
              include: {
                currency: true,
              },
              orderBy: {
                sessionCurrencyId: 'desc',
              },
            })
          } else if (args.marketId == 2) {
            currencyIds = await context.prisma.sessionRate.findMany({
              where: {
                sessionId: args.sessionId,
              },
              distinct: ['sessionCurrencyId'],
              include: {
                currency: true,
              },
              orderBy: {
                sessionCurrencyId: 'desc',
              },
            })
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
          }
          return currencyIds
        }
      },
    })

    t.field('loadSessionLimitById', {
      type: 'Session',
      args: {
        sessionId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const userType = getUserType(context)
        if (userType == 2) {
          return context.prisma.session.findUnique({
            where: {
              id: args.sessionId,
            },
          })
        }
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
    // t.nonNull.field('editDirectAmount', {
    //   type: 'Session',
    //   args: {
    //     sessionId: nonNull(intArg()),
    //     directAmount: nonNull(intArg()),
    //   },
    //   resolve: async (_, args, context) => {
    //     console.log('rani hna')
    //     const session = await context.prisma.session.update({
    //       where: {
    //         id: args.sessionId,
    //       },
    //       data: {
    //         direct: args.directAmount,
    //       },
    //     })
    //     if (!session)
    //       return new GraphQLError(`Could not find session with id: ${args.sid}`)

    //     return session
    //   },
    // })

    /**
     * Adds session rates for currencies and tenors to a session.
     * @param {CurrencyRateInput[]} args.data - The list of session rate inputs.
     * @param {int} args.sid - The ID of the session.
     * @param {int} args.currentMarket - The ID of the current market.
     * @returns {Boolean} True if the session rates were added successfully, false otherwise.
     * @memberOf SessionMutations
     * @name addSessionRate
     * @function
     */
    t.field('addSessionRate', {
      type: 'Boolean',
      args: {
        data: list(arg({ type: 'CurrencyRateInput' })),
        sid: nonNull(intArg()),
        currentMarket: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const data = args.data
        const userId = getUserId(context)

        // get the session from the sid
        const session = await context.prisma.session.findUnique({
          where: {
            id: args.sid,
          },
        })

        // check if he is an admin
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

        // get the UserSession that are inside the Session
        const userSessions = await context.prisma.userSession.findMany({
          where: {
            sessionId: args.sid,
            login: true,
          },
        })

        const list_userSession = []

        userSessions.map(async (userSession) => {
          list_userSession.push(userSession.id)
        })

        let value = null

        for (let i = 0; i < data.length; i++) {
          const sessionCurrencyId = data[i].sessionCurrencyId
          const spotRate = data[i].spotRate
          const mmkRate = data[i].mmkRate
          if (args.currentMarket == 1 || args.currentMarket == 2) {
            value = await context.prisma.sessionRate.create({
              data: {
                rate: spotRate,
                sessionCurrencyId: sessionCurrencyId,
                sessionId: args.sid,
              },
            })

            await context.pubsub.publish('SESSION_RATE', {
              data: value,
            })
          }

          if (args.currentMarket == 3 || args.currentMarket == 2) {
            const data = []
            // get the currencyId
            const sessionCurrency =
              await context.prisma.defaultSessionCurrencyView.findUnique({
                where: {
                  id: sessionCurrencyId,
                },
              })
            if (sessionCurrency) {
              const tenors = await context.prisma.tenor.findMany({})
              let item = tenors.map((tenor, i) => ({
                rate: mmkRate,
                currencyId: sessionCurrency.currencyId,
                sessionId: args.sid,
                tenorId: tenor.id,
              }))

              value = await context.prisma.sessionMmkRate.createMany({
                data: item,
              })

              value = await context.prisma.sessionMmkRate.findMany({
                where: {
                  sessionId: args.sid,
                  currencyId: sessionCurrency.currencyId,
                },
              })

              await context.pubsub.publish('SESSION_MMK_RATE', {
                data: value,
              })
            }
          }

          await initGame({
            prisma: context.prisma,
            userSessionsId: list_userSession,
            sessionId: args.sid,
            defaultCurrencyId: session.defaultCurrencyId,
            market: args.currentMarket,
          })

          if (args.currentMarket == 1) {
            const spotPosition = await context.prisma.spotPosition.findMany({
              where: {
                sessionId: args.sid,
                sessionCurrencyId: sessionCurrencyId,
                userSessionId: {
                  in: list_userSession,
                },
              },
            })
            await context.pubsub.publish('SPOT_POSITION', {
              data: spotPosition,
            })
          }

          if (args.currentMarket == 3) {
            const mmkPosition = await context.prisma.mmkPosition.findMany({
              where: {
                sessionId: args.sid,
                currencyId: sessionCurrency.currencyId,
                userSessionId: {
                  in: list_userSession,
                },
              },
            })
            await context.pubsub.publish('MMK_POSITION', {
              data: mmkPosition,
            })
          }

          if (args.currentMarket == 2) {
            const fwdRateView = await context.prisma.fwdRateView.findMany({
              where: {
                sessionId: args.sid,
              },
            })
            const fwdPosition = await context.prisma.fwdPosition.findMany({
              where: {
                sessionId: args.sid,
                sessionCurrencyId: sessionCurrencyId,
                userSessionId: {
                  in: list_userSession,
                },
              },
            })
            await context.pubsub.publish('FWD_RATE_VIEW', {
              data: fwdRateView,
            })

            await context.pubsub.publish('FWD_POSITION', {
              data: fwdPosition,
            })
          }

          const sessionCurrency =
            await context.prisma.sessionCurrency.findUnique({
              where: {
                id: sessionCurrencyId,
              },
            })

          await context.pubsub.publish('CURRENCY', {
            data: { ...currency, marketId: args.currentMarket },
          })
        }

        return value ? true : false
      },
    })

    t.field('addMarket', {
      type: 'Boolean',
      args: {
        data: list(arg({ type: 'CurrencyRateInput' })),
        marketId: nonNull(intArg()),
        sid: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        // get the session
        const session = await context.prisma.session.findUnique({
          where: {
            id: args.sid,
          },
        })

        const data = args.data

        // get the userSession that are inside the Session
        const userSessions = await context.prisma.userSession.findMany({
          where: {
            sessionId: args.sid,
          },
        })

        const list_userSession = []

        userSessions.map(async (userSession) => {
          list_userSession.push(userSession.id)
        })

        // add the new market to the session
        const new_market = await context.prisma.marketSession.create({
          data: {
            sessionId: args.sid,
            marketId: args.marketId,
          },
        })

        let value = null

        for (let i = 0; i < data.length; i++) {
          const sessionCurrencyId = data[i].sessionCurrencyId
          const spotRate = parseInt(data[i].spotRate)
          const mmkRate = data[i].mmkRate
          if (args.marketId == 1 || args.marketId == 2) {
            value = await context.prisma.sessionRate.create({
              data: {
                rate: spotRate,
                sessionCurrencyId: sessionCurrencyId,
                sessionId: args.sid,
              },
            })
          }
          if (args.marketId == 3 || args.marketId == 2) {
            const data = []
            // get the sessionCurrency
            const sessionCurrency =
              await context.prisma.sessionCurrency.findUnique({
                where: {
                  id: sessionCurrencyId,
                },
              })
            const tenors = await context.prisma.tenor.findMany({})
            let item = tenors.map((tenor, i) => ({
              rate: mmkRate,
              currencyId: sessionCurrency.currencyId,
              sessionId: args.sid,
              tenorId: tenor.id,
            }))

            value = await context.prisma.sessionMmkRate.createMany({
              data: item,
            })
          }

          await initGame({
            prisma: context.prisma,
            userSessionsId: list_userSession,
            sessionId: args.sid,
            defaultCurrencyId: session.defaultCurrencyId,
            market: args.marketId,
          })
        }

        // get the currencies
        // const currencies = await context.prisma.currency.findMany({})

        await context.pubsub.publish('ADD_MARKET', {
          data: new_market,
        })

        // await context.pubsub.publish('CURRENCY_MARKET', {
        //   data: currencies,
        // })

        return new_market ? true : false
      },
    })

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
          await context.pubsub.publish('SESSION_CONFIG', {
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

const initGame = async ({
  prisma,
  market,
  userSessionsId,
  sessionId,
  currencyId,
}) => {
  const data = []
  if (market == 1) {
    const rate = await prisma.spotLastSessionRate.findFirst({
      where: {
        sessionId: sessionId,
        currencyId: currencyId,
      },
    })
    let item = userSessionsId.map((userSessionId, i) => ({
      avgSell: rate.rate,
      avgBuy: rate.rate,
      currencyId: currencyId,
      userSessionId: userSessionId,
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
      userSessionsId.map((userSessionId) => ({
        avgLoan: rateObj.rate,
        avgDeposit: rateObj.rate,
        currencyId: currencyId,
        userSessionId: userSessionId,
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
        currencyId: currencyId,
      },
    })
    const item = rate.flatMap((rateObj) =>
      userSessionsId.map((userSessionId) => ({
        avgBid: rateObj.rate,
        avgAsk: rateObj.rate,
        currencyId: currencyId,
        userSessionId: userSessionId,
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
}

module.exports = {
  Query,
  Mutation,
}
