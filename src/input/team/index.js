const { inputObjectType, list } = require('nexus')

//****************************** TEAM INPUT OBJECTS *******************************/

const UserPrivilegesInput = inputObjectType({
  name: 'UserPrivilegesInput',
  definition(t) {
    t.nonNull.int('marketId')
    t.boolean('canDirectAndNegotiate')
    t.boolean('canCorporate')
  },
})

const UserTeamInput = inputObjectType({
  name: 'UserTeamInput',
  definition(t) {
    t.nonNull.field('data', { type: list('UserPrivilegesInput') })
    t.nonNull.int('userId')
  },
})

module.exports = {
  UserPrivilegesInput,
  UserTeamInput,
}
