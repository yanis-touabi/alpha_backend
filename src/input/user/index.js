const { inputObjectType } = require('nexus')

const UserCreateInput = inputObjectType({
  name: 'UserCreateInput',
  definition(t) {
    t.string('fullname')
    t.string('email')
    t.string('pass')
    t.int('phone')
  },
})

module.exports = {
  UserCreateInput,
}
