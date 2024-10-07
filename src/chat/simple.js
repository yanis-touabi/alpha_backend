const { extendType, nonNull, intArg, stringArg } = require("nexus")
const { getUserId } = require("../auth/jwt")

const Query = extendType({
    type: "Query",
    definition(t) {
        t.nonNull.list.nonNull.field('loadAllChats', {
            type: 'Chat',
            args: {
                id: nonNull(intArg())
            },
            resolve: async (_, args, context) => {
                const userId = getUserId(context)
                const value = await context.prisma.chat.findMany({
                    where: {
                        OR: [
                            {
                                recipientId: userId,
                                senderId: args.id
                            },
                            {
                                senderId: userId,
                                recipientId: args.id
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


const Mutation = extendType({
    type: "Mutation",
    definition(t) {
        t.nonNull.field('createChat', {
            type: 'Chat',
            args: {
                recipientId: nonNull(intArg()),
                msg: stringArg()
            },
            resolve: async (_, args, context) => {
                const senderId = getUserId(context)
                const data = await context.prisma.chat.create({
                    data: {
                        senderId: senderId,
                        recipientId: args.recipientId,
                        chat: {
                            create: {
                                msg: args.msg
                            }
                        }
                    }
                })
                context.pubsub.publish("updateChat", data)
                return data
            }
        })
    }
})
module.exports = {
    Query, Mutation
}