const Spot = require('./spot')
const Forward = require('./forward')
const Hedged = require('./hedge')
const Swap = require('./swap')
const Mmk = require('./mmk')
const { extendType, objectType, intArg, unionType, nonNull } = require('nexus')


const Query = extendType({
    type: 'Query',
    definition(t) {
        t.nonNull.list.nonNull.field('getMarket', {
            type: 'Market',
            resolve: (_, args, context) => {
                return context.prisma.market.findMany()
            },
        }),
            t.nonNull.list.nonNull.field('getTenors', {
                type: 'Tenor',
                resolve: (_, args, context) => {
                    return context.prisma.tenor.findMany()
                },
            }),
            t.nonNull.list.nonNull.field('rateBySession', {
                type: 'MarketRateType',
                args: {
                    id: intArg(),
                    marketId: intArg(),
                    tenorId: intArg(),
                    currencyId: intArg()
                },
                resolve: async (_, args, context) => {
                    switch (args.marketId) {
                        case 1: {
                            const value = await context.prisma.spotMarketRate.findMany({
                                where: {
                                    sessionId: args.id,
                                    currencyId: args.currencyId,
                                },
                                orderBy: {
                                    id: 'desc',
                                },
                            })
                            return value.map((v) => ({
                                ...v,
                                market: 1
                            }))
                        }
                        case 2: {
                            const value = await context.prisma.fwdMarketRate.findMany({
                                where: {
                                    sessionId: args.id,
                                    currencyId: args.currencyId,
                                    tenorId: args.tenorId
                                },
                                orderBy: {
                                    id: 'desc',
                                },
                            })
                            return value.map((v) => ({
                                ...v,
                                market: 2
                            }))
                        }
                    }
                    const value = await context.prisma.mmkMarketRate.findMany({
                        where: {
                            sessionId: args.id,
                            currencyId: args.currencyId,
                            tenorId: args.tenorId
                        },
                        orderBy: {
                            id: 'desc',
                        },
                    })
                    return value.map((v) => ({
                        ...v,
                        market: 3
                    }))
                },
            }),
            t.nonNull.list.nonNull.field('bestmarketBySession', {
                type: 'BestMarketType',
                args: {
                    id: intArg(),
                    tenorId: intArg(),
                    marketId: intArg(),
                },
                resolve: async (_, args, context) => {
                    switch (args.marketId) {
                        case 1: {
                            const value = await context.prisma.spotBestMarketRate.findMany({
                                where: {
                                    sessionId: args.id,
                                },
                                orderBy: {
                                    id: 'desc',
                                },
                            })
                            return value.map((v) => ({
                                ...v,
                                market: 1
                            }))
                        }
                        case 2: {
                            const value = await context.prisma.fwdbestMarketRate.findMany({
                                where: {
                                    sessionId: args.id,
                                    tenorId: args.tenorId
                                },
                                orderBy: {
                                    id: 'desc',
                                },
                            })
                            return value.map((v) => ({
                                ...v,
                                market: 2
                            }))
                        }
                    }
                    const value = await context.prisma.mmkBestMarketRate.findMany({
                        where: {
                            sessionId: args.id,
                            tenorId: args.tenorId
                        },
                        orderBy: {
                            id: 'desc',
                        },
                    })
                    return value.map((v) => ({
                        ...v,
                        market: 3
                    }))
                },
            }),
            t.nonNull.list.nonNull.field('allCalls', {
                type: 'BlotterType',
                args: {
                    id: nonNull(intArg()),
                    marketId: nonNull(intArg())
                },
                resolve: async (_, args, context) => {
                    switch (args.marketId) {
                        case 1: {
                            const value = await context.prisma.spotBlotter.findMany({
                                where: {
                                    market: "CORPORATE",
                                    sessionId: args.id,
                                },
                                orderBy: {
                                    id: 'desc',
                                },
                            })
                            return value.map((v) => ({
                                ...v,
                                marketType: 1
                            }))
                        }
                        case 2: {
                            const value = await context.prisma.fwdBlotter.findMany({
                                where: {
                                    market: "CORPORATE",
                                    sessionId: args.id,
                                },
                                orderBy: {
                                    id: 'desc',
                                },
                            })
                            return value.map((v) => ({
                                ...v,
                                marketType: 2
                            }))
                        }
                    }
                    const value = await context.prisma.mmkBlotter.findMany({
                        where: {
                            market: "CORPORATE",
                            sessionId: args.id,
                        },
                        orderBy: {
                            id: 'desc',
                        },
                    })
                    return value.map((v) => ({
                        ...v,
                        marketType: 3
                    }))
                }
            })
        t.nonNull.list.nonNull.field('allTransactions', {
            type: 'BlotterType',
            args: {
                id: nonNull(intArg()),
                marketId: nonNull(intArg())
            },
            resolve: async (_, args, context) => {
                switch (args.marketId) {
                    case 1: {
                        const value = await context.prisma.spotBlotter.findMany({
                            where: {
                                sessionId: args.id,
                            },
                            orderBy: {
                                id: 'desc',
                            },
                        })
                        return value.map((v) => ({
                            ...v,
                            marketType: 1
                        }))
                    }
                    case 2: {
                        const value = await context.prisma.fwdBlotter.findMany({
                            where: {
                                sessionId: args.id,
                            },
                            orderBy: {
                                id: 'desc',
                            },
                        })
                        return value.map((v) => ({
                            ...v,
                            marketType: 2
                        }))
                    }
                }
                const value = await context.prisma.mmkBlotter.findMany({
                    where: {
                        sessionId: args.id,
                    },
                    orderBy: {
                        id: 'desc',
                    },
                })
                return value.map((v) => ({
                    ...v,
                    marketType: 3
                }))
            }
        })

        t.nonNull.list.nonNull.field('allTraders', {
            type: 'TraderType',
            args: {
                id: nonNull(intArg()),
                marketId: nonNull(intArg())
            },
            resolve: async (_, args, context) => {
                console.log(args)
                switch (args.marketId) {
                    case 1: {
                        const value = await context.prisma.userSession.findMany({
                            where: {
                                sessionId: args.id,
                            },
                            orderBy: {
                                id: 'desc',
                            },
                        })
                        return value.map((v) => ({
                            ...v,
                            type: 1
                        }))
                    }
                    case 2: {
                        const value = await context.prisma.userSession.findMany({
                            where: {
                                sessionId: args.id,
                            },
                            orderBy: {
                                id: 'desc',
                            },
                        })
                        return value.map((v) => ({
                            ...v,
                            type: 2
                        }))
                    }
                }
                const value = await context.prisma.userSession.findMany({
                    where: {
                        sessionId: args.id,
                    },
                    orderBy: {
                        id: 'desc',
                    },
                })
                return value.map((v) => ({
                    ...v,
                    type: 3
                }))
            }
        })
    },
})


