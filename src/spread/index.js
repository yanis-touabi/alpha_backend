const { extendType, nonNull, intArg } = require('nexus')

/**
 * @namespace SpreadMutation
 */

const Mutation = extendType({
  type: 'Mutation',
  definition(t) {
    /**
     * Update the spread value for a session.
     *
     * @param {Object} args - Input arguments for updating the spread.
     * @param {number} args.sid - The ID of the session.
     * @param {number} args.value - The new spread value.
     * @returns {Spread} - The updated spread object.
     * @memberOf SpreadMutation
     * @name updateSpread
     * @function
     */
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
            value: args.value,
          },
        })
        console.log(value)
        context.pubsub.publish('EDIT_SPREAD', {
          data: value,
        })
        return value
      },
    })
  },
})

module.exports = { Mutation }
