const dayjs = require('dayjs')
const { objectType, enumType, unionType, list } = require('nexus')
const { DateTime } = require('../../utils/types')

/**
 * Represents a super user in the system.
 * @typedef {object} SuperUser
 * @property {int} id - The ID of the super user.
 * @property {int} maxSession - The maximum number of sessions allowed for the super user.
 * @property {Admin} admin - The associated admin user.
 * @property {int} adminId - The ID of the associated admin user.
 */
const SuperUser = objectType({
  name: 'SuperUser',
  definition(t) {
    t.nonNull.int('id')
    t.int('maxSession', { default: 0 })
    t.nonNull.int('adminId')
    t.field('admin', {
      type: 'Admin',
      resolve: (parent, _, context) => {
        return context.prisma.admin.findUnique({
          where: { id: parent.adminId || undefined },
        })
      },
    })
  },
})

/**
 * Represents a User in GraphQL.
 * @typedef {object} User
 * @property {int} id - The ID of the User.
 * @property {string} fullname - The full name of the User.
 * @property {string} email - The email address of the User.
 * @property {string} pass - The password of the User.
 * @property {boolean} baned - Indicates if the User is banned.
 * @property {int} phone - The phone number of the User.
 * @property {boolean} role - The role of the User.
 * @property {DateTime} created - The creation timestamp of the User.
 * @property {DateTime} lastLogin - The last login timestamp of the User.
 * @property {UserTeam[]} userTeam - The sessions associated with the User.
 * @property {Admin} admin - The Admin profile associated with the User.
 * @property {Token[]} Token - The tokens associated with the User.
 */
const User = objectType({
  name: 'User',
  definition(t) {
    t.nonNull.int('id')
    t.string('fullname')
    t.string('email')
    t.string('pass')
    t.boolean('baned')
    t.int('phone')
    t.field('role', { type: 'Role' })
    t.field('created', { type: 'DateTime' })
    t.field('lastLogin', { type: 'DateTime' })
    t.nonNull.list.nonNull.field('userTeam', {
      type: 'UserTeamDetails',
      resolve: (parent, _, context) => {
        return context.prisma.userTeamDetails.findMany({
          where: { userId: parent.id || undefined },
        })
      },
    })
    t.field('admin', {
      type: 'Admin',
      resolve: (parent, _, context) => {
        return context.prisma.admin.findUnique({
          where: { userId: parent.id },
        })
      },
    })
    t.list.field('token', {
      type: 'Token',
      resolve: (parent, _, context) => {
        return context.prisma.token.findMany({
          where: { userId: parent.id },
        })
      },
    })
  },
})

/**
 * Represents an Admin Session in GraphQL.
 * @typedef {object} AdminSession
 * @property {int} id - The ID of the Admin Session.
 * @property {boolean} type - The type of the Admin Session.
 * @property {Admin} admin - The Admin associated with the session.
 * @property {Session} session - The Session associated with the Admin session.
 * @property {boolean} type - The type of the Admin session (View: false, Create: true).
 */
const AdminSession = objectType({
  name: 'AdminSession',
  definition(t) {
    t.nonNull.int('id')
    t.nonNull.boolean('type')
    t.int('sessionId')
    t.int('adminId')
    t.field('session', {
      type: 'Session',
      resolve: (parent, _, context) => {
        return context.prisma.session.findFirst({
          where: { id: parent.sessionId || undefined },
        })
      },
    })
    t.field('admin', {
      type: 'Admin',
      resolve: (parent, _, context) => {
        return context.prisma.admin.findFirst({
          where: { id: parent.adminId || undefined },
        })
      },
    })
  },
})

//! there isn't a table for this yet (check out the prisma schema)
const UserAdmin = objectType({
  name: 'UserAdmin',
  definition(t) {
    t.nonNull.int('id')
    t.string('fullname')
    t.string('email')
    t.int('phone')
    t.string('pass')
    t.field('role', { type: 'Role' })
    t.field('created', { type: 'DateTime' })
    t.field('lastLogin', { type: 'DateTime' })
    t.field('admin', {
      type: 'Admin',
      resolve: (parent, _, context) => {
        return context.prisma.admin.findUnique({
          where: { userId: parent.id || undefined },
        })
      },
    })
    t.list.field('sessions', {
      type: 'AdminSession',
      resolve: async (parent, _, context) => {
        return context.prisma.adminSession.findMany({
          where: {
            admin: {
              userId: parent.id,
            },
          },
        })
      },
    })
  },
})

