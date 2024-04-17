const { objectType, nonNull, intArg, arg, list } = require('nexus')
const { DateTime } = require('../../utils/types')
const { getUserType, getUserId } = require('../../auth/jwt')
const { GraphQLError } = require('graphql')

const Query = objectType({
  name: 'Query',
  definition(t) {
    t.nonNull.list.nonNull.field('loadSessions', {
      type: 'Session',
      resolve: async (_, args, context) => {
        const userType = getUserType(context)
        const adminId = getUserId(context)
        if (userType == 2) {
          return context.prisma.session.findMany({
            include: {
              news: true,
              spread: true,
              graph: true,
              users: true,
            },
            orderBy: {
              id: 'desc',
            },
          })
        }
        const values = await context.prisma.adminSession.findMany({
          where: {
            adminId: adminId,
          },
          orderBy: {
            session: {
              id: 'desc',
            },
          },
          include: {
            session: {
              include: {
                news: true,
                spread: true,
                graph: true,
                users: true,
              },
            },
          },
        })
        const sessions = []
        values.map((v, i) => {
          sessions.push(v.session)
        })
        return sessions
      },
    })
  },
})

const Mutation = objectType({
  name: 'Mutation',
  definition(t) {
    t.nonNull.field('editDirectAmount', {
      type: 'Session',
      args: {
        sessionId: nonNull(intArg()),
        directAmount: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        console.log('rani hna')
        const session = await context.prisma.session.update({
          where: {
            id: args.sessionId,
          },
          data: {
            direct: args.directAmount,
          },
        })
        if (!session)
          return new GraphQLError(`Could not find session with id: ${args.sid}`)

        return session
      },
    })
  },
})

module.exports = {
  Query,
  Mutation,
}
