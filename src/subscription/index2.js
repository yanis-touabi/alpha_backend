// const { withFilter } = require('graphql-subscriptions')
// const { subscriptionType, intArg, nonNull } = require('nexus')
// const { getSocketUserId } = require('../auth/jwt')
// const { getSocketSession, getSocketUserSessionId } = require('../utils')
// const { pipe, map, filter } = require('graphql-yoga')

// const Subscription = subscriptionType({
//   definition(t) {
//     //SPOT
//     t.nonNull.list.nonNull.field('bestmarket', {
//       type: "SpotBestMarketRate",
//       subscribe(_root, _args, ctx) {
//         return ctx.pubsub.asyncIterator('bestmarket')
//       },
//       async resolve(payload, args, context, info) {
//         const userId = getSocketUserId(context)
//         const session = await context.prisma.userSession.findFirst({
//           where: {
//             id: userId ?? 0,
//           },
//         })
//         return context.prisma.spotBestMarketRate.findMany({
//           where: {
//             sessionId: session.sessionId,
//           },
//           orderBy: {
//             id: 'desc',
//           },
//         })
//       },
//     })
//     t.nonNull.list.nonNull.field('bestmarketBySession', {
//       type: "SpotBestMarketRate",
//       args: {
//         id: intArg(),
//       },
//       subscribe(_root, _args, ctx) {
//         return ctx.pubsub.asyncIterator('bestmarketsession')
//       },
//       resolve: async (_, args, context) => {
//         return context.prisma.spotBestMarketRate.findMany({
//           where: {
//             sessionId: args.id,
//           },
//           orderBy: {
//             id: 'desc',
//           },
//         })
//       },
//     })
//     t.nullable.field('me', {
//       type: 'UserSession',
//       subscribe: withFilter(
//         (_, _args, ctx) => ctx.pubsub.asyncIterator('me'),
//         async (payload, variables, ctx) => {
//           const userId = getSocketUserId(ctx)
//           return payload.id === userId
//         },
//       ),
//       async resolve(payload, args, context, info) {
//         return payload.payload
//       },
//     })

//     t.nonNull.list.nonNull.field('sessionTraders', {
//       type: 'UserSession',
//       args: {
//         id: intArg(),
//       },
//       subscribe(_root, _args, ctx) {
//         return ctx.pubsub.asyncIterator('admintraders')
//       },
//       async resolve(payload, args, context, info) {
//         const item = await context.prisma.userSession.findMany({
//           where: {
//             sessionId: args.id,
//           },
//         })
//         return item
//       },
//     })

//     t.nonNull.list.nonNull.field('Traders', {
//       type: 'UserSession',
//       subscribe(_root, _args, ctx) {
//         return ctx.pubsub.asyncIterator('updatemarket')
//       },
//       async resolve(payload, args, context, info) {
//         const userId = getSocketUserId(context)
//         const value = await context.prisma.userSession.findMany({
//           where: {
//             isLoggedIn: true,
//             NOT: {
//               id: userId,
//             },
//           },
//           select: {
//             id: true,
//           },
//         })
//         const filter = value.map((v, i) => {
//           return v.id
//         })
//         const session = await context.prisma.userSession.findFirst({
//           where: {
//             id: userId,
//           },
//         })
//         const item = await context.prisma.userSession.findMany({
//           where: {
//             sessionId: session.sessionId,
//             id: {
//               in: filter,
//             },
//           },
//         })
//         return item
//       },
//     })

//     //Modified
//     t.field('AllGameCalls', {
//       type: 'CorporateWithData',
//       subscribe: withFilter(
//         (_, _args, ctx) => ctx.pubsub.asyncIterator('allGame'),
//         async (payload, variables, ctx) => {
//           const userId = getSocketUserId(ctx)
//           const session = await ctx.prisma.userSession.findUnique({
//             where: {
//               id: userId,
//             },
//           })
//           return payload.pay === undefined || payload.pay == session.sessionId
//         },
//       ),
//       async resolve(payload, args, context, info) {
//         //
//         return payload
//       },
//     })

//     t.nonNull.list.field('allGraphData', {
//       type: 'GraphDataTest',
//       args: {
//         id: intArg(),
//       },
//       subscribe: withFilter(
//         (_, _args, ctx) => ctx.pubsub.asyncIterator('allgraph'),
//         async (payload, variables, ctx) => {
//           const userId = getSocketUserId(ctx)
//           const session = await ctx.prisma.userSession.findUnique({
//             where: {
//               id: userId,
//             },
//           })
//           return (
//             payload.sid === session.sessionId &&
//             variables.id == payload.data[0].graphId
//           )
//         },
//       ),
//       async resolve(payload, args, context, info) {
//         //
//         return payload.data
//       },
//     })

