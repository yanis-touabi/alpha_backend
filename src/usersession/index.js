const { intArg, nonNull, stringArg, extendType, arg } = require('nexus')
const { getUserId } = require('../auth/jwt')





const Mutation = extendType({
    type: "Mutation",
    definition(t) {
        t.nonNull.field('createUserSession', {
            type: 'UserSession',
            args: {
                id: nonNull(intArg()),
                session: nonNull(stringArg()),
                code: nonNull(stringArg()),
            },
            resolve: async (_, args, context) => {
                let a = await context.prisma.session.findFirst({
                    where: {
                        name: args.session,
                        code: args.code
                    }
                })
                let v = await context.prisma.userSession.create({
                    data: {
                        sessionId: a.id,
                        userId: args.id,
                    },
                    select: {
                        id
                    }
                })
                return context.prisma.userInfo.findUnique({
                    where: {
                        id: v.id
                    }
                })
            }
        })
    }
})




const Query = extendType({
    type: "Query",
    definition(t) {
        t.nonNull.list.nonNull.field('usersBySession', {
            type: 'UserSession',
            args: {
                id: intArg()
            },
            resolve: (_, args, context) => {
                return context.prisma.userSession.findMany({
                    where: {
                        sessionId: args.id
                    }
                })
            }
        })
        t.nonNull.field('sessionCurrencies', {
            type: 'UserSession',
            resolve: async (_, args, context) => {
                const user = getUserId(context)
                const value = await context.prisma.userSession.findUnique({
                    where: {
                        id: user
                    }
                })
                return value
            }
        })
    }
})


module.exports = { Mutation, Query }