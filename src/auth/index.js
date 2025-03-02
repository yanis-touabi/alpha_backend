const { rule, shield, allow, and, or, deny, not } = require('graphql-shield')
const { getSession, getUserId } = require('../utils/index')
const { getUserIdAuth } = require('../auth/jwt')

// Begin change

// Rule to check if a user is logged in
const rules = {
  /**
   * Rule to check if a user is logged in
   * @param {Object} parent - The parent object
   * @param {Object} args - The arguments object
   * @param {Object} context - The GraphQL context object
   * @returns {boolean} - True if the user is logged in, false otherwise
   */
  isUser: rule({ cache: 'contextual' })(async (parent, args, context) => {
    const userId = getUserId(context)
    const user = await context.prisma.user.findUnique({
      where: {
        id: userId,
      },
    })
    return user ? true : false
  }),

  /**
   * Rule to check if a user is an admin
   * @param {Object} parent - The parent object
   * @param {Object} args - The arguments object
   * @param {Object} context - The GraphQL context object
   * @returns {boolean} - True if the user is an admin, false otherwise
   */
  isAdmin: rule({ cache: 'contextual' })(async (parent, args, context) => {
    const userId = getUserId(context)
    const isAdmin = await context.prisma.admin.findUnique({
      where: {
        userId: userId,
      },
    })
    return isAdmin ? true : false
  }),

  /**
   * Rule to check if a user is a super user
   * @param {Object} parent - The parent object
   * @param {Object} args - The arguments object
   * @param {Object} context - The GraphQL context object
   * @returns {boolean} - True if the user is a super user, false otherwise
   */
  isSuperUser: rule({ cache: 'contextual' })(async (parent, args, context) => {
    const userId = getUserId(context)
    const isAdmin = await context.prisma.admin.findUnique({
      where: {
        userId: userId,
      },
    })
    if (!isAdmin) {
      return false
    }
    isSuperUser = await context.prisma.superUser.findFirst({
      where: {
        adminId: isAdmin.id,
      },
    })
    return isSuperUser ? true : false
  }),

  /**
   * Rule to check if a admin is the owner of a session
   * @param {Object} parent - The parent object
   * @param {Object} args - The arguments object
   * @param {Object} context - The GraphQL context object
   * @returns {boolean} - True if the admin is the owner of the session, false otherwise
   */
  isSessionOwner: rule({ cache: 'contextual' })(
    async (parent, args, context) => {
      const userId = getUserId(context)
      const session = getSession(context)

      const isAdmin = await context.prisma.admin.findUnique({
        where: {
          userId: userId,
        },
      })

      if (!isAdmin) {
        return false
      }

      const isSessionOwner = await context.prisma.adminSession.findUnique({
        where: {
          id: isAdmin.id,
          sessionId: session.id,
        },
      })

      return isSessionOwner ? true : false
    },
  ),

  /**
   * Rule to check if a user is banned or not
   * @param {Object} parent - The parent object
   * @param {Object} args - The arguments object
   * @param {Object} context - The GraphQL context object
   * @returns {boolean} - True if the user is banned, false otherwise
   */
  isBanned: rule({ cache: 'contextual' })(async (parent, args, context) => {
    const userId = getUserId(context)
    const isBanned = await context.prisma.user.findUnique({
      where: {
        id: userId,
        baned: true,
      },
    })
    return isBanned ? true : false
  }),

  /**
   * Rule to check if a user is authenticated and active
   * @param {Object} parent - The parent object
   * @param {Object} args - The arguments object
   * @param {Object} context - The GraphQL context object
   * @returns {boolean} - True if the user is authenticated and active, false otherwise
   */
  isAuthenticatedUser: rule({ cache: 'contextual' })(
    async (_parent, _args, context) => {
      const userId = getUserId(context)
      const session = getSession(context)
      const userTeam = await context.prisma.userTeamDetails.findFirst({
        where: {
          userId: userId,
          sessionId: session.id,
          isBanned: false,
        },
      })
      return userTeam ? true : false
    },
  ),

  /**
   * Rule to check if the user is authenticated and has an account
   * @param {Object} parent - The parent object
   * @param {Object} args - The arguments object
   * @param {Object} context - The GraphQL context object
   * @returns {boolean} - True if the user is authenticated and has an account, false otherwise
   */
  isAuthenticatedUserAccount: rule({ cache: 'contextual' })(
    async (_parent, _args, context) => {
      const userId = getUserIdAuth(context)
      const user = await context.prisma.user.findFirst({
        where: {
          id: userId,
        },
      })
      return user ? true : false
    },
  ),

  /**
   * Rule to check if the user is an admin with the create permission
   * @param {Object} parent - The parent object
   * @param {Object} args - The arguments object
   * @param {Object} context - The GraphQL context object
   * @returns {boolean} - True if the user is an admin with the create permission, false otherwise
   */
  isAdminCreate: rule({ cache: 'contextual' })(
    async (_parent, _args, context) => {
      const userId = getUserId(context)
      const isAdminCreate = await context.prisma.admin.findUnique({
        where: {
          userId: userId,
          permissionLevel: 2,
        },
      })
      return isAdminCreate ? true : false
    },
  ),

  /**
   * Rule to check if the session is paused or closed
   * @param {Object} parent - The parent object
   * @param {Object} args - The arguments object
   * @param {Object} context - The GraphQL context object
   * @returns {boolean} - True if the session is paused or closed, false otherwise
   */
  isSessionPauseOrClose: rule({ cache: 'contextual' })(
    async (_parent, _args, context) => {
      const session = getSession(context)
      const sessionConfig = await context.prisma.sessionConfig.findFirst({
        where: {
          sessionId: session.id,
        },
      })
      if (sessionConfig.pause || sessionConfig.close) {
        return true
      } else {
        return false
      }
    },
  ),
}

