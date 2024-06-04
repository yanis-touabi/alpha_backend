const {
  stringArg,
  extendType,
  nonNull,
  intArg,
  floatArg,
  arg,
  list,
} = require('nexus')
const { getUserId } = require('../auth/jwt')
const { updateUsersGame } = require('../utils/types')

const Mutation = extendType({
  type: 'Mutation',
  definition(t) {
    t.list.nonNull.field('addSessionCurrency', {
      type: 'SpotLastSessionRate',
      args: {
        data: list(arg({ type: 'SessionRateInput' })),
        sid: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const { sid, data } = args
        const userId = getUserId(context)

        if (data.length === 0) {
          throw new Error('You must provide at least one exchange rate.')
        }

        // Validate that the session exists
        const session = await context.prisma.session.findUnique({
          where: {
            id: sid,
          },
        })

        if (!session) {
          throw new Error(`Session with id ${sid} does not exist.`)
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

        const sessionRateToInsert = []

        // Prepare session currencies and rates
        const sessionCurrencies = await Promise.all(
          data.map(async (rateData) => {
            const { baseCurrencyId, currencyId, rate } = rateData

            let sessionCurrency =
              await context.prisma.sessionCurrency.findFirst({
                where: {
                  sessionId: sid,
                  baseCurrencyId,
                  currencyId,
                },
              })

            if (!sessionCurrency) {
              sessionCurrency = await context.prisma.sessionCurrency.create({
                data: {
                  sessionId: sid,
                  baseCurrencyId,
                  currencyId,
                },
              })
            }

            await sessionRateToInsert.push({
              sessionId: sid,
              rate,
              sessionCurrencyId: sessionCurrency.id,
            })

            return {
              sessionCurrencyId: sessionCurrency.id,
              baseCurrencyId,
              currencyId,
            }
          }),
        )

        // Insert session rates
        await context.prisma.sessionRate.createMany({
          data: sessionRateToInsert,
        })

        // get the UserSession that are inside the Session
        const userSessions = await context.prisma.userSession.findMany({
          where: {
            sessionId: sid,
            login: true,
          },
        })

        const list_userSession = []

        userSessions.map(async (userSession) => {
          list_userSession.push(userSession.id)
        })

        let sessionRate = null
        let spotPosition = []
        let currencyIds = null

        // Update users' game and fetch inserted rates
        const insertedRates = await Promise.all(
          sessionCurrencies.map(
            async ({ sessionCurrencyId, baseCurrencyId, currencyId }) => {
              await updateUsersGame({
                prisma: context.prisma,
                sessionId: sid,
                sessionCurrencyId: sessionCurrencyId,
                marketId: 1,
              })

              sessionRate = await context.prisma.spotLastSessionRate.findFirst({
                where: {
                  sessionId: sid,
                  sessionCurrencyId: sessionCurrencyId,
                },
              })

              context.pubsub.publish('SESSION_RATE', {
                data: sessionRate,
              })

              // spotUserScore = await context.prisma.spotUserScore.findMany({
              //   where: {
              //     sessionCurrencyId: sessionCurrencyId,
              //     userSessionId: {
              //       in: list_userSession,
              //     },
              //   },
              // })

              // context.pubsub.publish('SPOT_USER_SCORE', {
              //   data: { spotUserScore, sessionId: sid },
              // })

              spotPosition = await context.prisma.spotPosition.findMany({
                where: {
                  sessionId: sid,
                  sessionCurrencyId: sessionCurrencyId,
                  userSessionId: {
                    in: list_userSession,
                  },
                },
              })

              await context.pubsub.publish('SPOT_POSITION', {
                data: spotPosition,
              })

              // check if the currency of the cross exists in the mmk so we can initialize them in forward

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

              let mmkCurrencies = []

              currencyIds.map((v) => mmkCurrencies.push(v.currencyId))

              console.log('currencyIds', mmkCurrencies)
              console.log('currencyId', currencyId)
              console.log('baseCurrencyId', baseCurrencyId)

              if (
                mmkCurrencies.includes(currencyId) &&
                mmkCurrencies.includes(baseCurrencyId)
              ) {
                console.log('rani hna')
                await updateUsersGame({
                  prisma: context.prisma,
                  sessionId: sid,
                  sessionCurrencyId: sessionCurrencyId,
                  marketId: 2,
                })

                console.log('avancite')

                let sessionFwdRate =
                  await context.prisma.fwdLastSessionRate.findMany({
                    where: {
                      sessionId: sid,
                      sessionCurrencyId: sessionCurrencyId,
                    },
                  })

                console.log('sessionFwdRate', sessionFwdRate)

                context.pubsub.publish('SESSION_FWD_RATE', {
                  data: sessionFwdRate,
                })

                let fwdPosition = await context.prisma.fwdPosition.findMany({
                  where: {
                    sessionId: sid,
                    sessionCurrencyId: sessionCurrencyId,
                    userSessionId: {
                      in: list_userSession,
                    },
                  },
                })

                await context.pubsub.publish('FWD_POSITION', {
                  data: fwdPosition,
                })
              }

              return spotPosition
            },
          ),
        )

        return sessionRate
      },
    })

    t.nonNull.field('updateSessionCurrency', {
      type: 'SessionRate',
      args: {
        baseCurrencyId: nonNull(intArg()),
        cid: nonNull(intArg()),
        value: nonNull(floatArg()),
        sid: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        // create a new instance in Session Currency
        const sessionCurrency = await context.prisma.sessionCurrency.findUnique(
          {
            where: {
              sessionId_currencyId_baseCurrencyId: {
                sessionId: args.sid,
                currencyId: args.cid,
                baseCurrencyId: args.baseCurrencyId,
              },
            },
          },
        )

        if (!sessionCurrency) {
          throw new Error('Session Currency doesnt exist')
        }

        const sessionRate = await context.prisma.sessionRate.findFirst({
          where: {
            sessionId: args.sid,
            sessionCurrencyId: sessionCurrency.id,
          },
        })

        const value = await context.prisma.sessionRate.update({
          where: {
            id: sessionRate.id,
          },
          data: {
            rate: args.value,
          },
        })
        context.pubsub.publish('SPOT_RATE', {
          data: value,
        })
        return value
      },
    })
    // t.nonNull.field('addSessionCurrency', {
    //   type: 'SessionRate',
    //   args: {
    //     cid: nonNull(intArg()),
    //     sid: nonNull(intArg()),
    //     value: nonNull(floatArg()),
    //   },
    //   resolve: async (_, args, context) => {
    //     const value = await context.prisma.sessionRate.create({
    //       data: {
    //         sessionId: args.sid,
    //         currencyId: args.cid,
    //         rate: args.value,
    //       },
    //     })
    //     await updateUsersGame({
    //       prisma: context.prisma,
    //       currencyId: args.cid,
    //       sessionId: args.sid,
    //       marketId: 1,
    //     })
    //     context.pubsub.publish('SPOT_RATE', {
    //       data: value,
    //     })
    //     return value
    //   },
    // })
    t.nonNull.field('createCurrency', {
      type: 'Currency',
      args: {
        name: nonNull(stringArg()),
      },
      resolve: (_, args, context) => {
        return context.prisma.currency.create({
          data: {
            name: args.name.toUpperCase(),
          },
        })
      },
    })
  },
})

const Query = extendType({
  type: 'Query',
  definition(t) {
    t.nonNull.list.nonNull.field('getCurrency', {
      type: 'Currency',
      args: {
        sessionId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        // get the session
        const session = await context.prisma.session.findFirst({
          where: {
            id: args.sessionId,
          },
        })
        const currencies = await context.prisma.currency.findMany()

        // Find the index of the default currency in the currencies array
        const defaultCurrencyIndex = currencies.findIndex(
          (currency) => currency.id === session.defaultCurrencyId,
        )

        // If default currency is found, move it to the beginning of the array
        if (defaultCurrencyIndex !== -1 && defaultCurrencyIndex !== 0) {
          const defaultCurrency = currencies.splice(defaultCurrencyIndex, 1)[0]
          currencies.unshift(defaultCurrency)
        }

        return currencies
      },
    })
    t.nonNull.list.nonNull.field('getSessionCurrency', {
      type: 'SpotLastSessionRate',
      args: {
        sessionId: nonNull(intArg()),
      },
      resolve: (_, args, context) => {
        return context.prisma.spotLastSessionRate.findMany({
          where: {
            sessionId: args.sessionId,
          },
        })
      },
    })
    t.nonNull.list.nonNull.field('getDefaultSessionCurrencies', {
      type: 'SpotLastSessionRate',
      args: {
        sessionId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const session = await context.prisma.session.findUnique({
          where: {
            id: args.sessionId,
          },
        })
        return context.prisma.spotLastSessionRate.findMany({
          where: {
            sessionId: args.sessionId,
            baseCurrencyId: session.defaultCurrencyId,
          },
        })
      },
    })
    t.nonNull.list.nonNull.field('getSessionCrossCurrency', {
      type: 'SpotLastSessionRate',
      args: {
        sessionId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        // get the defaultCurrencyId from the session
        const session = await context.prisma.session.findFirst({
          where: {
            id: args.sessionId,
          },
        })
        if (!session) {
          throw new Error(`Session with ID ${args.sessionId} not found`)
        }
        return context.prisma.spotLastSessionRate.findMany({
          where: {
            sessionId: args.sessionId,
            baseCurrencyId: {
              not: session.defaultCurrencyId,
            },
          },
        })
      },
    })
    t.nonNull.list.nonNull.field('getDefaultSessionCrossCurrency', {
      type: 'SpotLastSessionRate',
      args: {
        baseCurrencyId: nonNull(intArg()),
        currencyId: nonNull(intArg()),
        sessionId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        // get the defaultCurrencyId from the session
        const session = await context.prisma.session.findFirst({
          where: {
            id: args.sessionId,
          },
        })
        if (!session) {
          throw new Error(`Session with ID ${args.sessionId} not found`)
        }

        // Fetch the records
        const rates = await context.prisma.spotLastSessionRate.findMany({
          where: {
            sessionId: args.sessionId,
            baseCurrencyId: session.defaultCurrencyId,
            OR: [
              { currencyId: args.baseCurrencyId },
              { currencyId: args.currencyId },
            ],
          },
        })

        // Sort the records to ensure the desired order
        const sortedRates = rates.sort((a, b) => {
          if (a.currencyId === args.baseCurrencyId) return -1
          if (b.currencyId === args.baseCurrencyId) return 1
          return 0
        })

        return sortedRates
      },
    })
    t.field('checkIfSessionCurrencyExist', {
      type: 'SessionRate',
      args: {
        sessionId: nonNull(intArg()),
        baseCurrencyId: nonNull(intArg()),
        currencyId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const sessionCurrency = await context.prisma.sessionCurrency.findUnique(
          {
            where: {
              sessionId_currencyId_baseCurrencyId: {
                sessionId: args.sessionId,
                baseCurrencyId: args.baseCurrencyId,
                currencyId: args.currencyId,
              },
            },
          },
        )
        if (!sessionCurrency) return null
        return context.prisma.spotLastSessionRate.findFirst({
          where: {
            sessionCurrencyId: sessionCurrency.id,
          },
        })
      },
    })
    t.nonNull.list.nonNull.field('getFxsessionCurrencies', {
      type: 'FxSessionCurrency',
      args: {
        id: intArg(),
      },
      resolve: (_, args, context) => {
        return context.prisma.fxSessionCurrency.findMany({
          where: {
            sessionId: args.id,
          },
        })
      },
    })
    t.nonNull.list.nonNull.field('getMmksessionCurrencies', {
      type: 'MmkSessionCurrency',
      args: {
        id: intArg(),
      },
      resolve: (_, args, context) => {
        return context.prisma.mmkSessionCurrency.findMany({
          where: {
            sessionId: args.id,
          },
        })
      },
    })
    t.nonNull.list.nonNull.field('getCurrencyBySession', {
      type: 'Currency',
      args: {
        id: intArg(),
      },
      resolve: async (_, args, context) => {
        // console.log("ok")
        const data = await context.prisma.fxSessionCurrency.findMany({
          where: {
            sessionId: args.id,
          },
        })
        const items = data.map((v) => v.currencyId)
        return context.prisma.currency.findMany({
          where: {
            NOT: {
              id: {
                in: items,
              },
            },
          },
        })
      },
    })
  },
})

module.exports = { Mutation, Query }