//     t.field('AllNegotiate', {
//       type: 'NegotiateSpotWithData',
//       subscribe: withFilter(
//         (_, _args, ctx) => ctx.pubsub.asyncIterator('allNegotiate'),
//         (payload, variables, ctx) => {
//           const userId = getSocketUserId(ctx)
//           return (
//             userId == payload.value.senderId ||
//             userId == payload.value.recipientId
//           )
//         },
//       ),
//       async resolve(payload, args, context, info) {
//         return {
//           value: payload.value,
//           type: payload.type,
//         }
//       },
//     })
//     t.field('TransactionsByUserSession', {
//       type: 'SpotBlotter',
//       subscribe: withFilter(
//         (_, _args, ctx) => ctx.pubsub.asyncIterator('updateblotter'),
//         (payload, variables, ctx) => {
//           const userId = getSocketUserId(ctx)
//           return userId == payload.senderId || userId == payload.recipientId
//         },
//       ),
//       async resolve(payload, args, context, info) {
//         return payload
//       },
//     })

//     t.int('RankByUser', {
//       subscribe: withFilter(
//         (_, _args, ctx) => ctx.pubsub.asyncIterator('updaterank'),
//         async (payload, variables, ctx) => {
//           const userId = getSocketUserId(ctx)
//           const { sessionId } = await ctx.prisma.userSession.findUnique({
//             where: {
//               id: userId,
//             },
//           })
//           return sessionId == payload.sessionId
//         },
//       ),
//       async resolve(payload, args, context, info) {
//         return payload
//       },
//     })
//     t.nonNull.field('LoadAllChats', {
//       type: 'Chat',
//       subscribe: withFilter(
//         (_, _args, ctx) => ctx.pubsub.asyncIterator('updateChat'),
//         (payload, variables, ctx) => {
//           const userId = getSocketUserId(ctx)
//           return (
//             (userId == payload.senderId || userId == payload.recipientId) &&
//             (variables.id == payload.senderId ||
//               variables.id == payload.recipientId)
//           )
//         },
//       ),
//       args: {
//         id: nonNull(intArg()),
//       },
//       resolve: async (payload, args, context) => {
//         return payload
//       },
//     })

//     t.field('GraphById', {
//       type: 'GraphData',
//       args: {
//         id: nonNull(intArg()),
//       },
//       subscribe: withFilter(
//         (_, _args, ctx) => ctx.pubsub.asyncIterator('loadGraph'),
//         (payload, variables, ctx) => {
//           return payload.id == variables.id
//         },
//       ),
//       resolve: (payload, args, context) => {
//         return payload.value
//       },
//     })
//     t.field('loadConfig', {
//       type: 'ConfigData',
//       subscribe: withFilter(
//         (_, _args, ctx) => {
//           return ctx.pubsub.asyncIterator('loadConfig')
//         },
//         async (payload, variables, ctx) => {
//           const user = getSocketUserId(ctx)
//           const { sessionId } = await ctx.prisma.userSession.findUnique({
//             where: {
//               id: user,
//             },
//           })
//           return payload.value.sessionId == sessionId
//         },
//       ),
//       resolve: (payload, args, context) => {
//         // console.log("ok")
//         return payload
//       },
//     })

//     t.field('userRate', {
//       type: "SpotMarketRate",
//       subscribe: withFilter(
//         (_, _args, ctx) => {
//           return ctx.pubsub.asyncIterator('userRate')
//         },
//         async (payload, variables, ctx) => {
//           const { id } = getSocketSession(ctx)
//           return payload.sessionId == id
//         },
//       ),
//       resolve: (payload, args, context) => {
//         const userId = getSocketUserId(context)
//         return context.prisma.spotMarketRate.findFirst({
//           where: {
//             userSessionId: userId,
//             currencyId: payload.currencyId,
//           },
//         })
//       },
//     })

//     t.field('loadNews', {
//       type: 'News',
//       subscribe: withFilter(
//         (_, _args, ctx) => ctx.pubsub.asyncIterator('loadNews'),
//         async (payload, variables, ctx) => {
//           const user = getSocketUserId(ctx)

