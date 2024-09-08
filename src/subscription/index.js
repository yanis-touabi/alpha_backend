const { subscriptionType, intArg, nonNull } = require('nexus')
const { getSocketUserId } = require('../auth/jwt')
const { getSocketSession } = require('../utils')
const { pipe, map, filter } = require('graphql-yoga')
const { SPOT_MARKET_ID, MMK_MARKET_ID } = require('../constant/index.js')

const Subscription = subscriptionType({
  definition(t) {
    //SPOT
    t.field('subscribeSpotRate', {
      type: 'SpotMarketRate',
      args: {
        sessionCurrencyId: nonNull(intArg()),
      },
      subscribe: async (payload, args, ctx) => {
        const session = getSocketSession(ctx)
        const userId = getSocketUserId(ctx)
        // get the userTeam objrect from the userTd
        const userTeam = await ctx.prisma.userTeam.findFirst({
          where: {
            id: userId,
          },
        })
        return pipe(
          ctx.pubsub.asyncIterator('SPOT_MARKET'),
          map((payload) => payload.data),
          filter((payload) => {
            return (
              payload.sessionId == session.id &&
              payload.teamId != userTeam?.teamId &&
              payload.sessionCurrencyId == args.sessionCurrencyId
            )
          }),
        )
      },
      resolve: (payload) => {
        return payload
      },
    })

    // begin change
    t.field('subscribeSpotPrice', {
      type: 'SpotMarketRate',
      subscribe: async (payload, args, ctx) => {
        const session = getSocketSession(ctx)
        const userId = getSocketUserId(ctx)
        // get the userTeam objrect from the userTd
        const userTeam = await ctx.prisma.userTeam.findFirst({
          where: {
            id: userId,
          },
        })
        return pipe(
          ctx.pubsub.asyncIterator('SPOT_PRICE'),
          map((payload) => payload.data),
          filter((payload) => {
            return (
              payload.sessionId == session.id &&
              payload.teamId == userTeam.teamId
            )
          }),
        )
      },
      resolve: (payload) => {
        return payload
      },
    })
    // end change

    // BEGIN CODE
    t.field('subscribeAddMarket', {
      type: 'MarketSession',
      args: {
        sessionId: nonNull(intArg()),
      },
      subscribe: (payload, args, ctx) => {
        const sessionId = args.sessionId
        return pipe(
          ctx.pubsub.asyncIterator('ADD_MARKET'),
          map((payload) => payload.data),
          filter((payload) => {
            return payload.sessionId == sessionId
          }),
        )
      },
      resolve: (payload) => {
        return payload
      },
    })
    // END CODE

    t.nonNull.list.field('subscribeSpotBestMatketRate', {
      type: 'SpotBestMarketRate',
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
      type: 'SpotBlotter',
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

    //! we need to test this function
    t.nonNull.list.field('subscribeManySpotBlotter', {
      type: 'SpotBlotter',
      subscribe: async (payload, args, ctx) => {
        const userId = getSocketUserId(ctx)
        const spotBlotterList = payload.data || []

        // Filter the spotBlotterList based on userId
        const filteredList = spotBlotterList.filter((spotBlotter) => {
          return spotBlotter.senderId == userId
        })

        // Send notifications for each item in the filteredList
        for (const spotBlotter of filteredList) {
          // Send notification logic here
          await ctx.pubsub.publish('LIST_SPOT_BLOTTER')
        }

        // Return an empty iterable since we're handling notifications in the loop
        return {
          [Symbol.asyncIterator]() {
            return {
              async next() {
                return { done: true, value: null }
              },
              async return() {
                return { done: true, value: null }
              },
              [Symbol.asyncIterator]() {
                return this
              },
            }
          },
        }
      },
      resolve: (payload) => {
        return payload.data
      },
    })

    t.field('subscribeSpotNegotiate', {
      type: 'NegotiateSpot',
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
      type: 'SpotBestDealers',
      subscribe: async (payload, args, ctx) => {
        const userId = getSocketUserId(ctx)
        const session = getSocketSession(ctx)
        const lastUserTeamPrivilege =
          await ctx.prisma.lastUserTeamPrivilege.findFirst({
            where: {
              userTeamId: userId,
              marketId: SPOT_MARKET_ID,
            },
          })
        return pipe(
          ctx.pubsub.asyncIterator('SPOT_CORPORATE'),
          filter((payload) => {
            return (
              (payload.id != userId || payload.id == 0) &&
              payload.data.sessionId == session.id &&
              lastUserTeamPrivilege.canCorporate === true
            )
          }),
        )
      },
      resolve: (payload) => {
        return payload.data
      },
    })

    // BEGIN CHANGE
    t.field('subscribeSessionRate', {
      type: 'SessionRate',
      subscribe: (payload, args, ctx) => {
        const session = getSocketSession(ctx)
        return pipe(
          ctx.pubsub.asyncIterator('SESSION_RATE'),
          map((payload) => {
            return payload.data
          }),
          filter((payload) => {
            return payload.sessionId == session.id
          }),
        )
      },
      resolve: (payload) => {
        return payload
      },
    })
    // END CHANGE

    // BEGIN CHANGE
    t.field('subscribeCrossSessionRate', {
      type: 'SessionRate',
      subscribe: (payload, args, ctx) => {
        const session = getSocketSession(ctx)
        return pipe(
          ctx.pubsub.asyncIterator('UPDATE_CROSS_SESSION_RATE'),
          map((payload) => {
            return payload.data
          }),
          filter((payload) => {
            return payload.sessionId == session.id
          }),
        )
      },
      resolve: (payload) => {
        return payload
      },
    })
    // END CHANGE

    // BEGIN CHANGE
    t.list.field('subscribeSpotPosition', {
      type: 'SpotPosition',
      subscribe: (payload, args, ctx) => {
        const session = getSocketSession(ctx)
        return pipe(
          ctx.pubsub.asyncIterator('SPOT_POSITION'),
          map((payload) => {
            return payload.data
          }),
          filter((payload) => {
            return payload[0]?.sessionId == session.id
          }),
        )
      },
      resolve: (payload) => {
        return payload
      },
    })

    t.list.field('subscribeSpotUserScore', {
      type: 'SpotUserScore',
      subscribe: (payload, args, ctx) => {
        const userId = getSocketUserId(ctx)
        const session = getSocketSession(ctx)
        return pipe(
          ctx.pubsub.asyncIterator('SPOT_USER_SCORE'),
          map(async (payload) => {
            // Filter the spotBlotterList based on userId
            return await payload.data.spotUserScore.filter((payload) => {
              return payload.userTeamId == userId
            })
          }),
          filter((payload) => {
            return payload[0]?.userTeamId == userId
          }),
        )
      },
      resolve: (payload) => {
        return payload
      },
    })

    // END CHANGE

    //END SPOT

    //MMK
    t.field('subscribeMmkRate', {
      type: 'MmkMarketRate',
      args: {
        currencyId: nonNull(intArg()),
        tenorId: nonNull(intArg()),
      },
      subscribe: async (payload, args, ctx) => {
        const session = getSocketSession(ctx)
        const userId = getSocketUserId(ctx)
        // get the userTeam objrect from the userTd
        const userTeam = await ctx.prisma.userTeam.findFirst({
          where: {
            id: userId,
          },
        })
        return pipe(
          ctx.pubsub.asyncIterator('MMK_MARKET'),
          map((payload) => payload.data),
          filter((payload) => {
            return (
              payload.sessionId == session.id &&
              payload.teamId != userTeam.teamId &&
              args.currencyId == payload.currencyId &&
              args.tenorId == payload.tenorId
            )
          }),
        )
      },
      resolve: (payload) => {
        return payload
      },
    })

    // begin change
    t.field('subscribeMmkPrice', {
      type: 'MmkMarketRate',
      subscribe: async (payload, args, ctx) => {
        const session = getSocketSession(ctx)
        const userId = getSocketUserId(ctx)
        // get the userTeam objrect from the userTd
        const userTeam = await ctx.prisma.userTeam.findFirst({
          where: {
            id: userId,
          },
        })
        return pipe(
          ctx.pubsub.asyncIterator('MMK_PRICE'),
          map((payload) => payload.data),
          filter((payload) => {
            return (
              payload.sessionId == session.id &&
              payload.teamId == userTeam.teamId
            )
          }),
        )
      },
      resolve: (payload) => {
        return payload
      },
    })
    // end change

    t.nonNull.list.field('subscribeMmkBestMatketRate', {
      type: 'MmkBestMarketRate',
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
      type: 'MmkBlotter',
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
    })

    //! we need to test this function
    t.nonNull.list.field('subscribeManyMmkBlotter', {
      type: 'MmkBlotter',
      subscribe: async (payload, args, ctx) => {
        const userId = getSocketUserId(ctx)
        const mmkBlotterList = payload.data || []

        // Filter the mmkBlotterList based on userId
        const filteredList = mmkBlotterList.filter((mmkBlotter) => {
          return mmkBlotter.senderId == userId
        })

        // Send notifications for each item in the filteredList
        for (const mmkBlotter of filteredList) {
          // Send notification logic here
          await ctx.pubsub.publish('LIST_MMK_BLOTTER')
        }

        // Return an empty iterable since we're handling notifications in the loop
        return {
          [Symbol.asyncIterator]() {
            return {
              async next() {
                return { done: true, value: null }
              },
              async return() {
                return { done: true, value: null }
              },
              [Symbol.asyncIterator]() {
                return this
              },
            }
          },
        }
      },
      resolve: (payload) => {
        return payload.data
      },
    })

    t.field('subscribeMmkNegotiate', {
      type: 'NegotiateMmk',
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
      type: 'MmkBestDealers',
      subscribe: async (payload, args, ctx) => {
        const userId = getSocketUserId(ctx)
        const session = getSocketSession(ctx)
        const lastUserTeamPrivilege =
          await ctx.prisma.lastUserTeamPrivilege.findFirst({
            where: {
              userTeamId: userId,
              marketId: MMK_MARKET_ID,
            },
          })
        return pipe(
          ctx.pubsub.asyncIterator('MMK_CORPORATE'),
          filter((payload) => {
            return (
              (payload.id != userId || payload.id == 0) &&
              payload.data.sessionId == session.id &&
              lastUserTeamPrivilege.canCorporate === true
            )
          }),
        )
      },
      resolve: (payload) => {
        return payload.data
      },
    })

    // BEGIN CHANGE
    t.list.field('subscribeMmkPosition', {
      type: 'MmkPosition',
      subscribe: (payload, args, ctx) => {
        const session = getSocketSession(ctx)
        return pipe(
          ctx.pubsub.asyncIterator('MMK_POSITION'),
          map((payload) => {
            return payload.data
          }),
          filter((payload) => {
            return payload && payload[0]?.sessionId == session.id
          }),
        )
      },
      resolve: (payload) => {
        return payload
      },
    })
    // END CHANGE

    // BEGIN CHANGE
    t.list.field('subscribeSessionMmkRate', {
      type: 'SessionMmkRate',
      subscribe: (payload, args, ctx) => {
        const session = getSocketSession(ctx)
        return pipe(
          ctx.pubsub.asyncIterator('SESSION_MMK_RATE'),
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
    // END CHANGE

    //END MMK

    //SESSION CONFIG
    t.boolean('subscribePauseSession', {
      subscribe: (payload, args, ctx) => {
        const session = getSocketSession(ctx)
        return pipe(
          ctx.pubsub.asyncIterator('PAUSE_SESSION'),
          filter((payload) => {
            return payload.sessionId == session.id
          }),
        )
      },
      resolve: (payload) => {
        return payload.data
      },
    })

    t.field('subscribeCloseSession', {
      type: 'SessionCloseRate',
      subscribe: (payload, args, ctx) => {
        const session = getSocketSession(ctx)
        return pipe(
          ctx.pubsub.asyncIterator('CLOSE_SESSION'),
          filter((payload) => {
            return payload.id == session.id
          }),
        )
      },
      resolve: (payload) => {
        return payload.data
      },
    })

    // Begin Code
    // Fwd Subscriptions

    t.field('subscribeFwdRate', {
      type: 'FwdMarketRate',
      args: {
        sessionCurrencyId: nonNull(intArg()),
        tenorId: nonNull(intArg()),
      },
      subscribe: async (payload, args, ctx) => {
        const session = getSocketSession(ctx)
        const userId = getSocketUserId(ctx)
        // get the userTeam objrect from the userTd
        const userTeam = await ctx.prisma.userTeam.findFirst({
          where: {
            id: userId,
          },
        })
        return pipe(
          ctx.pubsub.asyncIterator('FWD_MARKET'),
          map((payload) => payload.data),
          filter((payload) => {
            return (
              payload.sessionId == session.id &&
              payload.teamId != userTeam.teamId &&
              args.sessionCurrencyId == payload.sessionCurrencyId &&
              args.tenorId == payload.tenorId
            )
          }),
        )
      },
      resolve: (payload) => {
        return payload
      },
    })

    t.nonNull.list.field('subscribeFwdBestMarketRate', {
      type: 'FwdBestMarketRate',
      subscribe: (payload, args, ctx) => {
        const session = getSocketSession(ctx)
        return pipe(
          ctx.pubsub.asyncIterator('FWD_BEST_MARKET'),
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
    t.field('subscribeFwdBlotter', {
      type: 'FwdBlotter',
      subscribe: (payload, args, ctx) => {
        const userId = getSocketUserId(ctx)
        return pipe(
          ctx.pubsub.asyncIterator('FWD_BLOTTER'),
          filter((payload) => {
            return payload.senderId == userId
          }),
        )
      },
      resolve: (payload) => {
        return payload.data
      },
    })

    t.field('subscribeFwdNegotiate', {
      type: 'NegotiateForward',
      subscribe: (payload, args, ctx) => {
        const userId = getSocketUserId(ctx)
        return pipe(
          ctx.pubsub.asyncIterator('FWD_NEGOTIATE'),
          filter((payload) => {
            return payload.id == userId
          }),
        )
      },
      resolve: (payload) => {
        return payload.data
      },
    })

    t.field('subscribeFwdCorporate', {
      type: 'FwdBestDealers',
      subscribe: (payload, args, ctx) => {
        const userId = getSocketUserId(ctx)
        const session = getSocketSession(ctx)
        return pipe(
          ctx.pubsub.asyncIterator('FWD_CORPORATE'),
          filter((payload) => {
            return (
              (payload.id != userId || payload.id == 0) &&
              payload.data.sessionId == session.id
            )
          }),
        )
      },
      resolve: (payload) => {
        return payload.data
      },
    })

    t.nonNull.list.field('subscribeFairValue', {
      type: 'FairValue',
      args: {
        sessionCurrencyId: nonNull(intArg()),
      },
      subscribe: (payload, args, ctx) => {
        const session = getSocketSession(ctx)
        return pipe(
          ctx.pubsub.asyncIterator('FAIR_VALUE'),
          map((payload) => payload.data),
          filter((payload) => {
            return (
              payload[0].sessionId == session.id &&
              args.sessionCurrencyId == payload[0].sessionCurrencyId
            )
          }),
        )
      },
      resolve: (payload) => {
        return payload
      },
    })

    // BEGIN CHANGE
    t.list.field('subscribeFwdPosition', {
      type: 'FwdPosition',
      subscribe: (payload, args, ctx) => {
        const session = getSocketSession(ctx)
        return pipe(
          ctx.pubsub.asyncIterator('FWD_POSITION'),
          map((payload) => {
            return payload.data
          }),
          filter((payload) => {
            return payload[0]?.sessionId == session.id
          }),
        )
      },
      resolve: (payload) => {
        return payload
      },
    })
    //END CHANGE

    // Begin Change
    t.nonNull.list.nonNull.field('subscribeSessionFwdRate', {
      type: 'SessionFwdRate',
      subscribe: (payload, args, ctx) => {
        const session = getSocketSession(ctx)
        return pipe(
          ctx.pubsub.asyncIterator('SESSION_FWD_RATE'),
          map((payload) => {
            return payload.data
          }),
          filter((payload) => {
            return payload[0].sessionId == session.id
          }),
        )
      },
      resolve: (payload) => {
        return payload
      },
    })
    // End change

    // End Code

    // ****************************** News Subscription ************************************************* //

    t.field('subscribeNews', {
      type: 'News',
      subscribe: (payload, args, ctx) => {
        const session = getSocketSession(ctx)
        return pipe(
          ctx.pubsub.asyncIterator('ADD_NEWS_SESSION'),
          filter((payload) => {
            return payload.sessionId == session.id
          }),
        )
      },
      resolve: (payload) => {
        return payload
      },
    })

    // ****************************** Admin Subscriptions *********************************************** //

    t.field('subscribeAdminBlotter', {
      type: 'BlotterType',
      args: {
        sessionId: nonNull(intArg()),
        marketId: nonNull(intArg()),
      },
      subscribe: (payload, args, ctx) => {
        return pipe(
          ctx.pubsub.asyncIterator('ADMIN_BLOTTER'),
          map((payload) => payload.data),
          filter((payload) => {
            return (
              payload.sessionId == args.sessionId &&
              payload.marketType == args.marketId
            )
          }),
        )
      },
      resolve: (payload) => {
        return payload
      },
    })
    t.list.field('subscribeAdminBestMarket', {
      type: 'BestMarketType',
      args: {
        sessionId: nonNull(intArg()),
        tenorId: nonNull(intArg()),
        marketId: nonNull(intArg()),
      },
      subscribe: (payload, args, ctx) => {
        return pipe(
          ctx.pubsub.asyncIterator('ADMIN_BEST_MARKET'),
          map((payload) => payload.data),
          filter((payload) => {
            return (
              payload[0].sessionId == args.sessionId &&
              payload[0].market == args.marketId &&
              (payload[0].tenorId == args.tenorId || args.tenorId == 0)
            )
          }),
        )
      },
      resolve: (payload) => {
        return payload
      },
    })

    t.field('subscribeAdminMarketRate', {
      type: 'MarketRateType',
      args: {
        sessionId: nonNull(intArg()),
        marketId: nonNull(intArg()),
        tenorId: nonNull(intArg()),
        currencyId: nonNull(intArg()),
      },
      subscribe: (payload, args, ctx) => {
        return pipe(
          ctx.pubsub.asyncIterator('ADMIN_MARKET_RATE'),
          map((payload) => payload.data),
          filter((payload) => {
            return (
              payload.sessionId == args.sessionId &&
              payload.market == args.marketId &&
              (payload.tenorId == args.tenorId || args.tenorId == 0) &&
              payload.currencyId == args.currencyId
            )
          }),
        )
      },
      resolve: (payload) => {
        return payload
      },
    })

    t.field('subscribeAdminCalls', {
      type: 'BlotterType',
      args: {
        sessionId: nonNull(intArg()),
        marketId: nonNull(intArg()),
      },
      subscribe: (payload, args, ctx) => {
        return pipe(
          ctx.pubsub.asyncIterator('ADMIN_CALLS'),
          map((payload) => payload.data),
          filter((payload) => {
            return (
              payload.sessionId == args.sessionId &&
              payload.marketType == args.marketId
            )
          }),
        )
      },
      resolve: (payload) => {
        return payload
      },
    })

    t.field('subscribeAdminTraders', {
      type: 'TraderType',
      args: {
        sessionId: nonNull(intArg()),
        marketId: nonNull(intArg()),
      },
      subscribe: (payload, args, ctx) => {
        return pipe(
          ctx.pubsub.asyncIterator('ADMIN_TRADERS'),
          filter((payload) => {
            return (
              payload.data.sessionId == args.sessionId &&
              payload.marketId == args.marketId
            )
          }),
        )
      },
      resolve: (payload) => {
        return payload
      },
    })

    t.nonNull.field('subscribeEditSpread', {
      type: 'Spread',
      subscribe: (payload, args, ctx) => {
        const session = getSocketSession(ctx)
        return pipe(
          ctx.pubsub.asyncIterator('EDIT_SPREAD'),
          map((payload) => payload.data),
          filter((payload) => {
            return payload.sessionId == session.id
          }),
        )
      },
      resolve: (payload) => {
        return payload
      },
    })

    t.nonNull.field('subscribeAddedCurrency', {
      type: 'Currency',
      subscribe: (payload, args, ctx) => {
        return pipe(
          ctx.pubsub.asyncIterator('CURRENCY'),
          map((payload) => payload.data),
        )
      },
      resolve: (payload) => {
        return payload
      },
    })

    t.nonNull.list.field('subscribeAddedMarketCurrency', {
      type: 'Currency',
      args: {
        sessionId: nonNull(intArg()),
      },
      subscribe: (payload, args, ctx) => {
        return pipe(
          ctx.pubsub.asyncIterator('CURRENCY_MARKET'),
          map((payload) => payload.data),
          filter((payload) => {
            return payload.sessionId == args.sessionId
          }),
        )
      },
      resolve: (payload) => {
        return payload
      },
    })

    // begin change
    t.field('subscribeSignInUserTeam', {
      type: 'UserTeam',
      subscribe: (payload, args, ctx) => {
        const userId = getSocketUserId(ctx)
        return pipe(
          ctx.pubsub.asyncIterator('SIGN_IN_USER_TEAM'),
          map((payload) => payload.data),
        )
      },
      resolve: (payload) => {
        return payload
      },
    })
    // end change

    // ************************* SUBSCRIPTION FOR LIMIT *********************

    t.field('subscribeLimitConfig', {
      type: 'Session',
      args: {
        sessionId: nonNull(intArg()),
      },
      subscribe: (payload, args, ctx) => {
        return pipe(
          ctx.pubsub.asyncIterator('SESSION_CONFIG'),
          map((payload) => payload.data),
          filter((payload) => {
            return payload.id == args.sessionId
          }),
        )
      },
      resolve: (payload) => {
        return payload
      },
    })

    // ************************* GRAPH SUBSCRIPTION *************************
    t.nonNull.field('subscribeAddedGraph', {
      type: 'Graph',
      args: {
        sessionId: nonNull(intArg()),
      },
      subscribe: (payload, args, ctx) => {
        return pipe(
          ctx.pubsub.asyncIterator('GRAPH'),
          map((payload) => payload.data),
          filter((payload) => {
            return payload.sessionId == args.sessionId
          }),
        )
      },
      resolve: (payload) => {
        return payload
      },
    })

    // ************************* PRIVILEGE SUBSCRIPTION *************************

    t.field('subscribeUserTeamPrivilege', {
      type: 'LastUserTeamPrivilege',
      // args: {
      //   sessionCurrencyId: nonNull(intArg()),
      // },
      subscribe: (payload, args, ctx) => {
        const userId = getSocketUserId(ctx)
        return pipe(
          ctx.pubsub.asyncIterator('UPDATE_USER_PRIVILEGE'),
          map((payload) => payload.data),
          filter((payload) => {
            return payload.userTeamId == userId
          }),
        )
      },
      resolve: (payload) => {
        return payload
      },
    })
  },
})

module.exports = {
  Subscription,
}
