const { inputObjectType, extendType, intArg, nonNull, stringArg } = require('nexus')
const { getUserId } = require('../auth/jwt')




const Mutation = extendType({
    type: 'Mutation',
    definition(t) {
        t.nonNull.field('createNews', {
            type: 'News',
            args: {
                name: nonNull(stringArg()),
                sid: nonNull(intArg())
            },
            resolve: async (_, args, context) => {
                const value = await context.prisma.news.create({
                    data: {
                        detail: args.name,
                        sessionId: args.sid
                    }
                })
                console.log("work")
                context.pubsub.publish('ADD_NEWS_SESSION', value)
                return value
            }
        })
    }
})



const Query = extendType({
    type: 'Query',
    definition(t) {
        t.nonNull.list.nonNull.field('allSessionNews', {
            type: 'News',
            resolve: async (_, args, context) => {
                const userId = getUserId(context)
                const session = await context.prisma.userSession.findFirst({
                    where: {
                        id: userId
                    }
                })
                return context.prisma.news.findMany({
                    where: {
                        sessionId: session.sessionId
                    },
                    orderBy: {
                        id: "desc"
                    }
                })
            }
        })
    }
})



const NewsCreateInput = inputObjectType({
    name: 'NewsCreateInput',
    definition(t) {
        t.string('detail')
        t.field('date', { type: "DateTime" })
    },
})

module.exports = { NewsCreateInput, Mutation, Query }
