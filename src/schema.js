const { makeSchema } = require('nexus')
const { applyMiddleware } = require('graphql-middleware')
const adminAuth = require('./admin/auth')
const adminSession = require('./admin/session')
const userAuth1 = require('./user/auth1')
const userAuth2 = require('./user/auth2')
const userSession = require('./user/session')
const Session = require('./session')
const input = require('./input')
const Types = require('./utils/types')
const Graph = require('./graph')
const Currency = require('./currency')
const News = require('./news')
const Spread = require('./spread')
const Object = require('./objects')
const Rate = require('./rate')
const Transaction = require('./transactions')
const Market = require('./market')
const Subscription = require('./subscription')
const { permissions } = require('./auth/index')
const Chat = require('./chat')
const Team = require('./team')
const timingMiddleware = require('./timingMiddelware/timer') // Import middleware

const schemaWithoutPermissions = makeSchema({
  types: [
    Types.DateTime,
    Types.Upload,
    adminAuth,
    adminSession,
    userAuth1,
    userAuth2,
    Session,
    userSession,
    Object,
    input,
    Graph,
    Currency,
    News,
    Spread,
    Rate,
    Transaction,
    Market,
    Subscription,
    Chat,
    Team,
  ],
  outputs: {
    schema: process.cwd() + '/schema.graphql',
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
// const schema = applyMiddleware(schemaWithoutPermissions, timingMiddleware)
const schema = applyMiddleware(schemaWithoutPermissions)
module.exports = {
  // schema: schemaWithoutPermissions,
  schema: schema,
}
