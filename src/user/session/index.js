const { intArg, nonNull, stringArg, extendType, arg } = require('nexus')
const { getUserId } = require('../../auth/jwt')
const { getUser } = require('../../utils')

/**
 * @namespace UserSessionMutation
 */

const Mutation = extendType({
  type: 'Mutation',
  definition(t) {
    /**
     * Create a user session.
     *
     * @param {Object} args - Input arguments for creating a user session.
     * @param {number} args.id - The ID of the user.
     * @param {string} args.session - The name of the session.
     * @param {string} args.code - The code of the session.
     * @returns {UserInfo} - The user information for the created session.
     * @memberOf UserSessionMutation
     * @name createUserSession
     * @function
     */
    t.nonNull.field('createUserSession', {
      type: 'UserTeamDetails',
      args: {
        id: nonNull(intArg()),
        session: nonNull(stringArg()),
        code: nonNull(stringArg()),
      },
      resolve: async (_, args, context) => {
        let a = await context.prisma.session.findFirst({
          where: {
            name: args.session,
            code: args.code,
          },
        })
        let v = await context.prisma.userTeam.create({
          data: {
            sessionId: a.id,
            userId: args.id,
          },
          select: {
            id,
          },
        })
        return context.prisma.userInfo.findUnique({
          where: {
            id: v.id,
          },
        })
      },
    })
  },
})

/**
 * @namespace UserSessionQuery
 */

