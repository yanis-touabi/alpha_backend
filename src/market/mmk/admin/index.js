const { intArg, booleanArg, extendType, nonNull, floatArg } = require('nexus')
const {
  getUserSessionId,
  getSession,
  getUserId,
} = require('../../../utils/index.js')
const { GraphQLError } = require('graphql')

/**
 * @namespace DirectSpotQuery
 */

// const AdminSpotQuery = extendType({
//   type: 'Query',
//   definition(t) {
//     t.list.field('loadAdminSpotTransaction', {
//       type: 'AdminSpotTransaction',
//       resolve: async (_, args, context) => {
//         // get the userSeesionId of the user
//         const userSessionId = getUserSessionId(context)
//         if (!userSessionId) {
//           return new GraphQLError('invalid Token')
//         }

//         const loadDirectBlotterSpot = await context.prisma.SpotBlotter.findMany(
//           {
//             where: {
//               OR: [
//                 {
//                   senderId: userSessionId,
//                 },
//                 {
//                   recipientId: userSessionId,
//                 },
//               ],
//               market: 'DIRECT',
//               action: args.action,
//             },
//           },
//         )

//         return loadDirectBlotterSpot
//       },
//     })
//   },
// })

const MmkAdminMutation = extendType({
  type: 'Mutation',
  definition(t) {
    t.field('addAdminMmkTransaction', {
      type: 'AdminMmkTransaction',
      args: {
        sessionId: nonNull(intArg()),
        amount: nonNull(floatArg()),
        price: nonNull(floatArg()),
        type: nonNull(booleanArg()),
        mmkRateId: nonNull(intArg()),
        currencyId: nonNull(intArg()),
        tenorId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        // fetch the userId and the session
        const adminId = getUserId(context)

        // Check if the user is an admin
        const isAdmin = await context.prisma.admin.findFirst({
          where: {
            id: adminId,
          },
        })

        if (!isAdmin) {
          return new GraphQLError('you are not allowed to do this transaction')
        }

        // Fetch the SessionRate associated with the sessionCurrencyId
        const sessionRate = await context.prisma.mmkLastSessionRate.findFirst({
          where: {
            currencyId: args.currencyId,
            tenorId: args.tenorId,
            sessionId: args.sessionId,
          },
        })

        if (!sessionRate) {
          // Return a new GraphQLError to create a GraphQL error
          return new GraphQLError('No SessionRate element found')
        }

        let loan = null
        let deposit = null
        const best = await context.prisma.mmkTeamBestMarketRate.findMany({
          where: {
            currencyId: args.currencyId,
            sessionId: args.sessioId,
            tenorId: args.tenorId,
          },
        })

        if (best.length == 2) {
          if (best[0].type) {
            loan = best[1]
            deposit = best[0]
          } else {
            loan = best[0]
            deposit = best[1]
          }
        } else if (best.length == 1) {
          if (best[0].type) {
            deposit = best[0]
          } else {
            loan = best[0]
          }
        } else {
          return new GraphQLError('You cant do this transaction')
        }

        // Create a new Transaction
        const transaction = await context.prisma.mmkTransaction.create({
          data: {
            type: args.type,
            sessionMmkRateId: sessionRate.id, // Use the sessionRateId obtained from the previous step
            bestMmkRateLoanId: loan?.bestMmkId,
            bestMmkRateDepositId: deposit?.bestMmkId,
          },
        })

        // create a new adminTransactionId
        const adminMmkTransaction =
          await context.prisma.adminMmkTransaction.create({
            data: {
              transactionId: transaction.id,
              amount: args.amount,
              price: args.price,
              adminId: adminId,
              userMmkRateId: args.mmkRateId,
            },
          })

        return adminMmkTransaction
      },
    })
  },
})

module.exports = {
  MmkAdminMutation,
}