const permissions = shield({
  // User table fields restrictions
  // User: {
  //   id: or(rules.isUser),
  //   fullname: or(rules.isUser),
  //   email: or(rules.isUser),
  //   phone: or(rules.isUser),
  //   pass: deny,
  //   role: or(rules.isUser),
  //   created: or(rules.isUser),
  //   lastLogin: or(rules.isUser),
  //   userTeam: or(rules.isAuthenticatedUser),
  // },
  // // Admin table fields restrictions
  // Admin: {
  //   id: or(rules.isAdmin, rules.isSuperUser),
  //   isAdminLogged: or(rules.isAdmin, rules.isSuperUser),
  //   permissionLevel: or(rules.isAdmin, rules.isSuperUser),
  //   userId: or(rules.isAdmin, rules.isSuperUser),
  // },
  // // User Admin tbale fields restrictions
  // UserAdmin: {
  //   id: or(rules.isAdmin, rules.isSuperUser),
  //   fullname: or(rules.isAdmin, rules.isSuperUser),
  //   email: or(rules.isAdmin, rules.isSuperUser),
  //   phone: or(rules.isAdmin, rules.isSuperUser),
  //   pass: or(rules.isAdmin, rules.isSuperUser),
  //   role: or(rules.isAdmin, rules.isSuperUser),
  //   created: or(rules.isAdmin, rules.isSuperUser),
  //   lastLogin: or(rules.isAdmin, rules.isSuperUser),
  //   admin: or(rules.isAdmin, rules.isSuperUser),
  //   sessions: or(rules.isAdmin, rules.isSuperUser),
  // },
  // // AdminSession table fields restrictions
  // AdminSession: {
  //   id: or(rules.isSessionOwner, rules.isSuperUser),
  //   session: or(rules.isSessionOwner, rules.isSuperUser),
  //   admin: or(rules.isSessionOwner, rules.isSuperUser),
  // },
  // // Session table fields restrictions
  // Session: {
  //   id: or(rules.isSessionOwner, rules.isSuperUser),
  //   name: and(rules.isUser),
  //   code: or(rules.isSessionOwner, rules.isSuperUser),
  //   numComp: or(
  //     rules.isAuthenticatedUser,
  //     rules.isSessionOwner,
  //     rules.isSuperUser,
  //   ),
  //   startedPos: or(
  //     rules.isAuthenticatedUser,
  //     rules.isSessionOwner,
  //     rules.isSuperUser,
  //   ),
  //   limit: or(
  //     rules.isAuthenticatedUser,
  //     rules.isSessionOwner,
  //     rules.isSuperUser,
  //   ),
  //   direct: or(
  //     rules.isAuthenticatedUser,
  //     rules.isSessionOwner,
  //     rules.isSuperUser,
  //   ),
  //   starting: or(
  //     rules.isAuthenticatedUser,
  //     rules.isSessionOwner,
  //     rules.isSuperUser,
  //   ),
  //   interval: or(
  //     rules.isAuthenticatedUser,
  //     rules.isSessionOwner,
  //     rules.isSuperUser,
  //   ),
  //   defaultCurrencyId: or(
  //     rules.isAuthenticatedUser,
  //     rules.isSessionOwner,
  //     rules.isSuperUser,
  //   ),
  //   news: or(
  //     rules.isAuthenticatedUser,
  //     rules.isSessionOwner,
  //     rules.isSuperUser,
  //   ),
  //   currency: or(
  //     rules.isAuthenticatedUser,
  //     rules.isSessionOwner,
  //     rules.isSuperUser,
  //   ),
  //   config: or(
  //     rules.isAuthenticatedUser,
  //     rules.isSessionOwner,
  //     rules.isSuperUser,
  //   ),
  //   spread: or(
  //     rules.isAuthenticatedUser,
  //     rules.isSessionOwner,
  //     rules.isSuperUser,
  //   ),
  //   graph: or(
  //     rules.isAuthenticatedUser,
  //     rules.isSessionOwner,
  //     rules.isSuperUser,
  //   ),
  //   sessionRate: or(
  //     rules.isAuthenticatedUser,
  //     rules.isSessionOwner,
  //     rules.isSuperUser,
  //   ),
  //   sessionMmkRate: or(
  //     rules.isAuthenticatedUser,
  //     rules.isSessionOwner,
  //     rules.isSuperUser,
  //   ),
  // },
  // // Team table fields restrictions
  // Team: {
  //   id: or(rules.isAuthenticatedUser, rules.isSessionOwner, rules.isSuperUser),
  //   // isLoggedIn: or(
  //   //   rules.isAuthenticatedUser,
  //   //   rules.isSessionOwner,
  //   //   rules.isSuperUser,
  //   // ),
  //   session: or(
  //     rules.isAuthenticatedUser,
  //     rules.isSessionOwner,
  //     rules.isSuperUser,
  //   ),
  // },
  // UserTeam: {
  //   id: or(rules.isAuthenticatedUser, rules.isSessionOwner, rules.isSuperUser),
  //   teamId: or(
  //     rules.isAuthenticatedUser,
  //     rules.isSessionOwner,
  //     rules.isSuperUser,
  //   ),
  //   userId: or(
  //     rules.isAuthenticatedUser,
  //     rules.isSessionOwner,
  //     rules.isSuperUser,
  //   ),
  // },
  // // SessionConfig table fields restrictions
  // SessionConfig: {
  //   id: or(rules.isSessionOwner, rules.isSuperUser),
  //   pause: or(rules.isSessionOwner, rules.isSuperUser),
  //   closed: or(rules.isSessionOwner, rules.isSuperUser),
  // },
  // // SessionRate table fields restrictions
  // SessionRate: {
  //   id: or(rules.isAuthenticatedUser, rules.isAdmin),
  //   rate: or(rules.isAuthenticatedUser, rules.isAdmin),
  //   state: or(rules.isAuthenticatedUser, rules.isAdmin),
  //   sessionId: or(rules.isAuthenticatedUser, rules.isAdmin),
  //   sessionCurrencyId: or(rules.isAuthenticatedUser, rules.isAdmin),
  //   sessionCurrency: or(rules.isAuthenticatedUser, rules.isAdmin),
  // },

  Query: {
    '*': or(
      and(rules.isAuthenticatedUser, not(rules.isSessionPauseOrClose)),
      rules.isAdmin,
    ),
    // Admin
    meAdmin: rules.isAdmin,
    loadUserDefaultTeam: or(rules.isSuperUser, rules.isSessionOwner),
    getDefaultSessionCurrencies: rules.isUser,
    getSessionCrossCurrency: rules.isUser,
    // loadUserTeams: rules.isAdmin,
    loadTeams: rules.isAdmin,
    allAdmins: rules.isSuperUser,
    // UserAccount
    allUserSessions: rules.isAuthenticatedUserAccount,
    totalBalance: rules.isAuthenticatedUserAccount,
    // session
    sessionCheck: allow,
    rateBySession: or(rules.isSessionOwner, rules.isSuperUser),
    loadSession: or(rules.isSessionOwner, rules.isSuperUser),
    // userSession
    usersBySession: or(rules.isSessionOwner, rules.isSuperUser),
    // SessionCurrencies: or(rules.isSessionOwner, rules.isSuperUser),
    // user
    me: and(or(rules.isUser, rules.isAdmin), not(rules.isBanned)),
    usersById: rules.isSuperUser,
    // Calls
    allCalls: or(rules.isSessionOwner, rules.isSuperUser),
    // transaction
    allTransactions: or(rules.isSessionOwner, rules.isSuperUser),
  },
  Mutation: {
    '*': allow,
    // Admin
    logoutAdmin: rules.isAdmin,
    refrechAdmin: rules.isAdmin,
    createAdmin: rules.isSuperUser,
    modifyAdmin: rules.isSuperUser,
    createTeam: rules.isAdmin,
    updateUserTeam: rules.isAdmin,
    updateTeamStatus: rules.isSuperUser,
    adminUpdateUserAccount: or(rules.isSessionOwner, rules.isSuperUser),
    banUser: or(rules.isSessionOwner, rules.isSuperUser),
    unBanUser: or(rules.isSessionOwner, rules.isSuperUser),
    banUserTeam: or(rules.isSessionOwner, rules.isSuperUser),
    unBanUserTeam: or(rules.isSessionOwner, rules.isSuperUser),
    // Session
    addSession: or(rules.isAdminCreate, rules.isSuperUser),
    addSessionCurrency: or(rules.isSessionOwner, rules.isSuperUser),
    updateSessionCurrency: or(rules.isSessionOwner, rules.isSuperUser),
    createCurrency: or(rules.isSessionOwner, rules.isSuperUser),
    addSessionMmkRate: or(rules.isSessionOwner, rules.isSuperUser),
    addSessionRate: or(rules.isSessionOwner, rules.isSuperUser),
    pauseSession: or(rules.isSessionOwner, rules.isSuperUser),
    loadSessionById: or(rules.isSessionOwner, rules.isSuperUser),
    isClosedSession: or(rules.isSessionOwner, rules.isSuperUser),
    closeSession: or(rules.isSessionOwner, rules.isSuperUser),
    // News
    createNews: or(rules.isSessionOwner, rules.isSuperUser),
    // Spead
    updateSpread: or(rules.isSessionOwner, rules.isSuperUser),
    // Graph & Config
    createGraph: or(rules.isSessionOwner, rules.isSuperUser),
    removeGraph: or(rules.isSessionOwner, rules.isSuperUser),
    // Currency
    createCurrency: or(rules.isSessionOwner, rules.isSuperUser),
    // User
    updateUserAccount: rules.isAuthenticatedUser,
    signOutUserAccount: rules.isAuthenticatedUserAccount,
    signOutUser: rules.isAuthenticatedUser,
    logInUserSession: rules.isAuthenticatedUserAccount,
    addSpotDirectTransaction: rules.isAuthenticatedUser,
    // Forward Corporate
    // createForwardCorporate: or(rules.isSessionOwner, rules.isSuperUser),
    // spot Corporate
    createSpotCorporate: or(rules.isSessionOwner, rules.isSuperUser),
    // Mmk Corporate
    createMmkCorporate: or(rules.isSessionOwner, rules.isSuperUser),
  },
})

module.exports = { permissions }

// End Change