/**
 * Represents an Admin in GraphQL.
 * @typedef {object} Admin
 * @property {int} id - The ID of the Admin.
 * @property {int} permissionLevel - The permission level of the Admin.
 * @property {boolean} isAdminLogged - Indicates if the Admin is currently logged in.
 * @property {int} maxSession - The maximum number of sessions allowed for the Admin.
 * @property {User} user - The User associated with the Admin.
 * @property {AdminSession[]} sessions - The sessions associated with the Admin.
 * @property {SuperUser} superUser - The SuperUser associated with the Admin.
 */
const Admin = objectType({
  name: 'Admin',
  definition(t) {
    t.nonNull.int('id')
    t.boolean('isAdminLogged')
    t.int('permissionLevel')
    t.int('maxSession')
    t.int('userId')
    t.nonNull.field('user', {
      type: 'User',
      resolve: (parent, _, context) => {
        return context.prisma.user.findFirst({
          where: { id: parent.userId },
        })
      },
    })
    t.list.field('sessions', {
      type: 'AdminSession',
      resolve: async (parent, _, context) => {
        return context.prisma.adminSession.findMany({
          where: {
            admin: {
              userId: parent.id,
            },
          },
        })
      },
    })
  },
})

const TeamInfo = objectType({
  name: 'TeamInfo',
  definition(t) {
    t.nonNull.int('teamId')
    t.string('name')
    t.int('nbrUser')
    t.list.int('markets')
    t.int('sessionId')
    t.string('sessionName')
    t.boolean('status')

    t.nonNull.field('session', {
      type: 'Session',
      resolve: (parent, _, context) => {
        //
        return context.prisma.session.findFirst({
          where: { id: parent.sessionId },
        })
      },
    })
  },
})

/**
 * Represents a User Session in GraphQL.
 * @typedef {object} UserTeamDetails
 * @property {int} id - The ID of the User Session.
 * @property {int} userId - The ID of the associated User.
 * @property {boolean} isLoggedIn - Indicates if the user is logged in.
 * @property {boolean} login - Indicates if the user has logged in.
 * @property {Session} session - The Session associated with the User Session.
 * @property {User} user - The User associated with the User Session.
 * @property {SpotMarketRate[]} rate - List of Spot Market Rate associated with the User Session.
 * @property {SpotMarketRate[]} userRate - List of Spot Market Rate associated with the User Session.
 * @property {SpotBlotter[]} blotter - List of Spot Blotter entries associated with the User Session.
 * @property {int} rank - The rank of the User Session based on scores.
 * @property {Position} position - The position information of the User Session.
 */
