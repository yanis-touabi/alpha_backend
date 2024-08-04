const { extendType, intArg, nonNull, stringArg } = require('nexus')
const { getUserId } = require('../auth/jwt')

/**
 * @namespace News
 */

const Mutation = extendType({
  type: 'Mutation',
  definition(t) {
    /**
     * Creates a new news item with the specified name and session ID.
     * @param {object} args - The input arguments for creating the news item.
     * @param {string} args.name - The name or details of the news item.
     * @param {int} args.sid - The session ID associated with the news item.
     * @returns {News} The newly created news item.
     * @memberOf News
     * @name createNews
     * @function
     */
    t.nonNull.field('createNews', {
      type: 'News',
      args: {
        name: nonNull(stringArg()),
        sid: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const value = await context.prisma.news.create({
          data: {
            detail: args.name,
            sessionId: args.sid,
          },
        })
        context.pubsub.publish('ADD_NEWS_SESSION', value)
        return value
      },
    })
  },
})

const Query = extendType({
  type: 'Query',
  definition(t) {
    /**
     * Retrieves a list of all news items associated with the current user's session.
     * @returns {News[]} List of news items for the current user's session.
     * @memberOf News
     * @name allSessionNews
     * @function
     */
    t.nonNull.list.nonNull.field('allSessionNews', {
      type: 'News',
      resolve: async (_, args, context) => {
        // const userId = getUserId(context)
        // const session = await context.prisma.userSession.findFirst({
        //   where: {
        //     id: userId,
        //   },
        // })
        // return context.prisma.news.findMany({
        //   where: {
        //     sessionId: session?.sessionId,
        //   },
        //   orderBy: {
        //     id: 'desc',
        //   },
        // })
        return 0
      },
    })
  },
})

module.exports = { Mutation, Query }
