
const { intArg, nonNull, stringArg, extendType, arg } = require('nexus')
const { getUserId } = require('../../auth/jwt')





const Mutation = extendType({
    type: "Mutation",
    definition(t) {
        t.nonNull.field('CreateDirectSpot', {
            type: 'Transaction',
            args: {
                type: nonNull(arg({ type: "Type" })),
                // recipientId: intArg(),
                rateId: nonNull(intArg()),
                currencyId: nonNull(intArg())
            },
            resolve: async (_, args, context) => {
                const recipientId = getUserId(context)
                const session = await context.prisma.userSession.findUnique({
                    where: {
                        id: recipientId
                    }
                })
                const rate = await context.prisma.sessionRate.findFirst({
                    where: {
                        sessionId: session.sessionId,
                        currencyId: args.currencyId
                    },
                    orderBy: {
                        id: "desc"
                    }
                })

                // const dataUsers = (await context.prisma.socketToken.findMany({
                //     where: {
                //         sessionId: session.sessionId,
                //     }
                // })).map(v => v.userId)
                const best = await context.prisma.bestMarketRate.findMany({
                    distinct: ["currencyId", "sessionId", "type"],
                    where: {
                        // userId: {
                        //     in: dataUsers
                        // },
                        sessionId: session.sessionId,
                        currencyId: args.currencyId,
                    },
                    orderBy: {
                        id: 'desc'
                    },
                })
                let v1 = best[0]
                let v2 = best[1]

                const value = await context.prisma.transaction.create({
                    data: {
                        type: args.type,
                        sessionRateId: rate.id,
                        bestSpotRatesAskId: !v1?.type ? v1?.bestSpotId : v2?.bestSpotId,
                        bestSpotRatesBidId: v1?.type ? v1?.bestSpotId : v2?.bestSpotId,
                        directSpot: {
                            create: {
                                recipientId: recipientId,
                                rateId: args.rateId
                            }
                        }
                    },
                    include: {
                        directSpot: true
                    }
                })

                const blotter = await context.prisma.fxBlotterDirectSpot.findUnique({
                    where: {
                        id: value.id
                    }
                })

                let market = 1;
                if (blotter.market == "SPOT") {
                    market = 0.5
                } else if (blotter.market == "NIGOCIATE") {
                    market = 0.7
                }
                context.prisma.userScore.findUnique({
                    where: {
                        userSessionId_currencyId: {
                            userSessionId: blotter.recipientId,
                            currencyId: blotter.currencyId
                        }
                    }
                }).then(async (data) => {
                    if (data) {
                        const { avgBuy, avgSell, sellCount, buyCount, staticPnl } = data
                        if (blotter.action) {
                            const pnl = (avgSell * sellCount + blotter.sell) / (sellCount + 1)
                            await context.prisma.userScore.update({
                                data: {
                                    sellCount: { increment: 1 },
                                    staticPnl: staticPnl + (blotter.amount * (blotter.sell - avgBuy)),
                                    avgSell: pnl > 0 ? pnl * market : pnl
                                },
                                where: {
                                    userSessionId_currencyId: {
                                        userSessionId: blotter.recipientId,
                                        currencyId: blotter.currencyId
                                    }
                                }
                            })
                            // .then((e) => console.log("1", e))
                            // .catch((e) => console.log("1", e))
                        }
                        else {
                            const pnl = (avgBuy * buyCount + blotter.buy) / (buyCount + 1)
                            await context.prisma.userScore.update({
                                data: {
                                    buyCount: { increment: 1 },
                                    staticPnl: staticPnl + (blotter.amount * (avgSell - blotter.buy)),
                                    avgBuy: pnl > 0 ? pnl * market : pnl
                                },
                                where: {
                                    userSessionId_currencyId: {
                                        userSessionId: blotter.recipientId,
                                        currencyId: blotter.currencyId
                                    }
                                }
                            })
                            // .then((e) => console.log("2", e))
                            // .catch((e) => console.log("2", e))
                        }
                    }
                })

                context.prisma.userScore.findUnique({
                    where: {
                        userSessionId_currencyId: {
                            userSessionId: blotter.senderId,
                            currencyId: blotter.currencyId
                        }
                    }
                }).then(async (data) => {
                    if (data) {
                        const { avgBuy, avgSell, sellCount, buyCount, staticPnl } = data
                        if (blotter.action) {
                            const pnl = (avgBuy * buyCount + blotter.sell) / (buyCount + 1)
                            await context.prisma.userScore.update({
                                data: {
                                    buyCount: { increment: 1 },
                                    staticPnl: staticPnl + (blotter.amount * (avgSell - blotter.sell)),
                                    avgBuy: pnl > 0 ? pnl * market : pnl
                                },
                                where: {
                                    userSessionId_currencyId: {
                                        userSessionId: blotter.senderId,
                                        currencyId: blotter.currencyId
                                    }
                                }
                            })
                            // .then((e) => console.log("3", e))
                            // .catch((e) => console.log("3", e))
                        }
                        else {
                            const pnl = (avgSell * sellCount + blotter.buy) / (sellCount + 1)
                            await context.prisma.userScore.update({
                                data: {
                                    sellCount: { increment: 1 },
                                    staticPnl: staticPnl + (blotter.amount * (blotter.buy - avgBuy)),
                                    avgSell: pnl > 0 ? pnl * market : pnl
                                },
                                where: {
                                    userSessionId_currencyId: {
                                        userSessionId: blotter.senderId,
                                        currencyId: blotter.currencyId
                                    }
                                }
                            })
                            // .then((e) => console.log("4", e))
                            // .catch((e) => console.log("4", e))
                        }
                    }
                })
                context.pubsub.publish("updateblotter", blotter)
                return value
            }
        })
    }
})







module.exports = { Mutation }