const UserTeamDetails = objectType({
  name: 'UserTeamDetails',
  definition(t) {
    t.nonNull.int('id')
    t.int('userId')
    t.int('sessionId')
    t.field('starting', { type: 'DateTime' })
    t.string('fullname')
    t.string('email')
    t.boolean('baned')
    t.boolean('role')
    t.int('teamId')
    t.boolean('isLoggedIn')
    t.boolean('login')
    t.field('session', {
      type: 'Session',
      resolve: (parent, _, context) => {
        //
        return context.prisma.session.findFirst({
          where: { id: parent.sessionId },
        })
      },
    })
    t.field('user', {
      type: 'User',
      resolve: (parent, _, context) => {
        return context.prisma.user.findFirst({
          where: { id: parent.userId },
        })
      },
    })
    t.field('team', {
      type: 'Team',
      resolve: (parent, _, context) => {
        return context.prisma.team.findFirst({
          where: { id: parent.teamId },
        })
      },
    })
    // t.nonNull.list.nonNull.field('rate', {
    //   type: 'SpotMarketRate',
    //   resolve: (parent, _, context) => {
    //     return context.prisma.spotMarketRate.findMany({
    //       where: {
    //         userTeamId: parent.id,
    //       },
    //     })
    //   },
    // })
    // t.nonNull.list.nonNull.field('userSpotRate', {
    //   type: 'SpotMarketRate',
    //   resolve: (parent, _, context) => {
    //     return context.prisma.spotLastQuotation.findMany({
    //       where: {
    //         userTeamId: parent.id,
    //       },
    //     })
    //   },
    // })
    // t.nonNull.list.nonNull.field('spotBlotter', {
    //   type: 'SpotBlotter',
    //   resolve: (parent, _, context) => {
    //     return context.prisma.spotBlotter.findMany({
    //       where: {
    //         OR: [
    //           {
    //             senderId: parent.id,
    //           },
    //           {
    //             recipientId: parent.id,
    //           },
    //         ],
    //       },
    //       orderBy: {
    //         id: 'asc',
    //       },
    //     })
    //   },
    // })
    // t.nonNull.list.nonNull.field('mmkBlotter', {
    //   type: 'MmkBlotter',
    //   resolve: (parent, _, context) => {
    //     return context.prisma.mmkBlotter.findMany({
    //       where: {
    //         OR: [
    //           {
    //             senderId: parent.id,
    //           },
    //           {
    //             recipientId: parent.id,
    //           },
    //         ],
    //       },
    //       orderBy: {
    //         id: 'asc',
    //       },
    //     })
    //   },
    // })
    // t.nonNull.list.nonNull.field('fwdBlotter', {
    //   type: 'FwdBlotter',
    //   resolve: (parent, _, context) => {
    //     return context.prisma.fwdBlotter.findMany({
    //       where: {
    //         OR: [
    //           {
    //             senderId: parent.id,
    //           },
    //           {
    //             recipientId: parent.id,
    //           },
    //         ],
    //       },
    //       orderBy: {
    //         id: 'asc',
    //       },
    //     })
    //   },
    // })
    // t.nonNull.int('rankSpot', {
    //   resolve: async (parent, _, context) => {
    //     const rank = await context.prisma.spotRank.findFirst({
    //       where: {
    //         userTeamId: parent.id,
    //       },
    //     })
    //     return rank?.rank ?? 0
    //   },
    // })

    // t.nonNull.list.nonNull.field('mmkRate', {
    //   type: 'MmkRate',
    //   resolve: (parent, _, context) => {
    //     return context.prisma.mmkRate.findMany({
    //       where: {
    //         userTeamId: parent.id,
    //       },
    //     })
    //   },
    // })
    // t.nonNull.list.nonNull.field('directForward', {
    //   type: 'DirectForward',
    //   resolve: (parent, _, context) => {
    //     return context.prisma.directForward.findMany({
    //       where: {
    //         recipientId: parent.id,
    //       },
    //     })
    //   },
    // })
    // t.nonNull.list.nonNull.field('directSpot', {
    //   type: 'DirectSpot',
    //   resolve: (parent, _, context) => {
    //     return context.prisma.directSpot.findMany({
    //       where: {
    //         userTeamId: parent.id,
    //       },
    //     })
    //   },
    // })
    // t.nonNull.list.nonNull.field('directMmk', {
    //   type: 'DirectMmk',
    //   resolve: (parent, _, context) => {
    //     return context.prisma.directMmk.findMany({
    //       where: {
    //         userTeamId: parent.id,
    //       },
    //     })
    //   },
    // })
    // t.nonNull.list.nonNull.field('negotiateForward', {
    //   type: 'NegotiateForward',
    //   resolve: (parent, _, context) => {
    //     return context.prisma.negotiateForward.findMany({
    //       where: {
    //         OR: [
    //           {
    //             recipientId: parent.id,
    //           },
    //           {
    //             senderId: parent.id,
    //           },
    //         ],
    //       },
    //     })
    //   },
    // })
    // t.nonNull.list.nonNull.field('negotiateSpot', {
    //   type: 'NegotiateSpot',
    //   resolve: (parent, _, context) => {
    //     return context.prisma.negotiateSpot.findMany({
    //       where: {
    //         OR: [
    //           {
    //             recipientId: parent.id,
    //           },
    //           {
    //             senderId: parent.id,
    //           },
    //         ],
    //       },
    //     })
    //   },
    // })
    // t.nonNull.list.nonNull.field('negotiateMmk', {
    //   type: 'NegotiateMmk',
    //   resolve: (parent, _, context) => {
    //     return context.prisma.negotiateMmk.findMany({
    //       where: {
    //         OR: [
    //           {
    //             recipientId: parent.id,
    //           },
    //           {
    //             senderId: parent.id,
    //           },
    //         ],
    //       },
    //     })
    //   },
    // })
  },
})
const SpotTrader = objectType({
  name: 'SpotTrader',
  definition(t) {
    t.nonNull.int('id')
    t.int('userId')
    t.int('type', { resolve: () => 1 })
    t.field('user', {
      type: 'User',
      resolve: (parent, _, context) => {
        return context.prisma.user.findUnique({
          where: { id: parent.userId },
        })
      },
    })
    t.field('position', {
      type: 'SpotRank',
      resolve: (parent, _, context) => {
        return context.prisma.spotRank.findFirst({
          where: { userTeamId: parent.id },
        })
      },
    })
  },
})

const FwdTrader = objectType({
  name: 'FwdTrader',
  definition(t) {
    t.nonNull.int('id')
    t.int('userId')
    t.int('type', { resolve: () => 2 })
    t.field('user', {
      type: 'User',
      resolve: (parent, _, context) => {
        return context.prisma.user.findUnique({
          where: { id: parent.userId },
        })
      },
    })
    t.field('position', {
      type: 'FwdRank',
      resolve: (parent, _, context) => {
        return context.prisma.fwdRank.findFirst({
          where: { userTeamId: parent.id },
        })
      },
    })
  },
})

