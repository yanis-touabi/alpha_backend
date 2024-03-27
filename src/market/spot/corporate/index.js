const { extendType, nonNull, intArg, floatArg, booleanArg } = require('nexus')
const { getUserId } = require('../../../auth/jwt')
const { GraphQLError } = require('graphql')
const { getSession } = require('../../../utils/index.js')
const { updateSpotScore } = require('../../../utils/types.js')

const Mutation = extendType({
  type: 'Mutation',
  definition(t) {
    t.field('createSpotCorporate', {
      type: 'SpotBestDealers', // Assuming you have a SpotCorporate object type defined
      args: {
        amount: nonNull(intArg()),
        currencyId: nonNull(intArg()),
        type: nonNull(booleanArg()),
        sessionId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        // Create a new Transaction
        const sessionRate = await context.prisma.spotLastSessionRate.findFirst({
          where: {
            currencyId: args.currencyId,
            sessionId: args.sessionId,
          },
        })

        // Create a new Transaction
        let buy = null
        let sell = null
        const best = await context.prisma.spotBestMarketRate.findMany({
          where: {
            sessionId: args.sessionId,
            currencyId: args.currencyId,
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

        const transaction = await context.prisma.spotTransaction.create({
          data: {
            type: args.type,
            sessionRateId: sessionRate.id, // Use the sessionRateId obtained from the previous step
            bestSpotRateAskId: buy?.bestSpotId,
            bestSpotRateBidId: sell?.bestSpotId,
          },
        })
        // Use Prisma to create a new SpotCorporate record
        const createdSpotCorporate = await context.prisma.spotCorporate.create({
          data: {
            amount: args.amount,
            finished: false,
            transactionId: transaction.id,
          },
        })

        const createdSpot = await context.prisma.spotBestDealers.findUnique({
          where: {
            id: createdSpotCorporate.id,
          },
        })
        context.pubsub.publish('SPOT_CORPORATE', {
          data: createdSpot,
          id: 0,
        })

        const delayInMilliseconds = 20000 // 60 seconds

        setTimeout(async () => {
          // Update the "finished" field to true after the delay

          await context.prisma.spotCorporate.update({
            where: {
              id: createdSpotCorporate.id,
            },
            data: { finished: true },
          })

          const blotter = await context.prisma.spotBlotter.findUnique({
            where: {
              id: createdSpotCorporate.transactionId,
            },
          })
          context.pubsub.publish('SPOT_CORPORATE', {
            data: {
              ...createdSpot,
              finished: true,
            },
            id: 0,
          })
          if (blotter) {
            await updateSpotScore({
              prisma: context.prisma,
              usersId: [
                {
                  id: blotter.recipientId,
                  type: blotter.action,
                },
              ],
              price: blotter.action ? blotter.sell : blotter.buy,
              amount: blotter.amount,
              currencyId: blotter.currencyId,
              market: 1,
            })
            context.pubsub.publish('SPOT_BLOTTER', {
              data: blotter,
              senderId: blotter.recipientId,
            })

            context.pubsub.publish('ADMIN_BLOTTER', {
              data: blotter,
              marketId: 1,
            })
          }
        }, delayInMilliseconds)

        return createdSpotCorporate
      },
    })

    t.field('addSpotCorporateDeal', {
      type: 'SpotBestDealers', // Assuming you have a SpotCorporateDeal object type defined
      args: {
        price: nonNull(floatArg()),
        corporateId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        // fetch the dealerId
        const dealerId = getUserId(context)

        // Use Prisma to query the SpotCorporate record with the provided corporateId
        const spotCorporate = await context.prisma.spotCorporate.findUnique({
          where: {
            id: args.corporateId,
          },
        })
        if (spotCorporate.finished) {
          // Return a new GraphQLError to create a GraphQL error
          return new GraphQLError('This Corporate is finished')
        }

        // Use Prisma to create a new SpotCorporateDeal record
        await context.prisma.spotCorporateDeal.create({
          data: {
            price: args.price,
            dealerId: dealerId,
            corporateId: args.corporateId,
          },
        })

        const createdSpot = await context.prisma.spotBestDealers.findFirst({
          where: {
            id: args.corporateId,
          },
        })

        const data = await context.prisma.spotBlotter.findFirst({
          where: {
            id: createdSpot.transactionId,
          },
        })
        context.pubsub.publish('ADMIN_CALLS', {
          data: { ...data, marketType: 2 },
        })

        if (createdSpot.dealerId == dealerId) {
          context.pubsub.publish('SPOT_CORPORATE', {
            data: createdSpot,
            id: dealerId,
          })
        }

        return createdSpot
      },
    })
  },
})

const Query = extendType({
  type: 'Query',
  definition(t) {
    t.nonNull.list.nonNull.field('loadSpotSessionCorporate', {
      type: 'SpotBlotter',
      args: {
        sessionId: intArg(),
      },
      resolve: async (_, args, context) => {
        const phoneCalls = await context.prisma.spotBlotter.findMany({
          where: {
            market: 'CORPORATE',
            sessionId: args.sessionId,
          },
        })
        return phoneCalls
        // console.log(value)
      },
    })
    t.nonNull.list.nonNull.field('loadSpotCalls', {
      type: 'SpotBestDealers',
      resolve: async (_, args, context) => {
        const session = getSession(context)
        const phoneCalls = await context.prisma.spotBestDealers.findMany({
          where: {
            sessionId: session.id,
            finished: false,
          },
        })
        return phoneCalls
        // console.log(value)
      },
    })
    t.nonNull.list.nonNull.field('loadSpotUserCorporate', {
      type: 'SpotBlotter',
      resolve: async (_, args, context) => {
        const userSessionId = getUserId(context)
        const value = await context.prisma.spotBlotter.findMany({
          where: {
            market: 'CORPORATE',
            recipientId: userSessionId,
          },
        })
        return value
      },
    })
  },
})

module.exports = { Mutation, Query }