const Query = extendType({
  type: 'Query',
  definition(t) {
    /**
     * Retrieve users by session ID.
     *
     * @param {Object} args - Input arguments for retrieving users by session ID.
     * @param {number} args.id - The ID of the session.
     * @returns {UserSession[]} - A list of user sessions.
     * @memberOf UserSessionQuery
     * @name usersBySession
     * @function
     */
    t.nonNull.list.nonNull.field('usersBySession', {
      type: 'UserTeamDetails',
      args: {
        id: intArg(),
      },
      resolve: (_, args, context) => {
        return context.prisma.userTeam.findMany({
          where: {
            sessionId: args.id,
          },
        })
      },
    })

    /**
     * Retrieve session currencies.
     *
     * @returns {UserSession} - The session currencies.
     * @memberOf UserSessionQuery
     * @name sessionCurrencies
     * @function
     */
    t.nonNull.field('sessionCurrencies', {
      type: 'UserTeamDetails',
      resolve: async (_, args, context) => {
        const user = getUserId(context)
        const value = await context.prisma.userTeam.findUnique({
          where: {
            id: user,
          },
        })
        return value
      },
    })

    /**
     * Retrieve user transactions.
     *
     * @param {Object} args - Input arguments for retrieving user transactions.
     * @param {number} args.marketId - The ID of the market.
     * @param {number} args.id - The ID of the user.
     * @returns {BlotterType[]} - A list of user transactions.
     * @memberOf UserSessionQuery
     * @name userTransactions
     * @function
     */
    t.nonNull.list.nonNull.field('userTransactions', {
      type: 'BlotterType',
      args: {
        marketId: nonNull(intArg()),
        id: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        if (!userId) {
          return new GraphQLError('Unauthorized, please login again')
        }
        switch (args.marketId) {
          case 1: {
            const value = await context.prisma.spotBlotter.findMany({
              where: {
                NOT: {
                  market: 'CORPORATE',
                },
                sessionId: args.id,
                OR: [
                  {
                    recipientId: userId,
                  },
                  {
                    senderId: userId,
                  },
                ],
              },
              orderBy: {
                id: 'desc',
              },
            })
            return value.map((v) => ({
              ...v,
              marketType: 1,
            }))
          }
          case 2: {
            const value = await context.prisma.fwdBlotter.findMany({
              where: {
                NOT: {
                  market: 'CORPORATE',
                },
                sessionId: args.id,
                OR: [
                  {
                    recipientId: userId,
                  },
                  {
                    senderId: userId,
                  },
                ],
              },
              orderBy: {
                id: 'desc',
              },
            })
            return value.map((v) => ({
              ...v,
              marketType: 2,
            }))
          }
          case 3: {
            const value = await context.prisma.mmkBlotter.findMany({
              where: {
                NOT: {
                  market: 'CORPORATE',
                },
                sessionId: args.id,
                OR: [
                  {
                    recipientId: userId,
                  },
                  {
                    senderId: userId,
                  },
                ],
              },
              orderBy: {
                id: 'desc',
              },
            })
            return value.map((v) => ({
              ...v,
              marketType: 3,
            }))
          }
        }
        return []
      },
    })

    /**
     * Retrieve user calls.
     *
     * @param {Object} args - Input arguments for retrieving user calls.
     * @param {number} args.marketId - The ID of the market.
     * @param {number} args.id - The ID of the user.
     * @returns {BlotterType[]} - A list of user calls.
     * @memberOf UserSessionQuery
     * @name userCalls
     * @function
     */
    t.nonNull.list.nonNull.field('userCalls', {
      type: 'BlotterType',
      args: {
        marketId: nonNull(intArg()),
        id: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        if (!userId) {
          return new GraphQLError('Unauthorized, please login again')
        }
        switch (args.marketId) {
          case 1: {
            const value = await context.prisma.spotBlotter.findMany({
              where: {
                market: 'CORPORATE',
                sessionId: args.id,
                // OR: [
                //   {
                //     recipientId: userId,
                //   },
                //   {
                //     senderId: userId,
                //   },
                // ],
              },
              orderBy: {
                id: 'desc',
              },
            })
            return value.map((v) => ({
              ...v,
              marketType: 1,
            }))
          }
          case 2: {
            const value = await context.prisma.fwdBlotter.findMany({
              where: {
                market: 'CORPORATE',
                sessionId: args.id,
                OR: [
                  {
                    recipientId: userId,
                  },
                  {
                    senderId: userId,
                  },
                ],
              },
              orderBy: {
                id: 'desc',
              },
            })
            return value.map((v) => ({
              ...v,
              marketType: 2,
            }))
          }
          case 3: {
            const value = await context.prisma.mmkBlotter.findMany({
              where: {
                market: 'CORPORATE',
                sessionId: args.id,
                OR: [
                  {
                    recipientId: userId,
                  },
                  {
                    senderId: userId,
                  },
                ],
              },
              orderBy: {
                id: 'desc',
              },
            })
            return value.map((v) => ({
              ...v,
              marketType: 3,
            }))
          }
        }
        return []
      },
    })

    // Canceled calls
    t.nonNull.field('playedCalls', {
      type: 'Int', // Return type as an integer
      args: {
        sessionId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const userId = getUserId(context)

        const userTeam = await context.prisma.userTeam.findUnique({
          where: {
            id: userId,
          },
        })

        const groupedDeals = await context.prisma.spotCorporateDeal.groupBy({
          by: ['dealerId', 'corporateId'],
          where: {
            dealer: {
              team: {
                sessionId: args.sessionId, // Filtering by sessionId
              },
            },
            dealerId: userTeam.id,
          },
        })

        // Fix: Use length correctly
        return groupedDeals.length ? groupedDeals.length : 0
      },
    })

    //EDIT SESSION
    /**
     * Retrieve user's sessions.
     *
     * @returns {UserSession[]} - A list of user's sessions.
     * @memberOf UserSessionQuery
     * @name loadMySessions
     * @function
     */
    t.nonNull.list.nonNull.field('loadMySessions', {
      type: 'UserTeamDetails',
      resolve: async (_, args, context) => {
        const user = getUser(context)
        const value = await context.prisma.userTeamDetails.findMany({
          where: {
            userId: user.id,
          },
        })
        return value
      },
    })
    //END EDIT SESSION

    // query that load session currencies
    t.nonNull.list.nonNull.field('loadSessionCurrencies', {
      type: 'Int',
      args: {
        sessionId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const values = await context.prisma.sessionRate.findMany({
          where: {
            sessionId: args.sessionId,
          },
          select: {
            currencyId: true,
          },
          distinct: ['currencyId'],
        })

        const distinctSpotCurrencyIds = values.map((value) => value.currencyId)

        const mmkValues = await context.prisma.sessionMmkRate.findMany({
          where: {
            sessionId: args.sessionId,
          },
          select: {
            currencyId: true,
          },
          distinct: ['currencyId'],
        })

        const distinctMmkCurrencyIds = mmkValues.map(
          (mmkValue) => mmkValue.currencyId,
        )

        const intersection = distinctSpotCurrencyIds.filter((currencyId) =>
          distinctMmkCurrencyIds.includes(currencyId),
        )

        return intersection
      },
    })
  },
})

module.exports = { Mutation, Query }
