const { subscriptionType, intArg, nonNull } = require('nexus')
const { getSocketUserId } = require('../auth/jwt')
const { getSocketSession } = require('../utils')
const { pipe, map, filter } = require('graphql-yoga')
const { SPOT_MARKET_ID, MMK_MARKET_ID } = require('../constant/index.js')

/**
 * @namespace Subscription
 */

const Subscription = subscriptionType({
  definition(t) {
    //****************************************************** SPOT ******************************************************

    /**
     * Subscribe to the spot market rate for a specific session and currency.
     * @param {int} sessionCurrencyId - The ID of the session currency.
     * @returns {Promise<SpotMarketRate>} The subscribed spot market rate.
     * @memberOf Subscription
     * @name subscribeSpotRate
     * @function
     */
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

    /**
     * Subscribe to the spot price for a specific session and currency.
     * @param {int} sessionCurrencyId - The ID of the session currency.
     * @returns {Promise<SpotMarketRate>} The subscribed spot price.
     * @memberOf Subscription
     * @name subscribeSpotPrice
     * @function
     */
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

    /**
     * Subscribe to the add market event for a specific session.
     * @param {int} sessionId - The ID of the session.
     * @returns {Promise<MarketSession>} The subscribed market session.
     * @memberOf Subscription
     * @name subscribeAddMarket
     * @function
     */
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

    /**
     * Subscribe to the best market rate for a specific session.
     * @returns {Promise<SpotBestMarketRate[]>} The subscribed best market rates.
     * @memberOf Subscription
     * @name subscribeSpotBestMatketRate
     * @function
     */
    t.nonNull.list.field('subscribeSpotBestMatketRate', {
      type: 'SpotBestMarketRate',
      subscribe: (payload, args, ctx) => {
        const session = getSocketSession(ctx)
        return pipe(
          ctx.pubsub.asyncIterator('SPOT_BEST_MARKET'),
          map((payload) => payload.data),
          filter((payload) => {
            return payload[0]?.sessionId == session.id
          }),
        )
      },
      resolve: (payload) => {
        return payload
      },
    })

    /**
     * Subscribe to the blotter for a specific user.
     * @returns {Promise<SpotBlotter>} The subscribed blotter.
     * @memberOf Subscription
     * @name subscribeSpotBlotter
     * @function
     */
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

    /**
     * Subscribes to the Negotiate Spot channel for a specific user.
     * @param {int} id - The ID of the user to subscribe to.
     * @returns {NegotiateSpot} The subscribed Negotiate Spot message.
     * @memberOf Subscription
     * @name subscribeSpotNegotiate
     */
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

    /**
     * Subscribes to the Spot Best Dealers channel for a specific user.
     * @param {int} id - The ID of the user to subscribe to.
     * @returns {SpotBestDealers} The subscribed Spot Best Dealers message.
     * @memberOf Subscription
     * @name subscribeSpotCorporate
     */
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

    /**
     * Subscribes to the Session Rate channel for a specific session.
     * @returns {SessionRate} The subscribed Session Rate message.
     * @memberOf Subscription
     * @name subscribeSessionRate
     */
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

    /**
     * Subscribes to the Cross Session Rate channel for a specific session.
     * @returns {SessionRate} The subscribed Cross Session Rate message.
     * @memberOf Subscription
     * @name subscribeCrossSessionRate
     */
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

    /**
     * Subscribe to the list of spot positions for the current session.
     * @returns {SpotPosition[]} List of spot positions for the current session.
     * @memberOf Subscription
     * @name subscribeSpotPosition
     * @function
     */
    t.list.field('subscribeSpotPosition', {
      type: 'SpotPosition',
      description:
        'Subscribe to the list of spot positions for the current session.',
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

    /**
     * Subscribe to the list of spot user scores for the current user.
     * @returns {SpotUserScore[]} List of spot user scores for the current user.
     * @memberOf Subscription
     * @name subscribeSpotUserScore
     * @function
     */
    t.list.field('subscribeSpotUserScore', {
      type: 'SpotUserScore',
      description:
        'Subscribe to the list of spot user scores for the current user.',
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

    //********************************************* END SPOT ************************************************************

    //********************************************* BEGIN MMK ************************************************************

    /**
     * Subscribe to the MMK market rate for a specific session, currency, and tenor.
     * @param {int} currencyId - The ID of the currency.
     * @param {int} tenorId - The ID of the tenor.
     * @returns {MmkMarketRate} The subscribed MMK market rate.
     * @memberOf Subscription
     * @name subscribeMmkRate
     * @function
     */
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

    /**
     * Subscribe to the MMK price for a specific session and currency.
     * @returns {MmkMarketRate} The subscribed MMK price.
     * @memberOf Subscription
     * @name subscribeMmkPrice
     * @function
     */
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

    /**
     * Subscribe to the MMK best market rate for a specific session and currency.
     * @param {int} currencyId - The ID of the currency.
     * @returns {MmkBestMarketRate[]} The subscribed MMK best market rates.
     * @memberOf Subscription
     * @name subscribeMmkBestMatketRate
     * @function
     */
    t.nonNull.list.field('subscribeMmkBestMatketRate', {
      type: 'MmkBestMarketRate',
      args: {
        currencyId: nonNull(intArg()),
      },
      subscribe: (payload, args, ctx) => {
        const session = getSocketSession(ctx)
        return pipe(
          ctx.pubsub.asyncIterator('MMK_BEST_MARKET'),
          map((payload) => {
            // Access payload.data and filter based on session and sessionCurrencyId
            const filteredValues = payload.data.filter(
              (item) =>
                item.sessionId === session.id &&
                item.currencyId === args.currencyId,
            )
            return filteredValues // Return the filtered list
          }),
          filter((filteredValues) => filteredValues.length > 0),
        )
      },
      resolve: (filteredValues) => {
        return filteredValues
      },
    })

    /**
     * Subscribe to the MMK blotter for a specific user.
     * @returns {MmkBlotter} The subscribed MMK blotter.
     * @memberOf Subscription
     * @name subscribeMmkBlotter
     * @function
     */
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

    /**
     * Subscribe to the list of Negotiate Mmk transactions for the connected user.
     * @returns {NegotiateMmk[]} List of Negotiate Mmk transactions.
     * @throws {GraphQLError} Throws an error if the user session is invalid.
     * @memberOf Subscription
     * @name subscribeMmkNegotiate
     * @function
     */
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

    /**
     * Subscribe to the list of Corporate Mmk transactions for the connected user.
     * @returns {MmkBestDealers[]} List of Corporate Mmk transactions.
     * @throws {GraphQLError} Throws an error if the user session is invalid.
     * @memberOf Subscription
     * @name subscribeMmkCorporate
     * @function
     */
    t.field('subscribeMmkCorporate', {
      type: 'MmkBestDealers',
      subscribe: async (payload, args, ctx) => {
        const userId = getSocketUserId(ctx)
        const session = getSocketSession(ctx)
        const userTeam = await ctx.prisma.userTeam.findFirst({
          where: {
            id: userId,
          },
          include: {
            user: true,
          },
        })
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

    /**
     * Subscribe to the list of Mmk positions for the connected user.
     * @returns {MmkPosition[]} List of Mmk positions.
     * @throws {GraphQLError} Throws an error if the user session is invalid.
     * @memberOf Subscription
     * @name subscribeMmkPosition
     * @function
     */
    t.field('subscribeMmkPosition', {
      type: 'MmkPosition',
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
          ctx.pubsub.asyncIterator('MMK_POSITION'),
          map((payload) => {
            return payload.data
          }),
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

    /**
     * Subscribe to the list of Mmk rates for a session.
     * @returns {SessionMmkRate[]} List of Mmk rates.
     * @throws {GraphQLError} Throws an error if the user session is invalid.
     * @memberOf Subscription
     * @name subscribeSessionMmkRate
     * @function
     */
    t.list.field('subscribeSessionMmkRate', {
      type: 'SessionMmkRate',
      description: 'Subscribe to the list of Mmk rates for a session.',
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

    //**************************************************** END MMK ****************************************************

    //*********************************************** BEGIN SESSION CONFIG ********************************************

    /**
     * Subscribe to the pause state of a session.
     * @returns {boolean} The pause state of the session.
     * @throws {GraphQLError} Throws an error if the user session is invalid.
     * @memberOf Subscription
     * @name subscribePauseSession
     * @function
     */
    t.boolean('subscribePauseSession', {
      description: 'Subscribe to the pause state of a session.',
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

    /**
     * Subscribe to the close session event.
     * @returns {SessionCloseRate} The close session rate.
     * @throws {GraphQLError} Throws an error if the user session is invalid.
     * @memberOf Subscription
     * @name subscribeCloseSession
     * @function
     */
    t.field('subscribeCloseSession', {
      description: 'Subscribe to the close session event.',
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

    //**************************************************** END SESSION CONFIG ********************************************

    //**************************************************** BEGIN FWD *****************************************************

    /**
     * Subscribe to the forward market rate for a specific session, currency and tenor.
     * @param {int} sessionCurrencyId - The ID of the session currency.
     * @param {int} tenorId - The ID of the tenor.
     * @returns {Promise<FwdMarketRate>} The subscribed forward market rate.
     * @throws {GraphQLError} Throws an error if the user session is invalid.
     * @memberOf Subscription
     * @name subscribeFwdRate
     * @function
     */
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

    /**
     * Subscribe to the fwd price for a specific session and currency.
     * @param {int} sessionCurrencyId - The ID of the session currency.
     * @returns {Promise<SpotMarketRate>} The subscribed spot price.
     * @memberOf Subscription
     * @name subscribeFwdPrice
     * @function
     */
    t.field('subscribeFwdPrice', {
      type: 'FwdRate',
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
          ctx.pubsub.asyncIterator('FWD_PRICE'),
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

    /**
     * Subscribe to the forward best market rate for a specific session.
     * @returns {Promise<FwdBestMarketRate[]>} The subscribed forward best market rate.
     * @throws {GraphQLError} Throws an error if the user session is invalid.
     * @memberOf Subscription
     * @name subscribeFwdBestMarketRate
     * @function
     */
    t.nonNull.list.field('subscribeFwdBestMarketRate', {
      type: 'FwdBestMarketRate',
      args: {
        sessionCurrencyId: intArg(), // Add the sessionCurrencyId argument
      },
      subscribe: (payload, args, ctx) => {
        const session = getSocketSession(ctx)
        return pipe(
          ctx.pubsub.asyncIterator('FWD_BEST_MARKET'),
          map((payload) => {
            // Access payload.data and filter based on session and sessionCurrencyId
            const filteredValues = payload.data.filter(
              (item) =>
                item.sessionId === session.id &&
                item.sessionCurrencyId === args.sessionCurrencyId,
            )
            return filteredValues // Return the filtered list
          }),
          filter((filteredValues) => filteredValues.length > 0), // Only pass through non-empty lists
        )
      },
      resolve: (filteredValues) => {
        // Return the filtered values here
        return filteredValues // Send the filtered list to the client
      },
    })

    /**
     * Subscribe to the forward blotter for a specific sender.
     * @returns {Promise<FwdBlotter>} The subscribed forward blotter.
     * @throws {GraphQLError} Throws an error if the user session is invalid.
     * @memberOf Subscription
     * @name subscribeFwdBlotter
     * @function
     */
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

    /**
     * Subscribe to the forward negotiate for a specific user.
     * @returns {Promise<NegotiateForward>} The subscribed forward negotiate.
     * @throws {GraphQLError} Throws an error if the user session is invalid.
     * @memberOf Subscription
     * @name subscribeFwdNegotiate
     * @function
     */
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

    /**
     * Subscribe to the forward corporate blotter for a specific user.
     * @returns {Promise<FwdBestDealers>} The subscribed forward corporate blotter.
     * @throws {GraphQLError} Throws an error if the user session is invalid.
     * @memberOf Subscription
     * @name subscribeFwdCorporate
     * @function
     */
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

    /**
     * Subscribe to the fair value for a specific session and currency.
     * @param {int} sessionCurrencyId - The ID of the session currency.
     * @returns {Promise<FairValue>} The subscribed fair value.
     * @throws {GraphQLError} Throws an error if the user session is invalid.
     * @memberOf Subscription
     * @name subscribeFairValue
     * @function
     */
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
            if (payload.length == 0) return false
            return (
              payload[0]?.sessionId == session.id &&
              payload[0]?.sessionCurrencyId == args.sessionCurrencyId
            )
          }),
        )
      },
      resolve: (payload) => {
        return payload
      },
    })

    /**
     * Subscribe to the forward position for a specific session.
     * @returns {Promise<FwdPosition>} The subscribed forward position.
     * @throws {GraphQLError} Throws an error if the user session is invalid.
     * @memberOf Subscription
     * @name subscribeFwdPosition
     * @function
     */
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

    /**
     * Subscribe to the forward rate for a specific session.
     * @returns {Promise<SessionFwdRate[]>} The subscribed forward rates.
     * @throws {GraphQLError} Throws an error if the user session is invalid.
     * @memberOf Subscription
     * @name subscribeSessionFwdRate
     * @function
     */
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

    //********************************************* END FWD ***********************************************

    // ****************************** News Subscription ************************************************* //

    /**
     * Subscribe to the news for a specific session.
     * @returns {Promise<News>} The subscribed news.
     * @throws {GraphQLError} Throws an error if the user session is invalid.
     * @memberOf Subscription
     * @name subscribeNews
     * @function
     */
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

    /**
     * Subscribe to the blotter for a specific session and market.
     * @param {int} sessionId - The ID of the session.
     * @param {int} marketId - The ID of the market.
     * @returns {Promise<BlotterType>} The subscribed blotter.
     * @throws {GraphQLError} Throws an error if the user session is invalid.
     * @memberOf Subscription
     * @name subscribeAdminBlotter
     * @function
     */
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
    /**
     * Subscribe to the best market for a specific session, tenor and market.
     * @param {int} sessionId - The ID of the session.
     * @param {int} tenorId - The ID of the tenor.
     * @param {int} marketId - The ID of the market.
     * @returns {Promise<BestMarketType[]>} The subscribed best market.
     * @throws {GraphQLError} Throws an error if the user session is invalid.
     * @memberOf Subscription
     * @name subscribeAdminBestMarket
     * @function
     */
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

    /**
     * Subscribe to the market rate for a specific session, tenor, market and currency.
     * @param {int} sessionId - The ID of the session.
     * @param {int} marketId - The ID of the market.
     * @param {int} tenorId - The ID of the tenor.
     * @param {int} currencyId - The ID of the currency.
     * @returns {Promise<MarketRateType>} The subscribed market rate.
     * @throws {GraphQLError} Throws an error if the user session is invalid.
     * @memberOf Subscription
     * @name subscribeAdminMarketRate
     * @function
     */
    t.field('subscribeAdminMarketRate', {
      type: 'MarketRateType',
      args: {
        sessionId: nonNull(intArg()),
        marketId: nonNull(intArg()),
        tenorId: intArg(),
        sessionCurrencyId: intArg(),
        currencyId: intArg(),
      },
      subscribe: (payload, args, ctx) => {
        return pipe(
          ctx.pubsub.asyncIterator('ADMIN_MARKET_RATE'),
          map((payload) => payload.data),
          filter((payload) => {
            return (
              payload.sessionId == args.sessionId &&
              payload.market == args.marketId &&
              (payload?.tenorId == args.tenorId || args.tenorId == 0) &&
              (payload?.sessionCurrencyId == args.sessionCurrencyId ||
                payload?.currencyId == args.currencyId)
            )
          }),
        )
      },
      resolve: (payload) => {
        return payload
      },
    })

    /**
     * Subscribe to the blotter for a specific session and market.
     * @param {int} sessionId - The ID of the session.
     * @param {int} marketId - The ID of the market.
     * @returns {Promise<BlotterType[]>} The subscribed blotter.
     * @throws {GraphQLError} Throws an error if the user session is invalid.
     * @memberOf Subscription
     * @name subscribeAdminCalls
     * @function
     */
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

    /**
     * Subscribe to the traders for a specific session and market.
     * @param {int} sessionId - The ID of the session.
     * @param {int} marketId - The ID of the market.
     * @returns {Promise<TraderType[]>} The subscribed traders.
     * @throws {GraphQLError} Throws an error if the user session is invalid.
     * @memberOf Subscription
     * @name subscribeAdminTraders
     * @function
     */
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
    /**
     * Subscribe to the spread for a specific session.
     * @param {int} session.id - The ID of the session.
     * @returns {Promise<Spread>} The subscribed spread.
     * @throws {GraphQLError} Throws an error if the user session is invalid.
     * @memberOf Subscription
     * @name subscribeEditSpread
     * @function
     */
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

    /**
     * Subscribe to the added currency.
     * @returns {Promise<Currency>} The subscribed currency.
     * @throws {GraphQLError} Throws an error if the user session is invalid.
     * @memberOf Subscription
     * @name subscribeAddedCurrency
     * @function
     */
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

    /**
     * Subscribe to the added market currency.
     * @param {int} session.id - The ID of the session.
     * @returns {Promise<Currency[]>} The subscribed currencies.
     * @throws {GraphQLError} Throws an error if the user session is invalid.
     * @memberOf Subscription
     * @name subscribeAddedMarketCurrency
     * @function
     */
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

    /**
     * Subscribe to the user team object when user sign in.
     * @returns {Promise<UserTeam>} The subscribed user team object.
     * @throws {GraphQLError} Throws an error if the user session is invalid.
     * @memberOf Subscription
     * @name subscribeSignInUserTeam
     * @function
     */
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

    // ************************* SUBSCRIPTION FOR LIMIT *********************

    /**
     * Subscribe to the session config object for a specific session.
     * @param {int} sessionId - The ID of the session.
     * @returns {Promise<Session>} The subscribed session config object.
     * @throws {GraphQLError} Throws an error if the session is invalid.
     * @memberOf Subscription
     * @name subscribeLimitConfig
     * @function
     */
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
    /**
     * Subscribe to the added graph for a specific session.
     * @param {int} sessionId - The ID of the session.
     * @returns {Promise<Graph>} The subscribed added graph.
     * @throws {GraphQLError} Throws an error if the session is invalid.
     * @memberOf Subscription
     * @name subscribeAddedGraph
     * @function
     */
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

    /**
     * Subscribe to the user team privilege for a specific session and currency.
     * @param {int} sessionCurrencyId - The ID of the session currency.
     * @returns {Promise<LastUserTeamPrivilege>} The subscribed user team privilege.
     * @throws {GraphQLError} Throws an error if the session is invalid.
     * @memberOf Subscription
     * @name subscribeUserTeamPrivilege
     * @function
     */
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

    // **************************** TRADER SUBSCRIPTION **************************

    t.field('subscribeBanTrader', {
      type: 'User',
      subscribe: async (payload, args, ctx) => {
        const userId = getSocketUserId(ctx)
        // get the userTeam objrect from the userTd
        const userTeam = await ctx.prisma.userTeam.findFirst({
          where: {
            id: userId,
          },
        })
        return pipe(
          ctx.pubsub.asyncIterator('UPDATE_USER_STATUS'),
          map((payload) => payload.data),
          filter((payload) => {
            return payload.id == userTeam.userId
          }),
        )
      },
      resolve: (payload) => {
        return payload
      },
    })

    t.field('subscribeBanAdmin', {
      type: 'User',
      subscribe: async (payload, args, ctx) => {
        const userId = getSocketUserId(ctx)
        return pipe(
          ctx.pubsub.asyncIterator('UPDATE_ADMIN_STATUS'),
          map((payload) => payload.data),
          filter((payload) => {
            return payload.admin.id == userId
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
