const { intArg, nonNull, extendType } = require('nexus')
const { getUserId } = require('../auth/jwt')

const Query = extendType({
    type: "Query",
    definition(t) {
        // t.nonNull.list.nonNull.field('TransactionsBySession', {
        //     type: 'Transaction',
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
            type: 'FxBlotterDirectSpot',
            resolve: async (_, args, context) => {
                const user = getUserId(context)

                const value = await context.prisma.fxBlotterDirectSpot.findMany({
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
            type: 'FxBlotterDirectSpot',
            args: {
                id: intArg()
            },
            resolve: (_, args, context) => {
                return context.prisma.fxBlotterDirectSpot.findMany({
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