const { intArg, nonNull, extendType } = require('nexus')
const { getUserId } = require('../auth/jwt')

const Query = extendType({
    type: "Query",
    definition(t) {
        t.nonNull.list.nonNull.field('loadSpotBlotter', {
            type: 'SpotBlotter',
            resolve: async (_, args, context) => {
                const user = getUserId(context)
                const value = await context.prisma.spotBlotter.findMany({
                    where: {
                        OR: [
                            {
                                senderId: user
                            },
                            {
                                recipientId: user
                            }
                        ]
                    },
                    orderBy: {
                        id: "asc"
                    }
                })
                return value.map((v) => {
                    if (v.senderId == user) {
                        return {
                            ...v,
                            action: !v.action,
                            senderId: v.recipientId,
                            recipientId: v.senderId,
                            fullnameRecipient: v.fullnameSender,
                            fullnameSender: v.fullnameRecipient,
                            buy: v.sell,
                            sell: v.buy
                        }
                    }
                    return v
                })
            }
        })
        t.nonNull.list.nonNull.field('loadFwdBlotter', {
            type: 'FwdBlotter',
            resolve: async (_, args, context) => {
                const user = getUserId(context)
                const value = await context.prisma.fwdBlotter.findMany({
                    where: {
                        OR: [
                            {
                                senderId: user
                            },
                            {
                                recipientId: user
                            }
                        ]
                    },
                    orderBy: {
                        id: "asc"
                    }
                })

                return value
            }
        })
        t.nonNull.list.nonNull.field('loadMmkBlotter', {
            type: 'MmkBlotter',
            resolve: async (_, args, context) => {
                const user = getUserId(context)
                const value = await context.prisma.mmkBlotter.findMany({
                    where: {
                        OR: [
                            {
                                senderId: user
                            },
                            {
                                recipientId: user
                            }
                        ]
                    },
                    orderBy: {
                        id: "asc"
                    }
                })

                return value.map((v) => {
                    if (v.senderId == user) {
                        return {
                            ...v,
                            action: !v.action,
                            senderId: v.recipientId,
                            recipientId: v.senderId,
                            fullnameRecipient: v.fullnameSender,
                            fullnameSender: v.fullnameRecipient,
                            loan: v.deposit,
                            deposit: v.loan
                        }
                    }
                    return v
                })
            }
        })
    }
})




module.exports = { Query }