const MmkTrader = objectType({
  name: 'MmkTrader',
  definition(t) {
    t.nonNull.int('id')
    t.int('userId')
    t.int('type', { resolve: () => 3 })
    t.field('user', {
      type: 'User',
      resolve: (parent, _, context) => {
        return context.prisma.user.findUnique({
          where: { id: parent.userId },
        })
      },
    })
    t.field('position', {
      type: 'MmkRank',
      resolve: (parent, _, context) => {
        return context.prisma.mmkRank.findFirst({
          where: { userTeamId: parent.id },
        })
      },
    })
  },
})
/**
 * Represents a Session in GraphQL.
 * @typedef {object} Session
 * @property {int} id - The ID of the Session.
 * @property {string} name - The name of the Session.
 * @property {string} code - The code associated with the Session.
 * @property {string} numComp - The number of companies associated with the Session.
 * @property {int} startedPos - The starting position of the Session.
 * @property {int} limit - The limit of the Session.
 * @property {int} direct - The direct value associated with the Session.
 * @property {DateTime} starting - The starting timestamp of the Session.
 * @property {int} interval - The interval of the Session.
 * @property {int} defaultCurrencyId - The ID of the default Currency associated with the Session.
 * @property {int} positionLimit - The position limit of the Session.
 * @property {News[]} news - List of News associated with the Session.
 * @property {Currency} currency - The default Currency associated with the Session.
 * @property {SessionConfig} config - The configuration of the Session.
 * @property {Spread} spread - The spread associated with the Session.
 * @property {Graph[]} graph - List of Graphs associated with the Session.
 * @property {SessionCurrency[]} sessionCurrency - List of Session Currencies associated with the Session.
 * @property {SessionRate[]} sessionRate - List of Session Rate associated with the Session.
 * @property {SessionMmkRate[]} sessionMmkRate - List of Session Mmk Rate associated with the Session.
 * @property {MarketSession[]} markets - List of markets associated with the Session.
 * @property {UserTeamDetails[]} users - List of users associated with the Session.
 * @property {AdminSession[]} responsible - List of adminSession associated with the Session.
 * @property {ForwardCorporate[]} forwardCorporate - List of forwardCorporate associated with the Session.
 */
const Session = objectType({
  name: 'Session',
  definition(t) {
    t.nonNull.int('id')
    t.string('name')
    t.string('code')
    t.string('numComp')
    t.int('startedPos')
    t.int('limit')
    t.int('direct')
    t.field('starting', { type: 'DateTime' })
    t.int('interval')
    t.int('defaultCurrencyId')
    t.int('positionLimit')
    t.int('userTeamId') // I use it in the signInUserCheck (not in relation with the session)
    t.nonNull.list.nonNull.field('news', {
      type: 'News',
      resolve: (parent, _, context) => {
        return context.prisma.news.findMany({
          where: { sessionId: parent.id || undefined },
        })
      },
    })
    t.nonNull.field('currency', {
      type: 'Currency',
      resolve: (parent, _, context) => {
        return context.prisma.currency.findFirst({
          where: { id: parent.defaultCurrencyId || undefined },
        })
      },
    })
    t.nonNull.field('config', {
      type: 'SessionConfig',
      resolve: (parent, _, context) => {
        return context.prisma.sessionConfig.findFirst({
          where: { sessionId: parent.id || undefined },
        })
      },
    })
    t.nonNull.field('spread', {
      type: 'Spread',
      resolve: (parent, _, context) => {
        return context.prisma.spread.findFirst({
          orderBy: {
            id: 'desc',
          },
          where: { sessionId: parent.id || undefined },
        })
      },
    })
    t.nonNull.list.nonNull.field('graph', {
      type: 'Graph',
      resolve: async (parent, _, context) => {
        const response = await context.prisma.graph.findMany({
          where: { sessionId: parent.id || undefined },
          include: {
            graphs: true,
          },
        })
        const data = []
        response.map((v, i) => {
          data.push({
            sessionId: v.sessionId,
            id: v.id,
            graphsId: v.graphs.id,
            title: v.graphs.title,
          })
        })
        return data
      },
    })
    t.nonNull.list.nonNull.field('markets', {
      type: 'MarketSession',
      resolve: (parent, _, context) => {
        return context.prisma.marketSession.findMany({
          where: { sessionId: parent.id || undefined },
        })
      },
    })
    t.nonNull.list.nonNull.field('fxSessionCurrency', {
      type: 'FxSessionCurrency',
      resolve: async (parent, _, context) => {
        const value = await context.prisma.fxSessionCurrency.findMany({
          where: { sessionId: parent.id || undefined },
        })
        return value
      },
    })
    t.nonNull.list.nonNull.field('mmkSessionCurrency', {
      type: 'MmkSessionCurrency',
      resolve: async (parent, _, context) => {
        const value = await context.prisma.mmkSessionCurrency.findMany({
          where: { sessionId: parent.id || undefined },
        })
        return value
      },
    })
    t.nonNull.list.nonNull.field('sessionRate', {
      type: 'SessionRate',
      resolve: async (parent, _, context) => {
        const value = await context.prisma.spotLastSessionRate.findMany({
          where: { sessionId: parent.id || undefined },
        })

        return value
      },
    })

    t.nonNull.list.nonNull.field('sessionFwdRate', {
      type: 'SessionFwdRate',
      resolve: async (parent, _, context) => {
        const value = await context.prisma.fwdLastSessionRate.findMany({
          where: { sessionId: parent.id || undefined },
        })
        return value
      },
    })

    t.nonNull.list.nonNull.field('sessionMmkRate', {
      type: 'SessionMmkRate',
      resolve: async (parent, _, context) => {
        const value = await context.prisma.mmkLastSessionRate.findMany({
          where: { sessionId: parent.id || undefined },
        })

        return value
      },
    })
    t.list.field('team', {
      type: 'Team',
      resolve: async (parent, _, context) => {
        const team = await context.prisma.team.findMany({
          where: { sessionId: parent.id || undefined },
        })
        return team ? team : []
      },
    })
    t.nonNull.list.nonNull.field('responsible', {
      type: 'AdminSession',
      resolve: (parent, _, context) => {
        return context.prisma.adminSession.findMany({
          where: { sessionId: parent.id || undefined },
        })
      },
    })
    t.nonNull.list.nonNull.field('forwardCorporate', {
      type: 'ForwardCorporate',
      resolve: (parent, _, context) => {
        return context.prisma.forwardCorporate.findMany({
          where: { sessionId: parent.id || undefined },
        })
      },
    })
  },
})

