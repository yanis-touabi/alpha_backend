const { extendType, intArg, floatArg, nonNull, list, inputObjectType, arg } = require('nexus')
const { getSession, getUserSessionId } = require('../../utils/index.js')
const { GraphQLError } = require('graphql')

/**
 * @namespace mmkRateQuery
 */

const mmkRateQuery = extendType({
  type: 'Query',
  definition(t) {
    /**
     * Load MMK rate.
     * @param {int} args.currencyId - The ID of the session currency.
     * @param {int} tenorId - The ID of the tenor.
     * @returns {Array} - A list of MMK rate.
     * @memberOf mmkRateQuery
     * @name loadLastMmkUsersRate
     * @function
     */
    t.list.field('loadLastMmkUsersRate', {
      type: 'MmkRate',
      args: {
        currencyId: nonNull(intArg()),
        tenorId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const userSessionId = getUserSessionId(context)
        if (!userSessionId) {
          return new GraphQLError('invalid Token')
        }

        const lastMmkUserRate = await context.prisma.MmkLastQuotation.findMany({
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

        return lastMmkUserRate
      },
    })

    t.list.field('loadMmkCurrencies', {
      type: 'Currency',
      resolve: async (_, args, context) => {
        const session = getSession(context)
        if (!session) {
          return new GraphQLError('invalid Token')
        }

        const currencies = await context.prisma.sessionMmkRate.findMany({
          distinct: ['currencyId', 'sessionId'],
          where: {
            sessionId: session.id,
          },
          include: {
            currency: true,
          },
        })

        return currencies.map((v) => v.currency)
      },
    })

    /**
     * Represents the loadLastFwdMmkQuotation field in GraphQL.
     *
     * @typedef {object} LoadLastMmkUserQuotationField
     * @property {int} args.currencyId - The currency ID for filtering LastFwdUserQuotation records.
     * @returns {Array.<LastMmkUserQotation>} - List of LastFwdUserQotation records.
     * @memberOf Rate
     * @name loadLastMmkUserQuotation
     * @function
     */
    t.list.field('loadLastMmkUserQuotation', {
      type: 'MmkLastQuotation',
      args: {
        currencyId: intArg(),
      },
      resolve: async (_, args, context) => {
        const userSessionId = getUserSessionId(context)

        if (!userSessionId) {
          return new GraphQLError('invalid Token')
        }

        const loadLastMmkUserQotation =
          await context.prisma.mmkLastQuotation.findMany({
            where: {
              currencyId: args.currencyId,
              userSessionId: userSessionId,
            },
            orderBy: {
              tenorId: 'asc', // 'asc' for ascending order, 'desc' for descending order
            },
          })

        return loadLastMmkUserQotation
      },
    })

    t.list.field('lastMmkUserQuotation', {
      type: 'MmkLastQuotation',
      args: {
        userSessionId: nonNull(intArg()),
      },
      resolve: async (_, { userSessionId }, context) => {
        if (!userSessionId) {
          return new GraphQLError('invalid Token')
        }

        const loadLastMmkUserQotation =
          await context.prisma.mmkLastQuotation.findMany({
            where: {
              userSessionId: userSessionId,
            },
            orderBy: {
              tenorId: 'asc', // 'asc' for ascending order, 'desc' for descending order
            },
          })

        return loadLastMmkUserQotation
      },
    })

    /**
     * Load the best MMK rate.
     * @param {boolean} args.type - The type of rate (true for deposit, false for loan).
     * @returns {Array} - A list of the best MMK rate.
     * @memberOf mmkRateQuery
     * @name loadBestMmkRate
     * @function
     */
    t.list.field('loadBestMmkRate', {
      type: 'MmkBestMarketRate',
      args: {
        currencyId: nonNull(intArg()),
      },
      resolve: (_, args, context) => {
        const session = getSession(context)
        if (!session) {
          return new GraphQLError('invalid Token')
        }
        return context.prisma.MmkBestMarketRate.findMany({
          where: {
            currencyId: args.currencyId,
            sessionId: session.id,
          },
        })
      },
    })

    /**
     * Represents the loadBlotterMmk field in GraphQL.
     *
     * @typedef {object} LoadBlotterMmkField
     * @property {boolean} args.transactionType - The transaction type for filtering BlotterForward records (optional).
     * @returns {Array.<BlotterMmk>} - List of BlotterMmk records.
     * @memberOf Rate
     * @name loadBlotterMmk
     * @function
     */
    t.list.field('loadBlotterMmk', {
      type: 'MmkUserBlotter',
      resolve: async (_, args, context) => {
        // get the userSeesionId of the user
        const userSessionId = getUserSessionId(context)
        if (!userSessionId) {
          return new GraphQLError('invalid Token')
        }

        const loadBlotterMmk = await context.prisma.mmkUserBlotter.findMany({
          where: {
            userId: userSessionId,
          },
          orderBy: {
            transactionId: 'desc',
          },
        })

        return loadBlotterMmk
      },
    })
  },
})

/**
 * @namespace MmkRateMutation
 */

const MmkRateMutation = extendType({
  type: 'Mutation',
  definition(t) {
    /**
     * Add MMK user rate.
     * @param {float} args.deposit - The deposit rate value.
     * @param {float} args.loan - The loan rate value.
     * @param {int} args.tenorId - The ID of the tenor.
     * @param {int} args.currencyId - The ID of the session currency.
     * @returns {object} - The created MMK user rate.
     * @memberOf MmkRateMutation
     * @name addMmkUserRate
     * @function
     */
    t.field('addMmkUserRate', {
      type: 'MmkRate',
      args: {
        deposit: nonNull(floatArg()),
        loan: nonNull(floatArg()),
        tenorId: nonNull(intArg()),
        currencyId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        // get the userSessionId from userData in the context
        const userSessionId = await getUserSessionId(context)
        const session = await getSession(context)

        // create the new mmkUserPosition
        const mmkUserRate = await context.prisma.mmkRate.create({
          data: {
            deposit: args.deposit,
            loan: args.loan,
            tenorId: args.tenorId,
            currencyId: args.currencyId,
            userSessionId: userSessionId,
          },
        })

        context.prisma.realForwardRate
          .findFirst({
            where: {
              OR: [
                {
                  mmkUserRateCvId: mmkUserRate.id,
                },
                {
                  mmkUserRateValueId: mmkUserRate.id,
                },
              ],
            },
            select: {
              mmkUserRateCvId: true,
              mmkUserRateValueId: true,
              rateId: true,
            },
          })
          .then((e) =>
            context.prisma.fwdRate.create({
              data: e,
            }),
          )
        context.pubsub.publish('LAST_MMK_USER_RATES', {
          lastMmkUsersRate: mmkUserRate,
          sessionId: session.id,
          currencyId: args.currencyId,
          id: userSessionId,
        })
        return mmkUserRate
      },
    }),
      t.nonNull.list.nonNull.field('CreateSessionMmkRate', {
        type: 'SessionMmkRate',
        args: {
          data: list(arg({ type: "InputMmkRate" }))
        },
        resolve: async (_, args, context) => {
          await context.prisma.sessionMmkRate.createMany({
            data: args.data
          })
          return context.prisma.mmkLastSessionRate.findMany({
            where: {
              rate: args.rate,
              currencyId: args.currencyId,
              sessionId: args.sessionId,
              tenorId: args.tenorId
            },
          })
        },
      })
  },
})
const InputMmkRate = inputObjectType({
  name: 'InputMmkRate',
  definition(t) {
    t.float('rate')
    t.int('sessionId')
    t.int('currencyId')
    t.int('tenorId')
  },
})
module.exports = {
  mmkRateQuery,
  MmkRateMutation,
  InputMmkRate
}
