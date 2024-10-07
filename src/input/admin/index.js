const { inputObjectType, objectType } = require('nexus')

//****************************** ADMIN INPUT OBJECTS *******************************/

/**
 * The input type for creating a new admin user.
 *
 * @typedef {Object} AdminCreateInput
 * @property {string} fullname - The full name of the admin user.
 * @property {string} email - The email address of the admin user.
 * @property {string} pass - The password of the admin user.
 * @property {int} phone - The phone int of the admin user.
 * @property {int} permissionLevel - The permission level of the admin user.
 * @property {int[]} sessions - The sessions associated with the admin user.
 * @property {int} maxSessions - The maximum int of sessions allowed for the admin user.
 * @property {Date} created - The creation timestamp of the admin user.
 * @property {Date} lastLogin - The last login timestamp of the admin user.
 */
const AdminCreateInput = inputObjectType({
  name: 'AdminCreateInput',
  definition(t) {
    t.string('fullname')
    t.string('email')
    t.string('pass')
    t.int('phone')
    t.int('permissionLevel')
    t.list.int('sessions')
    t.int('maxSessions')
    t.field('created', { type: 'DateTime' })
    t.field('lastLogin', { type: 'DateTime' })
  },
})

/**
 * The input type for modifying an existing admin user.
 *
 * @typedef {Object} AdminModifyInput
 * @property {string} [fullname] - The full name of the admin user.
 * @property {string} [email] - The email address of the admin user.
 * @property {string} [pass] - The password of the admin user.
 * @property {int} [phone] - The phone int of the admin user.
 * @property {int} [permissionLevel] - The permission level of the admin user.
 */
const AdminModifyInput = inputObjectType({
  name: 'AdminModifyInput',
  definition(t) {
    t.string('fullname')
    t.string('email')
    t.string('pass')
    t.int('phone')
    t.int('permissionLevel')
  },
})

/**
 * Represents a user admin with type in GraphQL.
 *
 * @typedef {Object} UserAdminWithType
 * @property {UserAdmin} value - The user admin.
 * @property {int} type - The type of the user admin.
 */
const UserAdminWithType = objectType({
  name: 'UserAdminWithType',
  definition(t) {
    t.field('value', { type: 'UserAdmin' })
    t.int('type')
  },
})

// ****************************** END ADMIN  ***************************************

// ****************************** BEGIN ADMIN AUTH INPUT *********************************

// const AdminCreateInput = inputObjectType({
//   name: 'AdminCreateInput',
//   definition(t) {
//     t.string('fullname')
//     t.string('email')
//     t.string('pass')
//     t.int('phone')
//     t.int('permissionLevel')
//     t.field('created', { type: 'DateTime' })
//     t.field('lastLogin', { type: 'DateTime' })
//   },
// })

// const AdminModifyInput = inputObjectType({
//   name: 'AdminModifyInput',
//   definition(t) {
//     t.string('fullname')
//     t.string('email')
//     t.string('pass')
//     t.int('phone')
//     t.int('permissionLevel')
//   },
// })

// const UserAdminWithType = objectType({
//   name: 'UserAdminWithType',
//   definition(t) {
//     t.field('value', { type: 'UserAdmin' })
//     t.int('type')
//   },
// })

// ****************************** END ADMIN AUTH INPUT *********************************

module.exports = {
  AdminCreateInput,
  AdminModifyInput,
  UserAdminWithType,
}
