const { inputObjectType } = require('nexus')

/**
 * Input type for creating a User.
 *
 * @typedef {Object} UserCreateInput
 * @property {string} fullname - The full name of the User.
 * @property {string} email - The email address of the User.
 * @property {string} pass - The password of the User.
 * @property {int} phone - The phone number of the User.
 */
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