//           const { sessionId } = await ctx.prisma.userSession.findUnique({
//             where: {
//               id: user,
//             },
//           })
//           return payload.sessionId == sessionId
//         },
//       ),
//       resolve: (payload, args, context) => {
//         return payload
//       },
//     })

//     t.nonNull.list.nonNull.field('TransactionsBySession', {
//       type: 'SpotBlotter',
//       subscribe(_root, _args, ctx) {
//         return ctx.pubsub.asyncIterator('TransactionsBySession')
//       },
//       args: {
//         sessionId: intArg(),
//       },
//       async resolve(payload, args, context, info) {
//         const { sessionId } = args
//         return context.prisma.spotBlotter.findMany({
//           where: {
//             sessionId: sessionId,
//           },
//           orderBy: {
//             id: 'asc',
//           },
//         })
//       },
//     })
//     //FORWARD

//     t.field('forwardCorporateAdded', {
//       type: 'ForwardCorporate',
//       subscribe: async (payload, args, ctx) => {
//         const session = getSocketSession(ctx)
//         return pipe(
//           ctx.pubsub.asyncIterator('FORWARD_CORPORATE_ADDED'),
//           map((payload) => payload.forwardCorporateAdded),
//           filter((forwardCorporateAdded) => {
//             return forwardCorporateAdded.sessionId === session.id
//           }),
//         )
//       },
//       resolve: (payload) => {
//         return payload.createdForwardCorporate
//       },
//     })

//     t.field('forwardCorporateFinished', {
//       type: 'ForwardCorporateBestDealer',
//       subscribe: (payload, args, ctx) => {
//         const id = parseInt(getSocketUserSessionId(ctx), 10)
//         const session = getSocketSession(ctx)
//         return pipe(
//           ctx.pubsub.asyncIterator('FORWARD_CORPORATE_FINISHED'),
//           map((payload) => payload.forwardCorporateFinished),
//           filter((forwardCorporateFinished) => {
//             return (
//               forwardCorporateFinished.ForwardCorporateBestDealer.dealerId ===
//               id && forwardCorporateFinished.sessionId === session.id
//             )
//           }),
//         )
//       },
//       resolve: (payload) => {
//         return payload.ForwardCorporateBestDealer
//       },
//     })

//     t.field('forwardCorporateDealAdded', {
//       type: 'ForwardCorporateDeal',
//       subscribe: async (payload, args, ctx) => {
//         const session = getSocketSession(ctx)
//         return pipe(
//           ctx.pubsub.asyncIterator('FORWARD_CORPORATE_DEAL_ADDED'),
//           map((payload) => payload.forwardCorporateDealAdded),
//           filter((forwardCorporateDealAdded) => {
//             return forwardCorporateDealAdded.sessionId === session.id
//           }),
//         )
//       },
//       resolve: (payload) => {
//         return payload.createdForwardCorporateDeal
//       },
//     })

//     t.field('directForwardAdded', {
//       type: 'BlotterForward',
//       subscribe: (payload, args, ctx) => {
//         const id = getSocketUserSessionId(ctx)
//         return pipe(
//           ctx.pubsub.asyncIterator('DIRECT_FORWARD_ADDED'),
//           map((payload) => payload),
//           filter((directForwardAdded) => {
//             return directForwardAdded.senderId === id
//           }),
//         )
//       },
//       resolve: (payload) => {
//         return payload.directForwardAdded
//       },
//     })

//     t.field('negotiateForwardAdded', {
//       type: 'NegotiateForward',
//       subscribe: (payload, args, ctx) => {
//         const id = getSocketUserSessionId(ctx)
//         return pipe(
//           ctx.pubsub.asyncIterator('NEGOTIATE_FORWARD_ADDED'),
//           map((payload) => {
//             return payload
//           }),
//           filter((negotiateForwardAdded) => {
//             return negotiateForwardAdded.id == id
//           }),
//         )
//       },
//       resolve: (payload) => {
//         return payload.negotiateForwardAdded
//       },
//     })

//     t.list.field('fairValue', {
//       type: 'MmkFairValue',
//       args: {
//         currencyId: nonNull(intArg()),
//       },
//       subscribe: async (payload, args, ctx) => {
//         const session = getSocketSession(ctx)
//         const userSessionId = getSocketUserSessionId(ctx)

