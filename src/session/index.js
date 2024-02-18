const { inputObjectType, objectType, nonNull, intArg, arg, list } = require('nexus')
const { DateTime, generateGraph, loadGraphData } = require('../utils/types')
const fs = require("fs");
const path = require('path');
const { fileRenamer } = require('../utils/types');
const { utils, read } = require('xlsx');
const { getUserType, getUserId } = require('../auth/jwt');
const { GraphQLError } = require('graphql');
const { getSession } = require('../utils');


const Query = objectType({
    name: "Query",
    definition(t) {
        // t.nonNull.list.nonNull.field('AllSessions', {
        //     type: 'Session',
        //     resolve: (_, args, context) => {
        //         return context.prisma.session.findMany({
        //             include: {
        //                 news: true,
        //                 sessionCurrency: true,
        //                 spread: true,
        //                 graph: true,
        //                 users: true,
        //             },
        //         })
        //     }
        // })
        t.nonNull.list.nonNull.field('loadSessions', {
            type: 'Session',
            resolve: async (_, args, context) => {
                const userType = getUserType(context)
                const adminId = getUserId(context)
                if (userType == 2) {
                    return context.prisma.session.findMany({
                        include: {
                            news: true,
                            sessionCurrency: true,
                            spread: true,
                            graph: true,
                            users: true,
                        },
                        orderBy: {
                            id: "desc"
                        }
                    })
                }
                const values = await context.prisma.adminSession.findMany({
                    where: {
                        adminId: adminId
                    },
                    orderBy: {
                        session: {
                            id: "desc"
                        }
                    },
                    include: {
                        session: {
                            include: {
                                news: true,
                                sessionCurrency: true,
                                spread: true,
                                graph: true,
                                users: true,
                            }
                        }
                    }
                })
                const sessions = []
                values.map((v, i) => {
                    sessions.push(v.session)
                })
                return sessions
            }
        })

        t.nonNull.list.nonNull.field('getTenors', {
            type: 'Tenor',
            resolve: (_, args, context) => {
                return context.prisma.tenor.findMany()
            }
        })
        t.field('loadSession', {
            type: 'Session',
            args: {
                id: intArg(),
            },
            resolve: async (_, args, context) => {
                const value = await context.prisma.session.findFirst({
                    where: {
                        id: args.id
                    }
                })
                return value
            }
        })
    }
})



