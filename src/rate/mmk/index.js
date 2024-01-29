const { extendType, intArg, floatArg, nonNull } = require('nexus')
const { getSession, getUserSessionId } = require('../../utils/index.js')
const { GraphQLError } = require('graphql')

/**
 * @namespace mmkRateQuery
 */

const mmkRateQuery = extendType({
  type: 'Query',
  definition(t) {
    /**
     * Load MMK rates.
     * @param {int} args.currencyId - The ID of the session currency.
     * @param {int} tenorId - The ID of the tenor.
     * @returns {Array} - A list of MMK rates.
     * @memberOf mmkRateQuery
     * @name loadLastMmkUsersRates
     * @function
     */
    t.list.field('loadLastMmkUsersRates', {
      type: 'MmkUserRates',
      args: {
        currencyId: nonNull(intArg()),
        tenorId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const userSessionId = getUserSessionId(context)
        if (!userSessionId) {
          return new GraphQLError('invalid Token')
        }

        const lastMmkUserRate =
          await context.prisma.lastMmkUserQotation.findMany({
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
     * @memberOf Rates
     * @name loadLastMmkUserQuotation
     * @function
     */
    t.list.field('loadLastMmkUserQuotation', {
      type: 'LastMmkUserQotation',
      args: {
        currencyId: intArg(),
      },
      resolve: async (_, args, context) => {
        const userSessionId = getUserSessionId(context)

        if (!userSessionId) {
          return new GraphQLError('invalid Token')
        }

        const loadLastMmkUserQotation =
          await context.prisma.lastMmkUserQotation.findMany({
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
      type: 'LastMmkUserQotation',
      args: {
        userSessionId: nonNull(intArg()),
      },
      resolve: async (_, { userSessionId }, context) => {
        if (!userSessionId) {
          return new GraphQLError('invalid Token')
        }

        const loadLastMmkUserQotation =
          await context.prisma.lastMmkUserQotation.findMany({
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
     * Load the best MMK rates.
     * @param {boolean} args.type - The type of rates (true for deposit, false for loan).
     * @returns {Array} - A list of the best MMK rates.
     * @memberOf mmkRateQuery
     * @name loadBestMmkRates
     * @function
     */

    t.list.field('loadBestMmkRates', {
      type: 'BestMmkRatesView',
      args: {
        currencyId: nonNull(intArg()),
      },
      resolve: (_, args, context) => {
        const session = getSession(context)
        if (!session) {
          return new GraphQLError('invalid Token')
        }
        return context.prisma.bestMmkRatesView.findMany({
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
     * @memberOf Rates
     * @name loadBlotterMmk
     * @function
     */
    t.list.field('loadBlotterMmk', {
      type: 'BlotterMmk',
      resolve: async (_, args, context) => {
        // get the userSeesionId of the user
        const userSessionId = getUserSessionId(context)
        if (!userSessionId) {
          return new GraphQLError('invalid Token')
        }

        const loadBlotterMmk = await context.prisma.BlotterMmk.findMany({
          where: {
            OR: [
              { senderId: userSessionId },
              {
                recipientId: userSessionId,
              },
            ],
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
     * Add MMK user rates.
     * @param {float} args.deposit - The deposit rate value.
     * @param {float} args.loan - The loan rate value.
     * @param {int} args.tenorId - The ID of the tenor.
     * @param {int} args.currencyId - The ID of the session currency.
     * @returns {object} - The created MMK user rates.
     * @memberOf MmkRateMutation
     * @name addMmkUserRates
     * @function
     */
    t.field('addMmkUserRates', {
      type: 'MmkUserRates',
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
        const mmkUserRates = await context.prisma.mmkUserRates.create({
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
                  mmkUserRatesCvId: mmkUserRates.id,
                },
                {
                  mmkUserRatesValueId: mmkUserRates.id,
                },
              ],
            },
            select: {
              mmkUserRatesCvId: true,
              mmkUserRatesValueId: true,
              rateId: true,
            },
          })
          .then((e) =>
            context.prisma.fwdRates.create({
              data: e,
            }),
          )
        context.pubsub.publish('LAST_MMK_USER_RATES', {
          lastMmkUsersRates: mmkUserRates,
          sessionId: session.id,
          currencyId: args.currencyId,
          id: userSessionId,
        })
        return mmkUserRates
      },
    })
  },
})

module.exports = {
  mmkRateQuery,
  MmkRateMutation,
}