//         return pipe(
//           ctx.pubsub.asyncIterator('FAIR_VALUE'),
//           map((payload) => payload),
//           filter((payload) => {
//             return (
//               payload.currencyId == args.currencyId &&
//               session.id == payload.sessionId &&
//               payload.id != userSessionId
//             )
//           }),
//         )
//       },
//       resolve: (payload) => {
//         return payload.fairValue
//       },
//     })

//     t.list.field('bestFwdRate', {
//       type: 'BestFwdRateView',
//       args: {
//         currencyId: nonNull(intArg()),
//       },
//       subscribe: async (payload, args, ctx) => {
//         const session = getSocketSession(ctx)
//         const userSessionId = getSocketUserSessionId(ctx)

//         return pipe(
//           ctx.pubsub.asyncIterator('BEST_FWD_RATES'),
//           map((payload) => payload),
//           filter((payload) => {
//             return (
//               payload.currencyId == args.currencyId &&
//               session.id == payload.sessionId &&
//               payload.id != userSessionId
//             )
//           }),
//         )
//       },
//       resolve: (payload) => {
//         return payload.loadBestFwdRate
//       },
//     })

//     /** MMK**/

//     t.field('bestMmkUserRate', {
//       type: 'BestMmkRateView',
//       args: {
//         currencyId: nonNull(intArg()),
//       },
//       subscribe: (payload, args, ctx) => {
//         const session = getSocketSession(ctx)
//         const userSessionId = getSocketUserSessionId(ctx)
//         return pipe(
//           ctx.pubsub.asyncIterator('BEST_MMK_RATES'),
//           map((payload) => payload),
//           filter((payload) => {
//             return (
//               payload.currencyId == args.currencyId &&
//               session.id == payload.sessionId &&
//               payload.id != userSessionId
//             )
//           }),
//         )
//       },
//       resolve: (payload) => {
//         return payload.loadBestMmkRate
//       },
//     })

//     t.field('lastMmkUsersRate', {
//       type: 'MmkUserRate',
//       args: {
//         currencyId: nonNull(intArg()),
//       },
//       subscribe: (payload, args, ctx) => {
//         const session = getSocketSession(ctx)
//         const userSessionId = getSocketUserSessionId(ctx)
//         return pipe(
//           ctx.pubsub.asyncIterator('LAST_MMK_USER_RATES'),
//           map((payload) => payload),
//           filter((payload) => {
//             return (
//               payload.currencyId == args.currencyId &&
//               session.id == payload.sessionId &&
//               payload.id != userSessionId
//             )
//           }),
//         )
//       },
//       resolve: (payload) => {
//         return payload.lastMmkUsersRate
//       },
//     })

//     t.field('directMmkAdded', {
//       type: 'BlotterMmk',
//       subscribe: (payload, args, ctx) => {
//         const id = getSocketUserSessionId(ctx)
//         return pipe(
//           ctx.pubsub.asyncIterator('DIRECT_MMK_ADDED'),
//           map((payload) => payload),
//           filter((directMmkAdded) => {
//             return directMmkAdded.senderId === id
//           }),
//         )
//       },
//       resolve: (payload) => {
//         return payload.directMmkAdded
//       },
//     })

//     t.field('negotiateMmkAdded', {
//       type: 'NegotiateMmk',
//       subscribe: (payload, args, ctx) => {
//         const id = getSocketUserSessionId(ctx)
//         return pipe(
//           ctx.pubsub.asyncIterator('NEGOTIATE_MMK_ADDED'),
//           map((payload) => {
//             return payload
//           }),
//           filter((negotiateMmkAdded) => {
//             return negotiateMmkAdded.id == id
//           }),
//         )
//       },
//       resolve: (payload) => {
//         return payload.negotiateMmkAdded
//       },
//     })
//     /*** */
//     t.field('negotiateForwardAccept', {
//       type: 'BlotterForward',
//       subscribe: (payload, args, ctx) => {
//         const id = parseInt(getSocketUserSessionId(ctx), 10)
//         const session = getSocketSession(ctx)
//         return pipe(
//           ctx.pubsub.asyncIterator('NEGOTIATE_FORWARD_ACCEPT'),
//           map((payload) => {
//             return payload.negotiateForwardAccept
//           }),
//           filter((negotiateForwardAccept) => {
//             return (
//               (negotiateForwardAccept.BlotterForward.recipient === id ||
//                 negotiateForwardAccept.BlotterForward.sender === id) &&
//               negotiateForwardAccept.sessionId == session.id
//             )
//           }),
//         )
//       },
//       resolve: (payload) => {
//         return payload.BlotterForward
//       },
//     })