const Currency = objectType({
  name: 'Currency',
  definition(t) {
    t.nonNull.int('id')
    t.int('marketId')
    t.string('name')
  },
})

const SessionCurrency = objectType({
  name: 'SessionCurrency',
  definition(t) {
    t.nonNull.int('id')
    t.int('sessionId')
    t.int('currencyId')
    t.int('baseCurrencyId')

    t.nonNull.field('currency', {
      type: 'Currency',
      resolve: (parent, _, context) => {
        return context.prisma.currency.findFirst({
          where: { id: parent.currencyId || undefined },
        })
      },
    })

    t.nonNull.field('baseCurrency', {
      type: 'Currency',
      resolve: (parent, _, context) => {
        return context.prisma.currency.findFirst({
          where: { id: parent.baseCurrencyId || undefined },
        })
      },
    })
  },
})

const SessionConfig = objectType({
  name: 'SessionConfig',
  definition(t) {
    t.nonNull.int('id')
    t.boolean('pause')
    t.boolean('closed')
    t.boolean('playWithLimit')
  },
})

const SessionCloseRate = objectType({
  name: 'SessionCloseRate',
  definition(t) {
    t.boolean('closed')
    t.nonNull.list.field('sessionMmkRate', { type: 'SessionMmkRate' })
    t.nonNull.list.field('sessionRate', { type: 'SessionRate' })
  },
})
const ConfigSession = objectType({
  name: 'ConfigSession',
  definition(t) {
    t.nonNull.int('id')
    t.boolean('pause')
    t.boolean('closed')
    t.float('spread')
  },
})
/**'mmkSessionCurrency', {
      type: 'MmkSessionCurrency',
      resolve: async (parent, _, context) => {
        const value = await context.prisma.mmkSessionCurrency.findMany({
          where: { sessionId: parent.id || undefined },
        })
        return value
      },
    }
 * Represents a Session Currency in GraphQL.
 * @typedef {object} SessionCurrency
 * @property {int} id - The ID of the Session Currency.
 * @property {int} currencyId - The ID of the associated Currency.
 * @property {int} sessionId - The ID of the associated Session.
 * @property {Currency} currency - The Currency associated with the Session Currency.
 * @property {Session} session - The Session associated with the Session Currency.
 * @property {SessionRate} sessionRate - The Session Rate associated with the Session Currency.
 */
const FxSessionCurrency = objectType({
  name: 'FxSessionCurrency',
  definition(t) {
    t.nonNull.int('id')
    t.nonNull.int('currencyId')
    t.nonNull.int('sessionId')
    t.nonNull.field('currency', {
      type: 'Currency',
      resolve: (parent, _, context) => {
        return context.prisma.currency.findFirst({
          where: { id: parent.currencyId },
        })
      },
    })
    t.nonNull.field('session', {
      type: 'Session',
      resolve: (parent, _, context) => {
        return context.prisma.session.findFirst({
          where: { id: parent.sessionId },
        })
      },
    })
  },
})

