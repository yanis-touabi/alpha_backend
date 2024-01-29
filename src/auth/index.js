const { rule, shield, allow } = require('graphql-shield')
const { getUserId } = require('./jwt')

const rules = {
  isAuthenticatedUser: rule()(async (_parent, _args, context) => {
    const userId = getUserId(context)
    // 
    const userSession = await context.prisma.userSession.findUnique({
      where: {
        id: userId,
      },
    })
    return Boolean(userId)
  }),
  isAdmin: rule()(async (_parent, args, context) => {
    const userId = getUserId(context)
    const author = await context.prisma.user.findUnique({
      where: {
        id: userId,
      },
    })
    return author.role === false
  }),
}

const permissions = shield(
  {
    Query: {
      '*': rules.isAuthenticatedUser,
      meAdmin: allow,
      me: allow,
    },
    Mutation: {
      '*': rules.isAuthenticatedUser,
      refrech: allow,
      LoginAdmin: allow,
      loginCheck: allow,
      login: allow,
      signup: allow,
      refrechAdmin: allow,
    },
  },
  {
    allowExternalErrors: true,
  },
)

module.exports = {
  permissions: permissions,
}
