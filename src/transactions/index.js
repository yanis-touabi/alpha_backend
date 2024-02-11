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

                return value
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

                return value
            }
        })
    }
})




module.exports = { Query }