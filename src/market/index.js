const Spot = require('./spot')
const Forward = require('./forward')
const Hedged = require('./hedge')
const Swap = require('./swap')
const Mmk = require('./mmk')
const { extendType, objectType, intArg, unionType, nonNull } = require('nexus')


const Query = extendType({
    type: 'Query',
    definition(t) {
        t.nonNull.list.nonNull.field('GetMarket', {
            type: 'Market',
            resolve: (_, args, context) => {
                return context.prisma.market.findMany()
            },
        }),
            t.nonNull.list.nonNull.field('GetTenors', {
                type: 'Tenor',
                resolve: (_, args, context) => {
                    return context.prisma.tenor.findMany()
                },
            }),
            t.nonNull.list.nonNull.field('ratesBySession', {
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
                            const value = await context.prisma.marketRate.findMany({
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
            t.nonNull.list.nonNull.field('BestmarketBySession', {
                type: 'BestMarketType',
                args: {
                    id: intArg(),
                    tenorId: intArg(),
                    marketId: intArg(),
                },
                resolve: async (_, args, context) => {
                    switch (args.marketId) {
                        case 1: {
                            const value = await context.prisma.bestMarketRate.findMany({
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
            t.nonNull.list.nonNull.field('AllCalls', {
                type: 'FxBlotterDirectSpot',
                args: {
                    id: nonNull(intArg()),
                },
                resolve: (_, args, context) => {
                    return context.prisma.fxBlotterDirectSpot.findMany({
                        where: {
                            market: "CORPORATE",
                            sessionId: args.id || undefined
                        },
                        orderBy: {
                            id: "asc"
                        }
                    })
                },
            })
    },
})


const Market = objectType({
    name: 'Market',
    definition(t) {
        t.nonNull.int('id')
        t.string('name')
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
        t.members('BestMarketRate', 'FwdBestMarketRate', 'MmkBestMarketRate')
    },
    resolveType: (v) => {
        switch (v.market) {
            case 1: return "BestMarketRate";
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

module.exports = {
    SessionMarket,
    Spot,
    Forward,
    // Hedged,
    // Swap,
    MarketRateType,
    Mmk,
    Query,
    Market, BestMarketType
}
