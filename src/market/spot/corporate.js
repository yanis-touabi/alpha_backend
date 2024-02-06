const {
  extendType,
  nonNull,
  intArg,
  arg,
  floatArg,
  subscriptionType,
} = require('nexus')
const { getUserId } = require('../../auth/jwt')
const { GraphQLError } = require('graphql')

const Mutation = extendType({
  type: 'Mutation',
  definition(t) {
    t.nonNull.field('CreateCorporate', {
      type: "SpotTransaction",
      args: {
        type: arg({ type: 'Type' }),
        amount: intArg(),
        cid: intArg(),
        sid: intArg(),
      },
      resolve: async (_, args, context) => {
        try {
          const value = await context.prisma.sessionRate.findFirst({
            where: {
              currencyId: args.cid,
              sessionId: args.sid
            },
            orderBy: {
              id: 'desc',
            },
          })

          // const dataUsers = (await context.prisma.socketToken.findMany({
          //   where: {
          //     sessionId: currency.sessionId,
          //   }
          // })).map(v => v.userId)
          const best = await context.prisma.spotBestMarketRate.findMany({
            distinct: ["currencyId", "sessionId", "type"],
            where: {
              currencyId: args.cid,
              sessionId: args.sid
            },
            orderBy: {
              id: 'desc'
            },
          })
          let v1 = best[0]
          let v2 = best[1]
          const data = await context.prisma.spotTransaction.create({
            data: {
              type: args.type,
              sessionRateId: value.id,
              bestSpotRateAskId: !v1?.type ? v1?.bestSpotId : v2?.bestSpotId,
              bestSpotRateBidId: v1?.type ? v1?.bestSpotId : v2?.bestSpotId,
              corporate: {
                create: {
                  // data: {
                  amount: args.amount,
                  // }
                },
              },
            },
            include: {
              corporate: {
                // include:{
                //   transaction:{
                //     include:{
                //       sessionRate:{
                //         include:{
                //           sessionCurrency:true
                //         }
                //       }
                //     }
                //   }
                // }
              },
            },
          })
          setTimeout(async () => {
            const value = await context.prisma.spotCorporate.update({
              where: {
                id: data.spotCorporate.id,
              },
              data: {
                finished: true,
              },
            })
            context.pubsub.publish('allGame', {
              value: [value],
              pay: args.sid,
              type: 2,
            })
            const values = await context.prisma.spotBlotter.findUnique({
              where: {
                id: data.id,
              },
            })
            if (values) {

              context.prisma.userScore.findUnique({
                where: {
                  userSessionId_currencyId: {
                    userSessionId: values.recipientId,
                    currencyId: values.currencyId
                  }
                }
              }).then(async (data) => {
                if (data) {
                  const { avgBuy, avgSell, sellCount, buyCount, staticPnl } = data

                  let market = 1;
                  if (values.market == "SPOT") {
                    market = 0.5
                  } else if (values.market == "NIGOCIATE") {
                    market = 0.7
                  }
                  if (data.action) {
                    const pnl = (avgSell * sellCount + values.sell) / (sellCount + 1)
                    await context.prisma.userScore.update({
                      data: {
                        sellCount: { increment: 1 },
                        staticPnl: staticPnl + (values.amount * (values.sell - avgBuy)),
                        avgSell: pnl > 0 ? pnl * market : pnl
                      },
                      where: {
                        userSessionId_currencyId: {
                          userSessionId: values.recipientId,
                          currencyId: values.currencyId
                        }
                      }
                    })
                  }
                  else {
                    const pnl = (avgBuy * buyCount + values.buy) / (buyCount + 1)
                    await context.prisma.userScore.update({
                      data: {
                        buyCount: { increment: 1 },
                        staticPnl: staticPnl + (values.amount * (avgSell - values.buy)),
                        avgBuy: pnl > 0 ? pnl * market : pnl
                      },
                      where: {
                        userSessionId_currencyId: {
                          userSessionId: values.recipientId,
                          currencyId: values.currencyId
                        }
                      }
                    })
                  }
                }
              })
              context.pubsub.publish('updateblotter', values)
            }
          }, 60000)
          context.pubsub.publish('allGame', {
            value: [data.corporate],
            type: 0,
          })
          return data
        } catch (e) {
          return new GraphQLError('No User Yet')
        }
      },
    })

    t.nonNull.field('AddDeal', {
      type: "SpotCorporateDeal",
      args: {
        price: floatArg(),
        corporateId: intArg(),
      },
      resolve: async (_, args, context) => {
        const dealerId = getUserId(context)
        const val = await context.prisma.spotCorporateDeal.create({
          data: {
            price: args.price,
            dealerId: dealerId,
            corporateId: args.corporateId,
          },
          include: {
            corporate: true,
          },
        })
        context.pubsub.publish('allGame', {
          value: [val.corporate],
          type: 1,
        })
        return val
      },
    })
  },
})

const Query = extendType({
  type: 'Query',
  definition(t) {
    t.nonNull.list.nonNull.field('SessionCalls', {
      type: 'SpotBlotter',
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        const { sessionId } = await context.prisma.userSession.findUnique({
          where: {
            id: userId,
          },
        })
        return context.prisma.spotBlotter.findMany({
          where: {
            market: "CORPORATE",
            sessionId: sessionId
          },
          orderBy: {
            id: "asc"
          }
        })
        // console.log(value)
      },
    })
    // t.nonNull.list.nonNull.field('AllCalls', {
    //   type: 'SpotBlotter',
    //   args: {
    //     id: nonNull(intArg()),
    //   },
    //   resolve: (_, args, context) => {
    //     return context.prisma.spotBlotter.findMany({
    //       where: {
    //         market: "CORPORATE",
    //         sessionId: args.id || undefined
    //       },
    //       orderBy: {
    //         id: "asc"
    //       }
    //     })
    //   },
    // })
    t.nonNull.list.nonNull.field('AllGameCalls', {
      type: "SpotCorporate",
      resolve: async (_, args, context) => {
        const id = getUserId(context)
        const { sessionId } = await context.prisma.userSession.findUnique({
          where: {
            id: id,
          },
        })
        const value = await context.prisma.spotCorporate.findMany({
          where: {
            finished: false,
            transaction: {
              sessionRate: {
                sessionId: sessionId,
              },
            },
          },
          orderBy: {
            id: 'asc',
          },
        })
        return value
      },
    })
  },
})

module.exports = { Mutation, Query }
