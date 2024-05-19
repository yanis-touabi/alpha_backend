const {
  stringArg,
  extendType,
  nonNull,
  intArg,
  floatArg,
  arg,
  list,
} = require('nexus')
const { updateUsersGame } = require('../utils/types')
const { or } = require('graphql-shield')

const Mutation = extendType({
  type: 'Mutation',
  definition(t) {
    t.nonNull.field('addSessionCurrency', {
      type: 'SessionRate',
      args: {
        data: list(arg({ type: 'SessionRateInput' })),
        sid: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const { sid, data } = args

        // Validate that the list contains exactly two elements
        if (data.length !== 3) {
          throw new Error('You must provide exactly three exchange rates.')
        }

        const [rate1, rate2, rate3] = data

        // Helper function to insert or update session currency
        const upsertSessionCurrency = async (baseCurrencyId, currencyId) => {
          let sessionCurrency = await context.prisma.sessionCurrency.findFirst({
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

          return sessionCurrency
        }

        // Insert or update session currencies
        const sessionCurrency1 = await upsertSessionCurrency(
          rate1.baseCurrencyId,
          rate1.currencyId,
        )
        const sessionCurrency2 = await upsertSessionCurrency(
          rate2.baseCurrencyId,
          rate2.currencyId,
        )
        const sessionCurrency3 = await upsertSessionCurrency(
          rate3.baseCurrencyId,
          rate3.currencyId,
        )
        // Helper function to insert or update session rates
        const upsertRate = async ({
          rate,
          sessionId,
          sessionCurrencyId,
          currencyId,
        }) => {
          const existingRate = await context.prisma.sessionRate.findFirst({
            where: {
              sessionId: sid,
              sessionCurrencyId: sessionCurrencyId,
            },
          })

          if (existingRate) {
            return context.prisma.sessionRate.update({
              where: {
                id: existingRate.id,
              },
              data: { rate },
            })
          } else {
            const sessionRate = await context.prisma.sessionRate.create({
              data: {
                sessionId: sid,
                sessionCurrencyId: sessionCurrencyId,
                rate: rate,
              },
            })
            await updateUsersGame({
              prisma: context.prisma,
              currencyId: sessionId,
              sessionId: currencyId,
              marketId: 1,
            })
            return sessionRate
          }
        }

        // Insert or update the three rates
        await upsertRate({
          rate: rate1.rate,
          sessionId: args.sid,
          sessionCurrencyId: sessionCurrency1.id,
          currencyId: rate1.currencyId,
        })
        await upsertRate({
          rate: rate2.rate,
          sessionId: args.sid,
          sessionCurrencyId: sessionCurrency2.id,
          currencyId: rate2.currencyId,
        })
        const resultRate3 = await upsertRate({
          rate: rate3.rate,
          sessionId: args.sid,
          sessionCurrencyId: sessionCurrency3.id,
          currencyId: rate3.currencyId,
        })

        // Notify subscribers of the new rate
        context.pubsub.publish('SPOT_RATE', {
          data: resultRate3,
        })

        return resultRate3
      },
    })
    t.nonNull.field('addCrossSessionCurrency', {
      type: 'SessionRate',
      args: {
        baseCurrencyId: nonNull(intArg()),
        cid: nonNull(intArg()),
        value: nonNull(floatArg()),
        sid: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        // create a new instance in Session Currency
        const sessionCurrency = await context.prisma.sessionCurrency.create({
          data: {
            sessionId: args.sid,
            currencyId: args.cid,
            baseCurencyId: args.baseCurencyId,
          },
        })
        const value = await context.prisma.sessionRate.create({
          data: {
            sessionId: args.sid,
            sessionCurrencyId: sessionCurrency.id,
            rate: args.value,
          },
        })
        await updateUsersGame({
          prisma: context.prisma,
          currencyId: args.cid,
          sessionId: args.sid,
          marketId: 1,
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
