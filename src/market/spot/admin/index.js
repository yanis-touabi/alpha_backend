const { intArg, booleanArg, extendType, nonNull, floatArg } = require('nexus')
const { getUserId } = require('../../../utils/index.js')
const { GraphQLError } = require('graphql')
const { updateSpotScore } = require('../../../utils/types.js')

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

const SpotAdminMutation = extendType({
  type: 'Mutation',
  definition(t) {
    t.field('addAdminSpotTransaction', {
      type: 'AdminSpotTransaction',
      args: {
        sessionId: nonNull(intArg()),
        amount: nonNull(floatArg()),
        price: nonNull(floatArg()),
        type: nonNull(booleanArg()),
        spotRateId: nonNull(intArg()),
        sessionCurrencyId: nonNull(intArg()),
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
        const sessionRate = await context.prisma.spotLastSessionRate.findFirst({
          where: {
            sessionId: args.sessionId,
            sessionCurrencyId: args.sessionCurrencyId,
          },
        })

        if (!sessionRate) {
          // Return a new GraphQLError to create a GraphQL error
          return new GraphQLError('No SessionRate element found')
        }

        let sell = null
        let buy = null

        const best = await context.prisma.spotTeamBestMarketRate.findMany({
          where: {
            sessionCurrencyId: args.sessionCurrencyId,
            sessionId: args.sessionId,
          },
        })

        if (best.length == 2) {
          if (best[0].type) {
            buy = best[1]
            sell = best[0]
          } else {
            buy = best[0]
            sell = best[1]
          }
        } else if (best.length == 1) {
          if (best[0].type) {
            sell = best[0]
          } else {
            buy = best[0]
          }
        } else {
          return new GraphQLError('You cant do this transaction')
        }

        // Create a new Transaction
        const transaction = await context.prisma.spotTransaction.create({
          data: {
            type: args.type,
            sessionRateId: sessionRate.id, // Use the sessionRateId obtained from the previous step
            bestSpotRateAskId: buy?.bestSpotId,
            bestSpotRateBidId: sell?.bestSpotId,
          },
        })

        // create a new adminTransactionId
        const adminSpotTransaction =
          await context.prisma.adminSpotTransaction.create({
            data: {
              transactionId: transaction.id,
              amount: args.amount,
              price: args.price,
              adminId: adminId,
              userRateId: args.spotRateId,
              pnlStatic: [],
            },
          })

        let spotBlotter = await context.prisma.spotBlotter.findUnique({
          where: {
            id: adminSpotTransaction.transactionId,
          },
        })

        if (!spotBlotter) {
          return new GraphQLError('something went wrong in the transaction')
        }

        const pnl = await updateSpotScore({
          prisma: context.prisma,
          usersId: [
            {
              id: spotBlotter.senderId,
              type: !spotBlotter.action,
            },
          ],
          recipientId: spotBlotter.recipientId,
          senderId: spotBlotter.senderId,
          price: spotBlotter.action ? spotBlotter.sell : spotBlotter.buy,
          amount: spotBlotter.amount,
          sessionCurrencyId: spotBlotter.sessionCurrencyId,
          defaultCurrencyId: session.defaultCurrencyId,
          market: 1,
        })

        await context.prisma.adminSpotTransaction.update({
          where: {
            id: adminSpotTransaction.id,
          },
          data: {
            pnlStatic: pnl,
          },
        })

        spotBlotter = await context.prisma.spotBlotter.findUnique({
          where: {
            id: adminSpotTransaction?.transactionId,
          },
        })

        context.pubsub.publish('SPOT_BLOTTER', {
          data: spotBlotter,
          senderId: spotBlotter.senderId,
        })

        // context.pubsub.publish('ADMIN_BLOTTER', {
        //   data: { ...spotBlotter, marketType: 1 },
        // })

        return adminSpotTransaction
      },
    })
  },
})

module.exports = {
  SpotAdminMutation,
}
