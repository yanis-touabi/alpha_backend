const { inputObjectType, objectType } = require('nexus')

//****************************** ADMIN INPUT OBJECTS *******************************/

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
