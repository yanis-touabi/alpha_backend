const { extendType, intArg, nonNull, stringArg, arg } = require('nexus')
const { getSession } = require('../utils/index.js')
const { GraphQLError } = require('graphql')

/**
 * @namespace News
 */

const Mutation = extendType({
  type: 'Mutation',
  definition(t) {
    /**
     * Creates a new news item with the specified name and session ID.
     * @param {string} name - The name or details of the news item.
     * @param {int} sid - The session ID associated with the news item.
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
    t.nonNull.field('createScheduledNews', {
      type: 'News',
      args: {
        name: nonNull(stringArg()),
        sid: nonNull(intArg()),
        date: nonNull(stringArg()),
      },
      resolve: async (_, { name, sid, date }, { prisma }) => {
        // Convert date string to JavaScript Date object
        const parsedDate = new Date(date)

        // Validate the parsed date
        if (isNaN(parsedDate.getTime())) {
          throw new GraphQLError(
            'Invalid date format. Please provide a valid ISO date string.',
          )
        }

        // Get the current date and time
        const currentDate = new Date()

        // Ensure the provided date is in the future
        if (new Date(date) <= currentDate) {
          return new GraphQLError('The scheduled date must be in the future.')
        }

        // Insert the scheduled news into the database
        return await prisma.news.create({
          data: {
            detail: name,
            sessionId: sid,
            is_publish: false,
            date: new Date(date),
          },
        })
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
        const session = getSession(context)
        return context.prisma.news.findMany({
          where: {
            sessionId: session?.id,
            is_publish: true,
          },
          orderBy: {
            id: 'desc',
          },
        })
      },
    })

    t.nonNull.list.nonNull.field('allScheduledSessionNews', {
      type: 'News',
      resolve: async (_, args, context) => {
        const session = getSession(context)
        return context.prisma.news.findMany({
          where: {
            sessionId: session?.id,
            is_publish: false,
          },
          orderBy: {
            id: 'desc',
          },
        })
      },
    })

    t.list.field('checkNews', {
      type: 'News',
      args: {
        sessionId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const date = new Date()
        console.log('date', date)

        // Step 1: Fetch news that will be updated
        const newsToUpdate = await context.prisma.news.findMany({
          where: {
            sessionId: args.sessionId,
            date: { lt: date },
            is_publish: false, // Only update unpublished news
          },
        })

        console.log('newsToUpdate', newsToUpdate)

        if (newsToUpdate.length === 0) {
          return [] // No news to update
        }

        // Step 2: Update the news
        await context.prisma.news.updateMany({
          where: {
            id: { in: newsToUpdate.map((news) => news.id) },
          },
          data: {
            is_publish: true,
          },
        })

        // Step 3: Fetch the updated news
        const updatedNews = await context.prisma.news.findMany({
          where: {
            id: { in: newsToUpdate.map((news) => news.id) },
          },
        })

        console.log('updatedNews', updatedNews)

        // Step 4: Publish the updated news
        for (news in updatedNews) {
          context.pubsub.publish('ADD_NEWS_SESSION', news)
        }

        return updatedNews
      },
    })

    t.list.field('deleteScheduledNews', {
      type: 'News',
      args: {
        id: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        return await context.prisma.news.delete({
          where: {
            id: id,
          },
        })
      },
    })
  },
})

module.exports = { Mutation, Query }
