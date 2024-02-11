const { inputObjectType, extendType, nonNull, intArg } = require("nexus")


const Mutation = extendType({
    type: 'Mutation',
    definition(t) {
        t.nonNull.field('updateSpread', {
            type: 'Spread',
            args: {
                sid: nonNull(intArg()),
                value: nonNull(intArg()),
            },
            resolve: async (_, args, context) => {
                const value = await context.prisma.spread.create({
                    data: {
                        sessionId: args.sid,
                        value: args.value
                    }
                })
                context.pubsub.publish('loadConfig', {
                    value: value,
                    type: 1
                })
                return value
            }
        })

    }
})





module.exports = { Mutation }