//     t.field('fwdRate', {
//       type: "FwdRate",
//       subscribe: (payload, args, ctx) => {
//         const session = getSocketSession(ctx)
//         return pipe(
//           ctx.pubsub.asyncIterator('FWD_RATES'),
//           filter((payload) => {
//             return payload.sessionId == session.id
//           }),
//         )
//       },
//       resolve: (payload) => {
//         return payload.fwdRateToInsert
//       },
//     })

//     t.field('mmkTransactionAdded', {
//       type: 'MmkTransaction',
//       subscribe: (payload, args, ctx) => {
//         return pipe(
//           ctx.pubsub.asyncIterator('MMK_TRANSACTION_ADDED'),
//           map((payload) => payload.mmkTransactionAdded),
//           filter((mmkTransactionAdded) => {
//             return mmkTransactionAdded.sessionId === session.id
//           }),
//         )
//       },
//       resolve: async (payload) => {
//         const mmkFairValue = await context.prisma.FairValue.findMany({
//           where: {
//             currencyId: args.currencyId,
//             tenorId: args.tenorId,
//           },
//         })

//         // Publish a message to the "FAIR_VALUE_ADDED" channel
//         context.pubsub.publish('FAIR_VALUE', {
//           fairValue: mmkFairValue,
//         })
//         return payload
//       },
//     })

//     t.field('directSwapAdded', {
//       type: 'BlotterSwap',
//       subscribe: (payload, args, ctx) => {
//         const id = parseInt(getSocketUserSessionId(ctx), 10)
//         return pipe(
//           ctx.pubsub.asyncIterator('DIRECT_SWAP_ADDED'),
//           map((payload) => payload.directSwapAdded),
//           filter((directSwapAdded) => {
//             return (
//               directSwapAdded.recipient === id || directSwapAdded.sender === id
//             )
//           }),
//         )
//       },
//       resolve: (payload) => {
//         return payload.blotterSwap
//       },
//     })

//     t.field('negotiateSwapAdded', {
//       type: 'NegotiateSwap',
//       subscribe: (payload, args, ctx) => {
//         const id = parseInt(getSocketUserSessionId(ctx), 10)
//         const session = getSocketSession(ctx)
//         return pipe(
//           ctx.pubsub.asyncIterator('NEGOTIATE_SWAP_ADDED'),
//           map((payload) => {
//             return payload.negotiateSwapAdded
//           }),
//           filter((negotiateSwapAdded) => {
//             return (
//               (negotiateSwapAdded.recipientId === id ||
//                 negotiateSwapAdded.senderId === id) &&
//               negotiateSwapAdded.sessionId === session.id
//             )
//           }),
//         )
//       },
//       resolve: (payload) => {
//         return payload.negtiateSwap
//       },
//     })

//     t.field('corporateSwapAdded', {
//       type: 'CorporateSwap',
//       subscribe: async (payload, args, ctx) => {
//         const session = getSocketSession(ctx)
//         return pipe(
//           ctx.pubsub.asyncIterator('SWAP_CORPORATE_ADDED'),
//           map((payload) => payload.swapCorporateAdded),
//           filter((swapCorporateAdded) => {
//             return swapCorporateAdded.sessionId === session.id
//           }),
//         )
//       },
//       resolve: (payload) => {
//         return payload.createdSwapCorporate
//       },
//     })

//     t.field('swapCorporateDealAdded', {
//       type: 'SwapCorporateDeal',
//       subscribe: async (payload, args, ctx) => {
//         const session = getSocketSession(ctx)
//         return pipe(
//           ctx.pubsub.asyncIterator('SWAP_CORPORATE_DEAL_ADDED'),
//           map((payload) => payload.swapCorporateDealAdded),
//           filter((swapCorporateDealAdded) => {
//             return swapCorporateDealAdded.sessionId === session.id
//           }),
//         )
//       },
//       resolve: (payload) => {
//         return payload.createdSwapCorporateDeal
//       },
//     })
//     t.field('hedged', {
//       type: 'Hedged',
//       subscribe: async (payload, args, ctx) => {
//         const session = getSocketSession(ctx)
//         return pipe(
//           ctx.pubsub.asyncIterator('HEDGED'),
//           filter((payload) => {
//             return payload.sessionId === session.id
//           }),
//         )
//       },
//       resolve: (payload) => {
//         return payload.createdHedged
//       },
//     })
//   },
// })

// module.exports = {
//   Subscription,
// }
