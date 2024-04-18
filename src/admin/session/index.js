const {
  objectType,
  nonNull,
  intArg,
  arg,
  list,
  floatArg,
  stringArg,
} = require('nexus')
const { DateTime } = require('../../utils/types')
const { getUserType, getUserId } = require('../../auth/jwt')
const { GraphQLError } = require('graphql')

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
     * @param {SessionRateInput[]} args.data - The list of session rate inputs.
     * @param {number} args.sid - The ID of the session.
     * @param {number} args.currentMarket - The ID of the current market.
     * @returns {Boolean} True if the session rates were added successfully, false otherwise.
     * @memberOf SessionMutations
     * @name addSessionRate
     * @function
     */
    t.field('addSessionRate', {
      type: 'Boolean',
      args: {
        data: list(arg({ type: 'SessionRateInput' })),
        sid: nonNull(intArg()),
        currentMarket: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const data = args.data
        const userId = getUserId(context)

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

        // get the Session
        const sessionId = await context.prisma.session.findFirst({
          where: {
            id: args.sid,
          },
          include: {
            markets: {
              include: {
                market: true,
              },
            },
          },
        })

        // get the UserSession that are inside the Session
        const userSessions = await context.prisma.userSession.findMany({
          where: {
            sessionId: args.sid,
            isLoggedIn: true,
          },
        })

        const list_userSession = []

        userSessions.map(async (userSession) => {
          list_userSession.push(userSession.id)
        })

        let value = null

        for (let i = 0; i < data.length; i++) {
          const currencyId = data[i].currencyId
          const rate = data[i].rate
          if (args.currentMarket == 1 || args.currentMarket == 2) {
            value = await context.prisma.sessionRate.create({
              data: {
                rate: rate,
                currencyId: currencyId,
                sessionId: args.sid,
              },
            })
          }
          if (args.currentMarket == 3 || args.currentMarket == 2) {
            const data = []
            const tenors = await context.prisma.tenor.findMany({})
            let item = tenors.map((tenor, i) => ({
              rate: rate,
              currencyId: currencyId,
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
            currencyId: currencyId,
            market: args.currentMarket,
          })
        }
        return value ? true : false
      },
    })
  },
})

const initGame = async ({
  prisma,
  market,
  userSessionsId = [],
  sessionId,
  currencyId,
}) => {
  const data = []
  if (market == 1) {
    const rate = await prisma.spotLastSessionRate.findMany({
      where: {
        sessionId: sessionId,
        currencyId: currencyId,
      },
    })
    let item = userSessionsId.map((userSessionId, i) => ({
      avgSell: rate[0].rate,
      avgBuy: rate[0].rate,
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
