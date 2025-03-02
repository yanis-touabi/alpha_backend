const { inputObjectType, list } = require('nexus')

//****************************** TEAM INPUT OBJECTS *******************************/

/**
 * @typedef {Object} UserPrivilegesInput
 * @property {int} marketId - The ID of the market.
 * @property {boolean} canDirectAndNegotiate - Can the user do Direct and Negotiate transactions.
 * @property {boolean} canCorporate - Can the user do Corporate transactions.
 */
const UserPrivilegesInput = inputObjectType({
  name: 'UserPrivilegesInput',
  definition(t) {
    t.nonNull.int('marketId')
    t.boolean('isPlayer')
    t.boolean('canDirect')
    t.boolean('canNegotiate')
    t.boolean('canCorporate')
  },
})

/**
 * @typedef {Object} UserTeamInput
 * @property {UserPrivilegesInput[]} data - The list of User Privileges.
 * @property {int} userId - The ID of the user.
 */
const UserTeamInput = inputObjectType({
  name: 'UserTeamInput',
  definition(t) {
    t.nonNull.field('data', { type: list('UserPrivilegesInput') })
    t.nonNull.int('userId')
  },
})

const SessionTeamInput = inputObjectType({
  name: 'SessionTeamInput',
  definition(t) {
    t.nonNull.string('action')
    t.nonNull.boolean('privilege')
  },
})

module.exports = {
  UserPrivilegesInput,
  UserTeamInput,
  SessionTeamInput,
}
