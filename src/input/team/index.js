const { inputObjectType } = require('nexus')

//****************************** TEAM INPUT OBJECTS *******************************/

const UserPrivilegesInput = inputObjectType({
  name: 'UserPrivilegesInput',
  definition(t) {
    t.nonNull.int('marketId')
    t.boolean('isAll')
    t.boolean('canCorporate')
    t.boolean('canDirectAndNegotiate')
  },
})

const UserTeamInput = inputObjectType({
  name: 'UserTeamInput',
  definition(t) {
    t.nonNull.field('data', { type: 'UserPrivilegesInput' })
    t.nonNull.int('userId')
  },
})

module.exports = {
  UserPrivilegesInput,
  UserTeamInput,
}
