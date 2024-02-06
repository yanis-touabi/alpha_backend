const { makeSchema } = require('nexus')
const { applyMiddleware } = require('graphql-middleware')

const Types = require('./utils/types')
const Graph = require('./graph')
const Currency = require('./currency')
const News = require('./news')
const Session = require('./session')
const Spread = require('./spread')
const User = require('./user')
const Admin = require('./admin')
const Object = require('./objects')
const UserSession = require('./usersession')
const Rate = require('./rate')
const Transaction = require('./transactions')
const Market = require('./market')
const Subscription = require('./subscription')
const { permissions } = require('./auth')
const Chat = require('./chat')

const schemaWithoutPermissions = makeSchema({
  types: [
    Types.DateTime,
    Types.Upload,
    Admin,
    Object,
    Graph,
    Currency,
    News,
    Session,
    Spread,
    User,
    UserSession,
    Rate,
    Transaction,
    Market,
    // Subscription,
    Chat,
  ],
  outputs: {
    schema: process.cwd() + '/../schema.graphql',
    typegen: process.cwd() + '/generated/nexus.ts',
  },
  sourceTypes: {
    modules: [
      {
        module: '@prisma/client',
        alias: 'prisma',
      },
    ],
  },
})
// const schema = applyMiddleware(schemaWithoutPermissions, permissions)
module.exports = {
  schema: schemaWithoutPermissions,
}
