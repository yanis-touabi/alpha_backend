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

// ****************************** GRAPH INPUT OBJECTS ******************************

const GraphCreateInput = inputObjectType({
  name: 'GraphCreateInput',
  definition(t) {
    t.int('sessionId')
    t.string('title')
    t.field('url', { type: 'Upload' })
    t.boolean('generate', { default: false })
  },
})

// ****************************** END GRAPH  ***************************************

module.exports = {
  AdminCreateInput,
  AdminModifyInput,
  UserAdminWithType,
  GraphCreateInput,
}
