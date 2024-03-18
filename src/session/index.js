const { extendType, nonNull, intArg } = require('nexus')
const { getSession } = require('../utils')

const Query = extendType({
  type: 'Query',
  definition(t) {
    t.nonNull.list.nonNull.field('getTenors', {
      type: 'Tenor',
      resolve: (_, args, context) => {
        return context.prisma.tenor.findMany()
      },
    })
  },
})

const Mutation = extendType({
  type: 'Mutation',
  definition(t) {
    t.field('loadSessionById', {
      type: 'Session',
      resolve: async (_, args, context) => {
        const session = getSession(context)
        return context.prisma.session.findUnique({
          where: {
            id: session.id,
          },
        })
      },
    })

    t.nonNull.field('isClosedSession', {
      type: 'SessionConfig',
      args: {
        id: nonNull(intArg()),
      },
      resolve: (_, args, context) => {
        return context.prisma.sessionConfig
          .findUnique({
            where: {
              sessionId: args.id,
            },
          })
          .sessionConfig()
      },
    })
  },
})

module.exports = {
  Query,
  Mutation,
}
