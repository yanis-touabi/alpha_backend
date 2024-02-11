const {
  extendType,
  nonNull,
  intArg,
  arg,
  floatArg,
  subscriptionType,
  booleanArg,
} = require('nexus')
const { getUserId } = require('../../../auth/jwt')
const { GraphQLError } = require('graphql')

const Mutation = extendType({
  type: 'Mutation',
  definition(t) {
    t.field('createSpotCorporate', {
      type: 'SpotCorporate', // Assuming you have a SpotCorporate object type defined
      args: {
        amount: nonNull(intArg()),
        currencyId: nonNull(intArg()),
        type: nonNull(booleanArg()),
        sessionId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        // Create a new Transaction
        const sessionRate = await prisma.sessionRate.findFirst({
          where: {
            currencyId: args.currencyId,
            sessionId: args.sessionId
          },
        })

        // Create a new Transaction

        const transaction = await prisma.spotTransaction.create({
          data: {
            sessionRateId: sessionRate.id, // Use the sessionRateId obtained from the previous step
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

        const createdSpot = await context.prisma.spotCorporate.create({
          where: {
            id: createdSpotCorporate.id
          },
        })
        context.pubsub.publish('SPOT_CORPORATE', {
          data: createdSpot,
        })

        const delayInMilliseconds = 180000 // 60 seconds

        setTimeout(async () => {
          // Update the "finished" field to true after the delay
          await context.prisma.spotCorporate.update({
            where: {
              id: createdSpotCorporate.id,
            },
            data: { finished: true },
          })

          const blotter = await prisma.spotBlotter.findUnique({
            where: {
              id: createdSpotCorporate.transactionId,
            },
          })

          if (blotter) {
            context.pubsub.publish('SPOT_BLOTTER', {
              data: blotter,
              senderId: blotter.recipientId,
            })
          }
        }, delayInMilliseconds)


        return createdSpotCorporate
      },
    })

    t.field('addSpotCorporateDeal', {
      type: 'SpotCorporateDeal', // Assuming you have a SpotCorporateDeal object type defined
      args: {
        price: nonNull(floatArg()),
        corporateId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        // fetch the dealerId
        const dealerId = getUserSessionId(context)

        // Use Prisma to query the SpotCorporate record with the provided corporateId
        const spotCorporate =
          await context.prisma.spotCorporate.findUnique({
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

        const createdSpot =
          await context.prisma.spotBestDealers.findFirst({
            where: {
              id: args.corporateId,
            }
          })
        if (createdSpot.dealerId == dealerId) {
          context.pubsub.publish('SPOT_CORPORATE', {
            data: createdSpot,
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

    t.nonNull.list.nonNull.field('loadSpotUserCorporate', {
      type: "SpotBlotter",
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
