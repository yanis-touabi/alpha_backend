const { intArg, nonNull, extendType } = require('nexus')
const { getUserId } = require('../auth/jwt')

const Query = extendType({
    type: "Query",
    definition(t) {
        // t.nonNull.list.nonNull.field('TransactionsBySession', {
        //     type: "SpotTransaction",
        //     args: {
        //         id: nonNull(intArg())
        //     },
        //     resolve: (_, args, context) => {
        //         return context.prisma.userSession.findMany({
        //             where: {
        //                 sessionId: args.id
        //             }
        //         })
        //     }
        // })
        t.nonNull.list.nonNull.field('TransactionsByUserSession', {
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
        t.nonNull.list.nonNull.field('TransactionsBySession', {
            type: 'SpotBlotter',
            args: {
                id: intArg()
            },
            resolve: (_, args, context) => {
                return context.prisma.spotBlotter.findMany({
                    where: {
                        sessionId: args.id || undefined
                    },
                    orderBy: {
                        id: "desc"
                    }
                })
            }
        })
    }
})




module.exports = { Query }