const Mutation = objectType({
    name: "Mutation",
    definition(t) {
        t.field('addSession', {
            type: 'Session',
            args: {
                data: nonNull(
                    arg({
                        type: 'SessionCreateInput',
                    }),
                ),
            },
            resolve: async (_, args, context) => {
                try {
                    return await context.prisma.session.create({
                        data: args.data
                    })
                }
                catch (e) {
                    return new GraphQLError(e)
                }
                return new GraphQLError(
                    "Please Use different Name"
                )
                const { maxSession } = await context.prisma.superUser.findFirst()
                const { _count } = await context.prisma.session.aggregate({
                    _count: {
                        _all: true,
                    },
                })
                // 
                if (_count._all < maxSession) {
                    try {
                        //console.log(args.data.sessionRate)
                        let urlForArray = fileRenamer("alfa_");
                        const tenors = await context.prisma.tenor.findMany();
                        const sessionMmkRate = []
                        args.data.sessionCurrency.map((v) => tenors.map((val) => {
                            sessionMmkRate.push({
                                rate: 1,
                                tenorId: val.id,
                                currencyId: v.currencyId
                            })
                        }))
                        tenors.map((val) => {
                            sessionMmkRate.push({
                                rate: 1,
                                tenorId: val.id,
                                currencyId: args.data.defaultCurrencyId
                            })
                        })
                        const session = await context.prisma.session.create({
                            data: {
                                name: args.data.name,
                                code: args.data.code,
                                numComp: args.data.numComp,
                                startedPos: args.data.startedPos,
                                limit: args.data.limit,
                                sessionLimit: args.data.sessionLimit,
                                direct: args.data.direct,
                                starting: args.data.starting,
                                interval: args.data.interval,
                                defaultCurrencyId: args.data.defaultCurrencyId,
                                config: {
                                    create: {}
                                },
                                spread: {
                                    create: args.data.spread
                                },
                                sessionCurrency: {
                                    create: args.data.sessionCurrency,
                                },
                                sessionRate: {
                                    create: args.data.sessionRate,
                                },
                                sessionMmkRate: {
                                    create: sessionMmkRate,
                                },
                                graph: {
                                    create: {
                                        graphsId: args.data.graph,
                                    }
                                }
                            },
                            include: {
                                spread: true,
                                config: true,
                                sessionCurrency: true,
                                graph: true
                            },
                        })
                        return session
                    }
                    catch (e) {
                        //console.log(e)
                        new GraphQLError(
                            "Please Use different Name"
                        )
                    }
                } else {

                    return Promise.reject(
                        new GraphQLError(
                            "Not allowed u Reached Max Sessions"
                        )
                    )
                }
            }
        })
        t.field('loadSession', {
            type: 'Session',
            resolve: async (_, args, context) => {
                const session = getSession(context)
                return context.prisma.session.findUnique({
                    where: {
                        id: session.id
                    }
                })
            }
        })
        t.nonNull.field('pauseSession', {
            type: 'SessionConfig',
            args: {
                id: nonNull(intArg())
            },
            resolve: async (_, args, context) => {
                const config = await context.prisma.sessionConfig.findFirst({
                    where: {
                        sessionId: args.id
                    }
                })
                const value = await context.prisma.sessionConfig.update({
                    data: {
                        pause: !config.pause
                    },
                    where: {
                        sessionId: args.id
                    }
                })
                context.pubsub.publish('loadConfig', {
                    value: value,
                    type: 0
                })
                return value
            }
        })

        t.nonNull.field('closeSession', {
            type: 'SessionConfig',
            args: {
                data: list(arg({ type: "SessionItems" })),
                id: nonNull(intArg())
            },
            resolve: async (_, args, context) => {
                let data = []
                try {
                    const config = await context.prisma.sessionConfig.findFirst({
                        where: {
                            sessionId: args.id
                        }
                    })
                    args.data.map((v, i) => {
                        data.push({
                            currencyId: v.id,
                            sessionId: args.id,
                            rate: v.value,
                            state: config.closed ? 1 : 2
                        })
                    })
                    const [_v, value] = await context.prisma.$transaction([
                        context.prisma.sessionRate.createMany({
                            data: data
                        }),
                        context.prisma.sessionConfig.update({
                            data: {
                                closed: !config.closed
                            },
                            where: {
                                sessionId: args.id
                            }
                        })
                    ])
                    context.pubsub.publish('loadConfig', {
                        value: value,
                        data: data,
                        type: 0
                    })
                    return value;
                }
                catch (e) {
                    return new GraphQLError("something Wrong please try again")
                }
            }
        })

        t.nonNull.field('isClosedSession', {
            type: 'SessionConfig',
            args: {
                id: nonNull(intArg())
            },
            resolve: (_, args, context) => {
                return context.prisma.sessionConfig.findUnique({
                    where: {
                        sessionId: args.id
                    }
                }).sessionConfig()
            }
        })

    }
})


const SessionCreateInput = inputObjectType({
    name: 'SessionCreateInput',
    definition(t) {
        t.string('name')
        t.string('code')
        t.int('numComp')
        t.float('startedPos')
        t.float('limit')
        t.float('direct')
        t.field('starting', { type: "DateTime", default: DateTime.value })
        t.int('interval')
        t.int('defaultCurrencyId')
        t.field('config', {
            type: "ConfigCreateInput"
        })
        t.field('spread', {
            type: "SpreadCreateInput"
        })
        t.field("sessionRate", {
            type: "SessionRateCreateInput"
        })
        t.field("sessionMmkRate", {
            type: "SessionMmkRateCreateInput"
        })
        t.field("markets", {
            type: "MarketCreateInput"
        })
    },
})

