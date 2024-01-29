
const { intArg, nonNull, stringArg, extendType, arg, floatArg, subscriptionType } = require('nexus')
const { getUserId, getSocketUserId } = require('../../auth/jwt')
const fs = require('fs');
const path = require('path');

const { MAX_NEGOCIATE, MAX_NEGOCIATE_FINISH } = require("../../constant");


const Mutation = extendType({
    type: "Mutation",
    definition(t) {
        t.nonNull.field('CreatenegociateSpot', {
            type: 'Transaction',
            args: {
                amount: nonNull(floatArg()),
                senderId: nonNull(intArg()),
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

                const transaction = await context.prisma.transaction.create({
                    data: {
                        sessionRateId: rate.id,
                        bestSpotRatesAskId: !v1?.type ? v1?.bestSpotId : v2?.bestSpotId,
                        bestSpotRatesBidId: v1?.type ? v1?.bestSpotId : v2?.bestSpotId,
                        negociateSpot: {
                            create: {
                                amount: args.amount,
                                recipientId: recipientId,
                                senderId: args.senderId
                            }
                        }
                    },
                    include: {
                        negociateSpot: true
                    }
                })

                setTimeout(async () => {
                    const value = await context.prisma.negociateSpot.findFirst({
                        where: {
                            id: transaction.negociateSpot.id,
                            buy: 0,
                            sell: 0
                        }
                    })
                    if (value) {
                        const rates = await context.prisma.rate.findFirst({
                            where: {
                                userSessionId: transaction.negociateSpot.senderId,
                                currencyId: args.currencyId
                            },
                            orderBy: {
                                id: "desc"
                            }
                        })

                        const data = await context.prisma.negociateSpot.update({
                            data: {
                                buy: rates.buy,
                                sell: rates.sell
                            },
                            where: {
                                id: transaction.negociateSpot.id
                            }
                        })
                        context.pubsub.publish('allNegociate', {
                            value: data,
                            type: 1
                        })
                    }
                }, MAX_NEGOCIATE)

                setTimeout(async () => {
                    const value = await context.prisma.transaction.findFirst({
                        where: {
                            id: transaction.id,
                            type: null
                        }
                    })
                    if (value) {
                        const items = await context.prisma.negociateSpot.update({
                            data: {
                                finished: true
                            },
                            include: {
                                transaction: true
                            },
                            where: {
                                id: transaction.negociateSpot.id
                            }
                        })
                        context.pubsub.publish('allNegociate', {
                            value: items,
                            type: 2
                        })
                    }
                }, MAX_NEGOCIATE_FINISH)
                //console.log(transaction)
                context.pubsub.publish('allNegociate', {
                    value: transaction.negociateSpot,
                    type: 0
                })
                return transaction
            }
        })
        t.nonNull.field('SetnegociateSpot', {
            type: 'NegociateSpot',
            args: {
                buy: nonNull(floatArg()),
                sell: nonNull(floatArg()),
                id: nonNull(intArg())
            },
            resolve: async (_, args, context) => {
                const transaction = await context.prisma.negociateSpot.update({
                    data: {
                        buy: args.buy,
                        sell: args.sell
                    },
                    where: {
                        id: args.id
                    }
                })
                context.pubsub.publish('allNegociate', {
                    value: transaction,
                    type: 1
                })
                return transaction
            }
        })
        t.nonNull.field('RelanceNegociateSpot', {
            type: 'NegociateSpot',
            args: {
                id: nonNull(intArg())
            },
            resolve: async (_, args, context) => {
                return context.prisma.negociateSpot.update({
                    data: {
                        notif: {
                            increment: 1
                        }
                    },
                    where: {
                        id: args.id
                    }
                })
            }
        })
        t.nonNull.field('AcceptNegociateSpot', {
            type: 'NegociateSpot',
            args: {
                id: nonNull(intArg()),
                type: arg({ type: "Type" })
            },
            resolve: async (_, args, context) => {
                const transaction = await context.prisma.negociateSpot.update({
                    data: {
                        transaction: {
                            update: {
                                type: args.type
                            }
                        },
                        finished: true
                    },
                    include: {
                        transaction: true
                    },
                    where: {
                        id: args.id
                    }
                })
                context.pubsub.publish('allNegociate', {
                    value: transaction,
                    type: 2
                })
                const blotter = await context.prisma.fxBlotterDirectSpot.findUnique({
                    where: {
                        id: transaction.transaction.id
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
                        if (data.action) {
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
                        if (data.action) {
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
                        }
                    }
                })
                context.pubsub.publish("updateblotter", blotter)
                return transaction
            }
        })
    }
})









const Query = extendType({
    type: "Query",
    definition(t) {
        t.nonNull.list.nonNull.field('AllNegociate', {
            type: 'NegociateSpot',
            resolve: async (_, args, context) => {
                const userId = getUserId(context)
                const data = await context.prisma.negociateSpot.findMany({
                    where: {
                        OR: [
                            {
                                recipientId: userId,
                                transaction: {
                                    type: null
                                },
                                finished: false
                            },
                            {
                                senderId: userId,
                                sell: 0,
                                buy: 0,
                                finished: false
                            }
                        ]
                    },
                    orderBy: {
                        id: "desc"
                    }
                })
                return data
            }
        })
    }
})


module.exports = { Mutation, Query }