const Market = objectType({
    name: 'Market',
    definition(t) {
        t.nonNull.int('id')
        t.string('name')
        t.string('link')
    },
})

const SessionMarket = objectType({
    name: 'SessionMarket',
    definition(t) {
        t.nonNull.int('id')
        t.int('marketId')
        t.field('market', {
            type: "Market", resolve: async (parent, _, context) => {
                const value = await context.prisma.market.findUnique({
                    where: { id: parent.marketId || undefined },
                })
                return value
            }
        })
    },
})


const BestMarketType = unionType({
    name: 'BestMarketType',
    definition(t) {
        t.members("SpotBestMarketRate", 'FwdBestMarketRate', 'MmkBestMarketRate')
    },
    resolveType: (v) => {
        switch (v.market) {
            case 1: return "SpotBestMarketRate";
            case 2: return "FwdBestMarketRate";
        }
        return "MmkBestMarketRate";
    },
})

const MarketRateType = unionType({
    name: 'MarketRateType',
    definition(t) {
        t.members("SpotMarketRate", 'FwdMarketRate', 'MmkMarketRate')
    },
    resolveType: (v) => {
        switch (v.market) {
            case 1: return "SpotMarketRate";
            case 2: return "FwdMarketRate";
        }
        return "MmkMarketRate";
    },
})

const BlotterType = unionType({
    name: 'BlotterType',
    definition(t) {
        t.members("SpotBlotter", 'FwdBlotter', 'MmkBlotter')
    },
    resolveType: (v) => {
        switch (v.marketType) {
            case 1: return "SpotBlotter";
            case 2: return "FwdBlotter";
        }
        return "MmkBlotter";
    },
})

const TraderType = unionType({
    name: 'TraderType',
    definition(t) {
        t.members("SpotTrader", 'MmkTrader', 'FwdTrader')
    },
    resolveType: (v) => {
        switch (v.type) {
            case 1: return "SpotTrader";
            case 2: return "FwdTrader";
        }
        return "MmkTrader";
    },
})


const SpotBestMarketRate = extendType({
    type: 'SpotBestMarketRate',
    definition(t) {
        t.int("market", { resolve: () => 1 })
    }
})
const FwdBestMarketRate = extendType({
    type: 'SpotBestMarketRate',
    definition(t) {
        t.int("market", { resolve: () => 2 })
    }
})

const MmkBestMarketRate = extendType({
    type: 'MmkBestMarketRate',
    definition(t) {
        t.int("market", { resolve: () => 3 })
    }
})

const SpotMarketRate = extendType({
    type: 'SpotMarketRate',
    definition(t) {
        t.int("market", { resolve: () => 1 })
    }
})
const FwdMarketRate = extendType({
    type: 'SpotMarketRate',
    definition(t) {
        t.int("market", { resolve: () => 2 })
    }
})

const MmkMarketRate = extendType({
    type: 'MmkMarketRate',
    definition(t) {
        t.int("market", { resolve: () => 3 })
    }
})
const SpotBlotter = extendType({
    type: 'SpotBlotter',
    definition(t) {
        t.int("marketType", { resolve: () => 1 })
    }
})
const FwdBlotter = extendType({
    type: 'FwdBlotter',
    definition(t) {
        t.int("marketType", { resolve: () => 2 })
    }
})

const MmkBlotter = extendType({
    type: 'MmkBlotter',
    definition(t) {
        t.int("marketType", { resolve: () => 3 })
    }
})
// const SpotCorporate = extendType({
//     type: 'SpotCorporate',
//     definition(t) {
//         t.int("market", { resolve: () => 1 })
//     }
// })
// const ForwardCorporate = extendType({
//     type: 'ForwardCorporate',
//     definition(t) {
//         t.int("market", { resolve: () => 2 })
//     }
// })

// const MmkCorporate = extendType({
//     type: 'MmkCorporate',
//     definition(t) {
//         t.int("market", { resolve: () => 3 })
//     }
// })

module.exports = {
    SessionMarket,
    Spot,
    Forward,
    BlotterType,
    // SpotCorporate,
    // ForwardCorporate,
    // MmkCorporate,
    SpotMarketRate,
    FwdMarketRate,
    MmkMarketRate,
    SpotBestMarketRate,
    FwdBestMarketRate,
    MmkBestMarketRate,
    // Hedged,
    MmkBlotter,
    FwdBlotter,
    SpotBlotter,
    // Swap,
    MarketRateType,
    TraderType,
    Mmk,
    Query,
    Market, BestMarketType
}
