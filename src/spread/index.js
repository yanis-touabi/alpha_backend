const { extendType, nonNull, intArg, floatArg } = require('nexus')

/**
 * @namespace SpreadMutation
 */

const Mutation = extendType({
  type: 'Mutation',
  definition(t) {
    /**
     * Update the spread value for a session.
     *
     * @param {int} sid - The ID of the session.
     * @param {int} value - The new spread value.
     * @returns {Spread} - The updated spread object.
     * @memberOf SpreadMutation
     * @name updateSpread
     * @function
     */
    t.nonNull.field('updateSpread', {
      type: 'Spread',
      args: {
        sid: nonNull(intArg()),
        value: nonNull(floatArg()),
      },
      resolve: async (_, args, context) => {
        const value = await context.prisma.spread.create({
          data: {
            sessionId: args.sid,
            value: args.value,
          },
        })
        context.pubsub.publish('EDIT_SPREAD', {
          data: value,
        })
        return value
      },
    })
  },
})

module.exports = { Mutation }