const ConfigInput = inputObjectType({
    name: 'ConfigInput',
    definition(t) {
        t.boolean('pause')
        t.boolean('closed')
    },
})
const ConfigCreateInput = inputObjectType({
    name: 'ConfigCreateInput',
    definition(t) {
        t.field('create', { type: "ConfigInput" })
    },
})
const SpreadInput = inputObjectType({
    name: 'SpreadInput',
    definition(t) {
        t.int('value')
    },
})

const SpreadCreateInput = inputObjectType({
    name: 'SpreadCreateInput',
    definition(t) {
        t.field('create', { type: "SpreadInput" })
    },
})


const SessionRateInput = inputObjectType({
    name: 'SessionRateInput',
    definition(t) {
        t.int('currencyId')
        t.float('rate')
    },
})

const SessionRateCreateInput = inputObjectType({
    name: 'SessionRateCreateInput',
    definition(t) {
        t.list.field('create', { type: "SessionRateInput" })
    },
})


const SessionCurrencyInput = inputObjectType({
    name: 'SessionCurrencyInput',
    definition(t) {
        t.int('currencyId')
    },
})
const SessionCurrencyCreateInput = inputObjectType({
    name: 'SessionCurrencyCreateInput',
    definition(t) {
        t.list.field('create', { type: "SessionCurrencyInput" })
    },
})

const SessionMmkRateInput = inputObjectType({
    name: 'SessionMmkRateInput',
    definition(t) {
        t.int('tenorId')
        t.int('currencyId')
        t.float('rate')
    },
})

const SessionMmkRateCreateInput = inputObjectType({
    name: 'SessionMmkRateCreateInput',
    definition(t) {
        t.list.field('create', { type: "SessionMmkRateInput" })
    },
})

const MarketInput = inputObjectType({
    name: 'MarketInput',
    definition(t) {
        t.int('marketId')
    },
})

const MarketCreateInput = inputObjectType({
    name: 'MarketCreateInput',
    definition(t) {
        t.list.field('create', { type: "MarketInput" })
    },
})
// const SessionCurrencyInput = inputObjectType({
//     name: 'SessionCurrencyInput',
//     definition(t) {
//         t.int("currencyId")
//     },
// })


// const CurrencyInput = inputObjectType({
//     name: 'CurrencyInput',
//     definition(t) {
//         t.int("currencyId")
//     },
// })

// const Create = inputObjectType({
//     name: 'Create',
//     definition(t) {
//         t.field("create", { type: "SessionCurrencyRateInput" })
//     },
// })
// const sessionCurrenciesInput = inputObjectType({
//     name: 'sessionCurrenciesInput',
//     definition(t) {
//         t.int("currencyId")
//     },
// })

// const SessionCurrencyRateInput = inputObjectType({
//     name: 'SessionCurrencyRateInput',
//     definition(t) {
//         t.int("currencyId")
//         t.float("rate")
//     },
// })

// const SessionCreatConfigInput = inputObjectType({
//     name: 'SessionCreatConfigInput',
//     definition(t) {
//         t.boolean('pause')
//         t.boolean('closed')
//     },
// })
const SessionItems = inputObjectType({
    name: 'SessionItems',
    definition(t) {
        t.int('id')
        t.float('value')
    },
})

// const SpreadCreateInput = inputObjectType({
//     name: 'SpreadCreateInput',
//     definition(t) {
//         t.int('value')
//     },
// })

module.exports = {
    SessionCreateInput, SpreadCreateInput,
    SessionRateCreateInput, SessionCurrencyCreateInput,
    SessionMmkRateInput, SessionMmkRateCreateInput,
    ConfigInput, ConfigCreateInput,
    SpreadInput, SessionRateInput,
    MarketCreateInput,
    MarketInput,
    SessionCurrencyInput, Mutation, Query,
    SessionItems
}