const MmkSessionCurrency = objectType({
  name: 'MmkSessionCurrency',
  definition(t) {
    t.nonNull.int('id')
    t.nonNull.int('currencyId')
    t.nonNull.int('sessionId')
    t.nonNull.field('currency', {
      type: 'Currency',
      resolve: (parent, _, context) => {
        return context.prisma.currency.findFirst({
          where: { id: parent.currencyId },
        })
      },
    })
    t.nonNull.field('session', {
      type: 'Session',
      resolve: (parent, _, context) => {
        return context.prisma.session.findFirst({
          where: { id: parent.sessionId },
        })
      },
    })
  },
})

/**
 * Represents a Session Rate in GraphQL.
 * @typedef {object} SessionRate
 * @property {int} id - The ID of the Session Rate.
 * @property {float} rate - The rate associated with the Session Rate.
 * @property {int} state - The state of the Session Rate.
 * @property {int} sessionId - The ID of the associated Session.
 * @property {int} currencyId - The ID of the associated Currency.
 * @property {DateTime} date - The date associated with the Session Rate.
 * @property {Currency} currency - The Currency associated with the Session Rate.
 * @property {SessionCurrency} sessionCurrency - The Session Currency associated with the Session Rate.
 */
const SessionRate = objectType({
  name: 'SessionRate',
  definition(t) {
    t.nonNull.int('id')
    t.float('rate')
    t.int('state')
    t.int('sessionId')
    t.int('sessionCurrencyId')
    t.field('date', { type: 'DateTime' })
    t.nonNull.field('sessionCurrency', {
      type: 'SessionCurrency',
      resolve: (parent, _, context) => {
        return context.prisma.sessionCurrency.findUnique({
          where: {
            id: parent.sessionCurrencyId,
          },
        })
      },
    })
    t.nonNull.field('fxSessionCurrency', {
      type: 'FxSessionCurrency',
      resolve: (parent, _, context) => {
        return context.prisma.fxSessionCurrency.findUnique({
          where: {
            sessionId_currencyId: {
              sessionId: parent.sessionId,
              currencyId: parent.currencyId,
            },
          },
        })
      },
    })
    t.nonNull.field('transaction', {
      type: 'SpotTransaction',
      resolve: (parent, _, context) => {
        return context.prisma.spotTransaction.findUnique({
          where: {
            sessionRateId: parent.id,
          },
        })
      },
    })
  },
})

const AlfaGraph = objectType({
  name: 'Graphs',
  definition(t) {
    t.nonNull.int('id')
    t.string('title')
  },
})
//UPDATE GRAPH ITEM
const GraphItem = objectType({
  name: 'GraphItem',
  definition(t) {
    t.nonNull.int('id')
    t.string('title')
  },
})

const Graph = objectType({
  name: 'Graph',
  definition(t) {
    t.nonNull.int('id')
    t.int('graphsId')
    t.int('sessionId')
    t.string('title')
    t.nonNull.field('session', {
      type: 'Session',
      resolve: (parent, _, context) => {
        return context.prisma.session.findFirst({
          where: { id: parent.sessionId },
        })
      },
    })
    t.nonNull.field('graph', {
      type: 'GraphItem',
      resolve: (parent, _, context) => {
        return context.prisma.graphs.findFirst({
          where: { id: parent.graphsId },
        })
      },
    })
    t.nonNull.field('data', {
      type: 'Graphs',
      resolve: async (parent, _, context) => {
        const value = await context.prisma.graphs.findFirst({
          where: {
            id: parent.graphsId,
          },
          select: {
            url: true,
            session: {
              select: {
                starting: true,
              },
            },
          },
        })
        let val = dayjs().diff(dayjs(value.session.starting))
        val = parseInt(val / (20 * 1000))
        const values = await context.sqlite.graph.findMany({
          where: {
            referenceId: parent.id,
            dateIndex: {
              lte: val * 5,
            },
          },
        })
        return values
      },
    })
  },
})
//END UPDATE

const News = objectType({
  name: 'News',
  definition(t) {
    t.nonNull.int('id')
    t.string('detail')
    t.field('date', { type: 'DateTime' })
  },
})

const Spread = objectType({
  name: 'Spread',
  definition(t) {
    t.nonNull.int('id')
    t.string('value')
    t.int('sessionId')
    t.field('date', { type: 'DateTime' })
  },
})

const Chat = objectType({
  name: 'Chat',
  definition(t) {
    t.nonNull.int('id')
    t.int('senderId')
    t.int('recipientId')
    t.field('date', { type: 'DateTime' })
    t.field('simple', {
      type: 'SimpleChat',
      resolve: (parent, _, context) => {
        return context.prisma.simpleChat.findUnique({
          where: { chatId: parent.id },
        })
      },
    })
    t.field('offre', {
      type: 'OffreChat',
      resolve: (parent, _, context) => {
        return context.prisma.offreChat.findUnique({
          where: { chatId: parent.id },
        })
      },
    })
  },
})

