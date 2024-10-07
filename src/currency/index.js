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

/**
 * @namespace CurrencyMutations
 */

const Mutation = extendType({
  type: 'Mutation',
  definition(t) {
    /**
     * Add a new session currency with its rates to the database.
     * Only an admin can use this mutation.
     * This mutation will also update the users' game.
     * @param {int} sid the id of the session
     * @param {SessionRateInput[]} data the session currency and rates to add
     * @returns {SpotLastSessionRate[]} the added session currencies and rates
     * @throws {GraphQLError} if the user is not an admin
     * @throws {GraphQLError} if the session does not exist
     * @throws {GraphQLError} if the data is empty
     * @memberOf CurrencyMutations
     * @name addSessionCurrency
     * @function
     */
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
          return new GraphQLError(
            'You must provide at least one exchange rate.',
          )
        }

        // Validate that the session exists
        const session = await context.prisma.session.findUnique({
          where: {
            id: sid,
          },
        })

        if (!session) {
          return new GraphQLError(`Session with id ${sid} does not exist.`)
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

        // get the UserTeam that are inside the Session and logged in
        const userTeams = await context.prisma.userTeamDetails.findMany({
          where: {
            sessionId: args.id,
            login: true,
          },
        })

        const list_userTeam = []

        userTeams.map(async (userTeam) => {
          list_userTeam.push(userTeam.id)
        })

        let sessionRate = []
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

              addedSessionRate =
                await context.prisma.spotLastSessionRate.findFirst({
                  where: {
                    sessionId: sid,
                    sessionCurrencyId: sessionCurrencyId,
                  },
                })

              sessionRate.push(addedSessionRate)

              context.pubsub.publish('SESSION_RATE', {
                data: addedSessionRate,
              })

              spotPosition = await context.prisma.spotPosition.findMany({
                where: {
                  sessionId: sid,
                  sessionCurrencyId: sessionCurrencyId,
                  userTeamId: {
                    in: list_userTeam,
                  },
                },
              })

              await context.pubsub.publish('SPOT_POSITION', {
                data: spotPosition,
              })

              // check if the currency of the cross exists in the mmk so we can initialize them in forward

              currencyIds = await context.prisma.sessionMmkRate.findMany({
                where: {
                  sessionId: sid,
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

              if (
                mmkCurrencies.includes(currencyId) &&
                mmkCurrencies.includes(baseCurrencyId)
              ) {
                await updateUsersGame({
                  prisma: context.prisma,
                  sessionId: sid,
                  sessionCurrencyId: sessionCurrencyId,
                  marketId: 2,
                })

                let sessionFwdRate =
                  await context.prisma.fwdLastSessionRate.findMany({
                    where: {
                      sessionId: sid,
                      sessionCurrencyId: sessionCurrencyId,
                    },
                  })

                context.pubsub.publish('SESSION_FWD_RATE', {
                  data: sessionFwdRate,
                })

                let fwdPosition = await context.prisma.fwdPosition.findMany({
                  where: {
                    sessionId: sid,
                    sessionCurrencyId: sessionCurrencyId,
                    userTeamId: {
                      in: list_userTeam,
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

    /**
     * Updates a Session Currency with a new rate.
     *
     * @param {int} baseCurrencyId - The ID of the base currency.
     * @param {int} cid - The ID of the currency.
     * @param {float} value - The value of the rate.
     * @param {int} sid - The ID of the session.
     * @returns {SessionRate} - The updated Session Rate.
     * @throws {GraphQLError} - If the Session Currency doesn't exist.
     * @memberOf CurrencyMutations
     * @name updateSessionCurrency
     * @function
     */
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

        const spotLastSessionRate = await context.prisma.spotRate.findFirst({
          where: {
            sessionCurrencyId: sessionCurrency.id,
          },
        })

        if (!spotLastSessionRate) {
          const sessionRate = await context.prisma.sessionRate.findFirst({
            where: {
              sessionId: args.sid,
              sessionCurrencyId: sessionCurrency.id,
            },
          })
          await context.pubsub.publish('UPDATE_CROSS_SESSION_RATE', {
            data: sessionRate,
          })
        }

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

    /**
     * Creates a new currency.
     * @param {string} name The name of the currency. Must be unique.
     * @returns {Promise<Currency>} The created currency.
     * @memberOf CurrencyMutations
     * @name createCurrency
     * @function
     */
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

/**
 * @namespace CurrencyQueries
 */

const Query = extendType({
  type: 'Query',
  definition(t) {
    /**
     * Returns a list of all currencies. The default currency of the provided session is placed first in the list.
     * @param {number} sessionId The ID of the session.
     * @returns {Promise<Currency[]>} The list of currencies.
     * @memberOf CurrencyQueries
     * @name getCurrency
     * @function
     */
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
          (currency) => currency.id === session?.defaultCurrencyId,
        )

        // If default currency is found, move it to the beginning of the array
        if (defaultCurrencyIndex !== -1 && defaultCurrencyIndex !== 0) {
          const defaultCurrency = currencies.splice(defaultCurrencyIndex, 1)[0]
          currencies.unshift(defaultCurrency)
        }

        return currencies
      },
    })

    /**
     * Returns a list of all session currencies for the given session ID.
     * @param {int} sessionId The ID of the session.
     * @returns {Promise<SpotLastSessionRate[]>} The list of session currencies.
     * @memberOf CurrencyQueries
     * @name getSessionCurrency
     * @function
     */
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

    /**
     * Returns a list of all default session currencies for the given session ID.
     * @param {int} sessionId The ID of the session.
     * @returns {Promise<SpotLastSessionRate[]>} The list of default session currencies.
     * @memberOf CurrencyQueries
     * @name getDefaultSessionCurrencies
     * @function
     */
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

    /**
     * Returns a list of all cross currencies for the given session ID.
     * A cross currency is a currency that is not the default currency for the session.
     * @param {int} sessionId The ID of the session.
     * @returns {Promise<SpotLastSessionRate[]>} The list of cross currencies.
     * @memberOf CurrencyQueries
     * @name getSessionCrossCurrency
     * @function
     */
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
        const rates = await context.prisma.spotLastSessionRate.findMany({
          where: {
            sessionId: args.sessionId,
            baseCurrencyId: {
              not: session.defaultCurrencyId,
            },
          },
        })
        return rates
      },
    })

    /**
     * Returns a list of two SpotLastSessionRate records for the given base and quote currencies.
     * The records are sorted so that the base currency is first, and the quote currency is second.
     * @param {int} sessionId The ID of the session.
     * @param {int} baseCurrencyId The ID of the base currency.
     * @param {int} currencyId The ID of the quote currency.
     * @returns {Promise<SpotLastSessionRate[]>} The list of SpotLastSessionRate records.
     * @memberOf CurrencyQueries
     * @name getDefaultSessionCrossCurrency
     * @function
     */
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

    /**
     * Checks if a session currency exists
     * @param {int} sessionId the session id
     * @param {int} baseCurrencyId the base currency id
     * @param {int} currencyId the currency id
     * @returns the last session rate for the session currency if it exists, otherwise null
     * @memberOf CurrencyQueries
     * @name checkIfSessionCurrencyExist
     * @function
     */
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

    /**
     * Gets all session currencies for a given session in the spot market
     * @param {int} id the session id
     * @returns {FxSessionCurrency[]} the session currencies
     * @memberOf CurrencyQueries
     * @name getFxsessionCurrencies
     * @function
     */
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

    /**
     * Gets all session currencies for a given session in the mmk market
     * @param {int} id the session id
     * @returns {MmkSessionCurrency[]} the session currencies
     * @memberOf CurrencyQueries
     * @name getMmksessionCurrencies
     * @function
     */
    t.nonNull.list.nonNull.field('getMmkSessionCurrencies', {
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

    /**
     * Gets all session currencies for a given session in the forward market
     * @param {int} sessionId the session id
     * @returns {SessionCurrency[]} the session currencies
     * @memberOf CurrencyQueries
     * @name getFwdSessionCurrencies
     * @function
     */
    t.list.field('getFwdSessionCurrencies', {
      type: 'SessionCurrency',
      args: {
        sessionId: intArg(),
      },
      resolve: async (_, args, context) => {
        let sessionCurrency = await context.prisma.fwdUserScoreView.findMany({
          where: {
            sessionId: args.sessionId,
          },
          select: {
            sessionCurrencyId: true,
            sessionId: true,
            currencyId: true,
            baseCurrencyId: true,
          },
          distinct: ['currencyId', 'baseCurrencyId'],
        })

        const updatedData = sessionCurrency.map(
          ({ sessionCurrencyId, ...rest }) => ({
            id: sessionCurrencyId, // Replacing sessionCurrencyId with Id
            ...rest,
          }),
        )

        return updatedData
      },
    })

    /**
     * Gets all currencies for a given session in the spot market
     * that are not already associated with a session currency
     * @param {int} id the session id
     * @returns {Currency[]} the currencies
     * @memberOf CurrencyQueries
     * @name getCurrencyBySession
     * @function
     */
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
