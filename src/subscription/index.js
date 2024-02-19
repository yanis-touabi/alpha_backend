const { withFilter } = require('graphql-subscriptions')
const { subscriptionType, intArg, nonNull } = require('nexus')
const { getSocketUserId } = require('../auth/jwt')
const { getSocketSession, getSocketUserSessionId } = require('../utils')
const { pipe, map, filter } = require('graphql-yoga')

const Subscription = subscriptionType({
  definition(t) {
    //SPOT
    t.field('subscribeSpotRate', {
      type: "SpotMarketRate",
      args: {
        currencyId: nonNull(intArg())
      },
      subscribe: (payload, args, ctx) => {
        const session = getSocketSession(ctx)
        const userId = getSocketUserId(ctx)
        return pipe(
          ctx.pubsub.asyncIterator('SPOT_MARKET'),
          map((payload) => payload.data),
          filter((payload) => {
            return payload.sessionId == session.id
              && payload.userSessionId != userId
              && args.currencyId == payload.currencyId
          }),
        )
      },
      resolve: (payload) => {
        return payload
      },
    })

    t.nonNull.list.field('subscribeSpotBestMatketRate', {
      type: "SpotBestMarketRate",
      subscribe: (payload, args, ctx) => {
        const session = getSocketSession(ctx)
        return pipe(
          ctx.pubsub.asyncIterator('SPOT_BEST_MARKET'),
          map((payload) => payload.data),
          filter((payload) => {
            return payload[0].sessionId == session.id
          }),
        )
      },
      resolve: (payload) => {
        return payload
      },
    })

    t.field('subscribeSpotBlotter', {
      type: "SpotBlotter",
      subscribe: (payload, args, ctx) => {
        const userId = getSocketUserId(ctx)
        return pipe(
          ctx.pubsub.asyncIterator('SPOT_BLOTTER'),
          filter((payload) => {
            return payload.senderId == userId
          }),
        )
      },
      resolve: (payload) => {
        return payload.data
      },
    })

    t.field('subscribeSpotNegotiate', {
      type: "NegotiateSpot",
      subscribe: (payload, args, ctx) => {
        const userId = getSocketUserId(ctx)
        return pipe(
          ctx.pubsub.asyncIterator('SPOT_NEGOTIATE'),
          filter((payload) => {
            return payload.id == userId
          }),
        )
      },
      resolve: (payload) => {
        return payload.data
      },
    })

    t.field('subscribeSpotCorporate', {
      type: "SpotBestDealers",
      subscribe: (payload, args, ctx) => {
        const userId = getSocketUserId(ctx)
        const session = getSocketSession(ctx)
        return pipe(
          ctx.pubsub.asyncIterator('SPOT_CORPORATE'),
          filter((payload) => {
            return (payload.id != userId || payload.id == 0) && payload.data.sessionId == session.id
          }),
        )
      },
      resolve: (payload) => {
        return payload.data
      },
    })
    //END SPOT

    //MMK
    t.field('subscribeMmkRate', {
      type: "MmkMarketRate",
      args: {
        currencyId: nonNull(intArg()),
        tenorId: nonNull(intArg())
      },
      subscribe: (payload, args, ctx) => {
        const session = getSocketSession(ctx)
        const userId = getSocketUserId(ctx)
        return pipe(
          ctx.pubsub.asyncIterator('MMK_MARKET'),
          map((payload) => payload.data),
          filter((payload) => {
            return payload.sessionId == session.id
              && payload.userSessionId != userId
              && args.currencyId == payload.currencyId
              && args.tenorId == payload.tenorId
          }),
        )
      },
      resolve: (payload) => {
        return payload
      },
    })
    t.nonNull.list.field('subscribeMmkBestMatketRate', {
      type: "MmkBestMarketRate",
      args: {
        currencyId: nonNull(intArg()),
      },
      subscribe: (payload, args, ctx) => {
        const session = getSocketSession(ctx)
        return pipe(
          ctx.pubsub.asyncIterator('MMK_BEST_MARKET'),
          map((payload) => payload.data),
          filter((payload) => {
            return payload[0].sessionId == session.id
          }),
        )
      },
      resolve: (payload) => {
        return payload
      },
    })
    t.field('subscribeMmkBlotter', {
      type: "MmkBlotter",
      subscribe: (payload, args, ctx) => {
        const userId = getSocketUserId(ctx)
        return pipe(
          ctx.pubsub.asyncIterator('MMK_BLOTTER'),
          filter((payload) => {
            return payload.senderId == userId
          }),
        )
      },
      resolve: (payload) => {
        return payload.data
      },
    }),
      t.field('subscribeMmkNegotiate', {
        type: "NegotiateMmk",
        subscribe: (payload, args, ctx) => {
          const userId = getSocketUserId(ctx)
          return pipe(
            ctx.pubsub.asyncIterator('MMK_NEGOTIATE'),
            filter((payload) => {
              return payload.id == userId
            }),
          )
        },
        resolve: (payload) => {
          return payload.data
        },
      })
    t.field('subscribeMmkCorporate', {
      type: "MmkBestDealers",
      subscribe: (payload, args, ctx) => {
        const userId = getSocketUserId(ctx)
        const session = getSocketSession(ctx)
        return pipe(
          ctx.pubsub.asyncIterator('MMK_CORPORATE'),
          filter((payload) => {
            return (payload.id != userId || payload.id == 0) && payload.data.sessionId == session.id
          }),
        )
      },
      resolve: (payload) => {
        return payload.data
      },
    })
  },
})

module.exports = {
  Subscription,
}