const SimpleChat = objectType({
  name: 'SimpleChat',
  definition(t) {
    t.nonNull.int('id')
    t.string('msg')
    t.int('chatId')
  },
})

const OffreChat = objectType({
  name: 'OffreChat',
  definition(t) {
    t.nonNull.int('id')
    t.float('buy')
    t.float('sell')
    t.int('type')
    t.int('amount')
    t.int('transactionId')
    t.int('chatId')
  },
})

const GraphData = objectType({
  name: 'GraphData',
  definition(t) {
    t.nonNull.int('id')
    t.float('value')
    t.float('graphId')
    t.field('dateIndex', { type: 'DateTime' })
  },
})

const GraphDataTest = objectType({
  name: 'GraphDataTest',
  definition(t) {
    t.nonNull.int('id')
    t.float('value')
    t.float('graphId')
    t.boolean('isFinal')
    t.field('dateIndex', { type: 'DateTime' })
  },
})

const GraphCheckPoint = objectType({
  name: 'GraphCheckPoint',
  definition(t) {
    t.nonNull.int('id')
    t.float('value')
    t.field('date', { type: 'DateTime' })
    t.boolean('index')
    t.int('gid')
    t.int('graphId')

    t.field('graph', {
      type: 'Graph',
      resolve: (parent, _, context) => {
        return context.prisma.graph.findUnique({
          where: { id: parent.gid },
        })
      },
    })
  },
})

const Position = objectType({
  name: 'Position',
  definition(t) {
    t.float('value')
    t.int('transactions')
  },
})

const File = objectType({
  name: 'File',
  definition(t) {
    t.field('url', { type: 'Upload' })
  },
})

const Role = enumType({
  name: 'Role',
  members: {
    Admin: false,
    User: true,
  },
})

const Type = enumType({
  name: 'Type',
  members: {
    Buy: false,
    Sell: true,
  },
})

const Tenor = objectType({
  name: 'Tenor',
  definition(t) {
    t.int('id')
    t.int('tenor')
  },
})

const AuthPayload = objectType({
  name: 'AuthPayload',
  definition(t) {
    t.string('accessToken')
    t.string('refreshToken')
    t.string('tokenId')
    t.field('accessTokenExpires', { type: 'DateTime' })
    t.field('user', { type: 'UserTeamDetails' })
  },
})

const AuthAdminPayload = objectType({
  name: 'AuthAdminPayload',
  definition(t) {
    t.string('accessToken')
    t.string('refreshToken')
    t.string('tokenId')
    t.field('accessTokenExpires', { type: 'DateTime' })
    t.field('user', { type: 'Admin' })
  },
})

const Token = objectType({
  name: 'Token',
  definition(t) {
    t.nonNull.string('id')
    t.int('userId')
    t.string('refreshToken')
    t.field('expiresAt', { type: 'DateTime' })
    t.field('createdAt', { type: 'DateTime' })
    t.field('updatedAt', { type: 'DateTime' })
  },
})

const UserTeamLogin = objectType({
  name: 'UserTeamLogin',
  definition(t) {
    t.nonNull.string('id')
    // t.int('userTeamId')
    // t.list.field('markets', { type: 'Market' })
    t.list.field('markets', {
      type: 'MarketSession',
      resolve: async (parent, _, context) => {
        return await context.prisma.marketSession.findMany({
          where: { sessionId: parent.sessionId || undefined },
        })
        // return await context.prisma.market.findMany({
        //   where: { id: marketSession.marketId || undefined },
        // })
      },
    })
  },
})

const ConfigType = unionType({
  name: 'ConfigType',
  definition(t) {
    t.members('SessionConfig', 'Spread')
  },
  resolveType: (v) => {
    if (v.hasOwnProperty('pause')) {
      return 'SessionConfig'
    }
    return 'Spread'
  },
})

const ConfigData = objectType({
  name: 'ConfigData',
  definition(t) {
    t.field('value', { type: 'ConfigType' })
    t.list.field('data', { type: 'CustomSessionItems' })
    t.int('type')
  },
})

const CustomSessionItems = objectType({
  name: 'CustomSessionItems',
  definition(t) {
    t.int('sessionCurrencyId')
    t.float('rate')
  },
})

const Count = objectType({
  name: 'CustomCount',
  definition(t) {
    t.int('count')
  },
})

const MinMax = objectType({
  name: 'MinMax',
  definition(t) {
    t.float('max')
    t.float('min')
  },
})

//Forward Parts

const AuthPayloadV2 = objectType({
  name: 'AuthPayloadV2',
  definition(t) {
    t.string('accessToken')
    t.string('refreshToken')
    t.string('tokenId')
    t.field('accessTokenExpires', { type: 'DateTime' })
    t.field('user', { type: 'User' })
  },
})

const Market = objectType({
  name: 'Market',
  definition(t) {
    t.nonNull.int('id')
    t.string('name')
    t.string('link')
  },
})

const MarketSession = objectType({
  name: 'MarketSession',
  definition(t) {
    t.nonNull.int('id')
    t.int('marketId')
    t.int('sessionId')
    t.field('market', {
      type: 'Market',
      resolve: async (parent, _, context) => {
        const value = await context.prisma.market.findUnique({
          where: { id: parent.marketId || undefined },
        })
        return value
      },
    })
    t.field('session', {
      type: 'Session',
      resolve: async (parent, _, context) => {
        const value = await context.prisma.session.findUnique({
          where: { id: parent.sessionId || undefined },
        })
        return value
      },
    })
  },
})

const Team = objectType({
  name: 'Team',
  definition(t) {
    t.nonNull.int('id')
    t.string('name')
    t.int('sessionId')
    t.boolean('status')
    t.field('session', {
      type: 'Session',
      resolve: async (parent, _, context) => {
        const value = await context.prisma.session.findUnique({
          where: { id: parent.sessionId || undefined },
        })
        return value
      },
    })

    t.list.field('userTeam', {
      type: 'UserTeam',
      resolve: async (parent, _, context) => {
        return await context.prisma.userTeam.findMany({
          where: {
            teamId: { id: parent.id || undefined },
          },
        })
      },
    })
  },
})

const UserTeam = objectType({
  name: 'UserTeam',
  definition(t) {
    t.int('id')
    t.int('userId')
    t.int('teamId')
    t.boolean('isLoggedIn')
    t.boolean('login')
    t.boolean('isBanned')
    t.field('date', { type: 'DateTime' })

    t.nonNull.field('user', {
      type: 'User',
      resolve: (parent, _, context) => {
        return context.prisma.user.findFirst({
          where: { id: parent.userId },
        })
      },
    })

    t.nonNull.field('team', {
      type: 'Team',
      resolve: (parent, _, context) => {
        return context.prisma.team.findFirst({
          where: { id: parent.teamId },
        })
      },
    })

    t.nonNull.list.nonNull.field('userTeamPrivilege', {
      type: 'LastUserTeamPrivilege',
      resolve: async (parent, _, context) => {
        const value = await context.prisma.lastUserTeamPrivilege.findMany({
          where: { userTeamId: parent.id || undefined },
        })
        return value ? value : []
      },
    })
  },
})

const UserTeamPrivilege = objectType({
  name: 'UserTeamPrivilege',
  definition(t) {
    t.nonNull.int('id')
    t.int('marketId')
    t.int('userTeamId')
    t.boolean('canDirect')
    t.boolean('canNegotiate')
    t.boolean('canCorporate')
  },
})

const LastUserTeamPrivilege = objectType({
  name: 'LastUserTeamPrivilege',
  definition(t) {
    t.nonNull.int('id')
    t.int('marketId')
    t.int('userTeamId')
    t.int('teamId')
    t.int('sessionId')
    t.string('teamName')
    t.int('userId')
    t.boolean('canDirect')
    t.boolean('canNegotiate')
    t.boolean('canCorporate')
  },
})

const SessionCurrencyView = objectType({
  name: 'SessionCurrencyView',
  definition(t) {
    t.nonNull.int('id')
    t.int('sessionId')
    t.int('currencyId')
    t.int('baseCurrencyId')
    t.string('currencyName')
    t.string('baseCurrencyName')
  },
})

module.exports = {
  SuperUser,
  User,
  UserAdmin, // to check, there is not a table for this
  AdminSession,
  Admin,
  UserTeam,
  Session,
  Currency,
  SessionConfig,
  MmkSessionCurrency,
  FxSessionCurrency,
  SessionRate,
  AlfaGraph,
  Graph,
  News,
  Spread,
  Chat,
  SimpleChat,
  OffreChat,
  GraphData,
  GraphDataTest,
  GraphCheckPoint,
  Position,
  File,
  Role,
  Type,
  Tenor,
  AuthPayload,
  AuthAdminPayload,
  Token,
  UserTeamLogin,
  ConfigType,
  ConfigData,
  CustomSessionItems,
  Count,
  AuthPayloadV2,
  GraphItem,
  MinMax,
  SpotTrader,
  MmkTrader,
  FwdTrader,
  ConfigSession,
  SessionCloseRate,
  Market,
  MarketSession,
  SessionCurrency,
  Team,
  UserTeamDetails,
  TeamInfo,
  UserTeamPrivilege,
  LastUserTeamPrivilege,
  SessionCurrencyView,
}
