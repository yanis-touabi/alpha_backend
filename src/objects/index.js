const dayjs = require('dayjs')
const { objectType, enumType, nonNull, intArg, unionType } = require('nexus')
// const Corporate = require('./corporate')
const Forwards = require('./fwd')
const Hedgeds = require('./hedged')
const Swaps = require('./swap')
const Mmks = require('./mmk')

var utc = require('dayjs/plugin/utc')
//dayjs.extend(utc)

const User = objectType({
  name: 'User',
  definition(t) {
    t.nonNull.int('id')
    t.string('fullname')
    t.string('email')
    t.int('phone')
    t.string('pass')
    t.field('role', { type: 'Role' })
    t.field('created', { type: 'DateTime' })
    t.field('lastLogin', { type: 'DateTime' })
    t.nonNull.list.nonNull.field('userSession', {
      type: 'UserSession',
      resolve: (parent, _, context) => {
        return context.prisma.userSession.findMany({
          where: { userId: parent.id || undefined },
        })
      },
    })
  },
})
const AdminSession = objectType({
  name: 'AdminSession',
  definition(t) {
    t.nonNull.int('id')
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

const Admin = objectType({
  name: 'Admin',
  definition(t) {
    t.nonNull.int('id')
    t.boolean('isAdminLogged')
    t.int('permissionLevel')
    t.int('userId')
    t.nonNull.field('user', {
      type: 'User',
      resolve: (parent, _, context) => {
        return context.prisma.user.findFirst({
          where: { id: parent.userId },
        })
      },
    })
  },
})

const UserSession = objectType({
  name: 'UserSession',
  definition(t) {
    t.nonNull.int('id')
    t.boolean('isLoggedIn')
    t.nonNull.field('session', {
      type: 'Session',
      resolve: (parent, _, context) => {
        //
        return context.prisma.session.findFirst({
          where: { id: parent.sessionId },
        })
      },
    })
    t.int('userId')
    t.nonNull.field('user', {
      type: 'User',
      resolve: (parent, _, context) => {
        return context.prisma.user.findFirst({
          where: { id: parent.userId },
        })
      },
    })
    t.nonNull.list.nonNull.field('rate', {
      type: "SpotMarketRate",
      resolve: (parent, _, context) => {
        return context.prisma.spotMarketRate.findMany({
          where: {
            userSessionId: parent.id,
          },
        })
      },
    }),
      t.nonNull.list.nonNull.field('userRate', {
        type: "SpotMarketRate",
        resolve: (parent, _, context) => {
          return context.prisma.spotLastQuotation.findMany({
            where: {
              userSessionId: parent.id,
            },
          })
        },
      })
    t.nonNull.list.nonNull.field('blotter', {
      type: 'SpotBlotter',
      resolve: (parent, _, context) => {
        return context.prisma.spotBlotter.findMany({
          where: {
            OR: [
              {
                senderId: parent.id,
              },
              {
                recipientId: parent.id,
              },
            ],
          },
          orderBy: {
            id: 'asc',
          },
        })
      },
    })
    t.nonNull.int('rank', {
      resolve: async (parent, _, context) => {
        let rank = 0
        const { sessionId } = parent
        let scoreData = {}

        const usersScore = await context.prisma.userScore.findMany({
          where: {
            userSession: {
              sessionId: sessionId,
            },
          },
          include: {
            userSession: true,
            currency: true,
          },
        })
        usersScore.map((v, i) => {
          if (scoreData[v.userSessionId]) {
            scoreData[v.userSessionId] += v.position
          } else {
            scoreData = {
              ...scoreData,
              [v.userSessionId]: v.position,
            }
          }
        })
        let data = []

        for (const [key, value] of Object.entries(scoreData)) {
          data.push({
            id: key,
            value: value,
          })
        }
        data = data.sort((v, v1) => v.value - v1.value)
        for (let index = 0; index < data.length; index++) {
          if (data[index].id == parent.id) {
            return index + 1
          }
        }
        // console.log(data)

        return rank
      },
    })
    t.nonNull.field('position', {
      type: 'Position',
      resolve: async (parent, _, context) => {
        const value = await context.prisma.spotBlotter.findMany({
          where: {
            OR: [
              {
                senderId: parent.id,
              },
              {
                recipientId: parent.id,
              },
            ],
          },
          orderBy: {
            id: 'asc',
          },
        })
        let result = 0
        let avgbuy = 0
        let avgsell = 0
        value.map((v, i) => {
          if (i == 0) {
            result +=
              parent.id == v.senderId
                ? v.action
                  ? v.sell - v.price
                  : v.price - v.buy
                : v.action
                  ? v.price - v.sell
                  : v.price - v.buy
          } else {
            result +=
              parent.id == v.senderId
                ? v.action
                  ? v.sell - avgsell
                  : v.buy - avgbuy
                : v.action
                  ? avgsell - v.sell
                  : avgbuy - v.buy
          }
          if (v.action) {
            avgbuy += parent.id == v.senderId ? v.buy : v.sell
          } else {
            avgsell += parent.id == v.senderId ? v.sell : v.buy
          }
        })
        return {
          value: result,
          transactions: value.length,
        }
      },
    })
  },
})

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
    t.nonNull.list.nonNull.field('sessionCurrency', {
      type: 'SessionCurrency',
      resolve: async (parent, _, context) => {
        const value = await context.prisma.sessionCurrency.findMany({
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
    t.nonNull.list.nonNull.field('sessionMmkRate', {
      type: 'SessionMmkRate',
      resolve: async (parent, _, context) => {
        const value = await context.prisma.mmkLastSessionRate.findMany({
          where: { sessionId: parent.id || undefined },
        })

        return value
      },
    })
    t.nonNull.list.nonNull.field('sessionMarket', {
      type: 'SessionMarket',
      resolve: async (parent, _, context) => {
        const value = await context.prisma.marketSession.findMany({
          where: { sessionId: parent.id || undefined },
        })
        return value
      },
    })
  },
})

const Rate = objectType({
  name: "SpotRate",
  definition(t) {
    t.nonNull.int('id')
    t.float('buy')
    t.float('sell')
    t.int('currencyId')
    t.int('userSessionId')
    t.nonNull.field('currency', {
      type: 'Currency',
      resolve: (parent, _, context) => {
        return context.prisma.currency.findUnique({
          where: { id: parent.currencyId || undefined },
        })
      },
    })
    t.nonNull.field('userSession', {
      type: 'UserSession',
      resolve: (parent, _, context) => {
        return context.prisma.userSession.findUnique({
          where: { id: parent.userSessionId || undefined },
        })
      },
    })
  },
})

const Currency = objectType({
  name: 'Currency',
  definition(t) {
    t.nonNull.int('id')
    t.string('name')
  },
})

const SessionConfig = objectType({
  name: 'SessionConfig',
  definition(t) {
    t.nonNull.int('id')
    t.boolean('pause')
    t.boolean('closed')
  },
})

const SessionCurrency = objectType({
  name: 'SessionCurrency',
  definition(t) {
    t.nonNull.int('id')
    t.nonNull.int('currencyId'), t.nonNull.int('sessionId')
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
    t.nonNull.field('sessionRate', {
      type: 'SessionRate',
      resolve: (parent, _, context) => {
        //console.log(parent)
        return context.prisma.sessionRate.findFirst({
          where: {
            sessionId: parent.sessionId,
            currencyId: parent.currencyId,
          },
          orderBy: {
            id: 'desc',
          },
        })
      },
    })
  },
})

const SessionRate = objectType({
  name: 'SessionRate',
  definition(t) {
    t.nonNull.int('id')
    t.float('rate')
    t.int('state')
    t.int('sessionId')
    t.int('currencyId')
    t.nonNull.field('currency', {
      type: 'Currency',
      resolve: (parent, _, context) => {
        return context.prisma.currency.findUnique({
          where: {
            id: parent.currencyId,
          },
        })
      },
    })
    t.nonNull.field('sessionCurrency', {
      type: 'SessionCurrency',
      resolve: (parent, _, context) => {
        return context.prisma.sessionCurrency.findUnique({
          where: {
            sessionId_currencyId: {
              sessionId: parent.sessionId,
              currencyId: parent.currencyId,
            },
          },
        })
      },
    })
  },
})
const AlfaGraph = objectType({
  name: 'AlfaGraph',
  definition(t) {
    t.nonNull.int('id')
    t.string('title')
  },
})
const Graph = objectType({
  name: 'Graph',
  definition(t) {
    t.nonNull.int('id')
    t.string('title')
    t.int('graphsId')
    t.nonNull.field('session', {
      type: 'Session',
      resolve: (parent, _, context) => {
        return context.prisma.session.findFirst({
          where: { id: parent.sessionId },
        })
      },
    })
    t.nonNull.field('data', {
      type: 'GraphData',
      resolve: async (parent, _, context) => {
        const value = await context.prisma.graph.findFirst({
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
  },
})

const Transaction = objectType({
  name: "SpotTransaction",
  definition(t) {
    t.nonNull.int('id')
    t.field('type', { type: 'Type' })
    t.field('time', { type: 'DateTime' })
    t.int('sessionId')
    t.nonNull.field('sessionRate', {
      type: 'SessionRate',
      resolve: (parent, _, context) => {
        return context.prisma.sessionRate.findUnique({
          where: { id: parent.sessionRateId },
        })
      },
    })
    t.field('directSpot', {
      type: 'DirectSpot',
      resolve: (parent, _, context) => {
        return context.prisma.directSpot.findFirst({
          where: { transactionId: parent.id || undefined },
        })
      },
    })
    t.field('negociateSpot', {
      type: 'NegociateSpot',
      resolve: (parent, _, context) => {
        return context.prisma.negociateSpot.findFirst({
          where: { transactionId: parent.id || undefined },
        })
      },
    })
    t.field('corporate', {
      type: "SpotCorporate",
      resolve: (parent, _, context) => {
        return context.prisma.spotCorporate.findFirst({
          where: { transactionId: parent.id || undefined },
        })
      },
    })
    t.field('offreChat', {
      type: 'OffreChat',
      resolve: (parent, _, context) => {
        return context.prisma.offreChat.findFirst({
          where: { transactionId: parent.id || undefined },
        })
      },
    })
  },
})

const DirectSpot = objectType({
  name: 'DirectSpot',
  definition(t) {
    t.nonNull.int('id')
    t.int('transactionId')
    t.int('recipientId')
    t.int('rateId')
    t.nonNull.field('transaction', {
      type: "SpotTransaction",
      resolve: (parent, _, context) => {
        return context.prisma.spotTransaction.findUnique({
          where: { id: parent.transactionId },
        })
      },
    })
    t.nonNull.field('recipient', {
      type: 'UserSession',
      resolve: (parent, _, context) => {
        return context.prisma.userSession.findUnique({
          where: { id: parent.recipientId },
        })
      },
    })
    t.nonNull.field('rate', {
      type: "SpotRate",
      resolve: (parent, _, context) => {
        return context.prisma.spotRate.findUnique({
          where: { id: parent.rateId },
        })
      },
    })
  },
})

const NegociateSpot = objectType({
  name: 'NegociateSpot',
  definition(t) {
    t.nonNull.int('id')
    t.int('amount')
    t.float('buy')
    t.float('sell')
    t.int('notif')
    t.int('senderId')
    t.int('recipientId')
    t.int('transactionId')
    t.nonNull.field('transaction', {
      type: "SpotTransaction",
      resolve: (parent, _, context) => {
        return context.prisma.spotTransaction.findUnique({
          where: { id: parent.transactionId },
        })
      },
    })
    t.nonNull.field('recipient', {
      type: 'UserSession',
      resolve: (parent, _, context) => {
        return context.prisma.userSession.findUnique({
          where: { id: parent.recipientId },
        })
      },
    })
    t.nonNull.field('sender', {
      type: 'UserSession',
      resolve: (parent, _, context) => {
        return context.prisma.userSession.findUnique({
          where: { id: parent.senderId },
        })
      },
    })
  },
})

const NegociateSpotWithData = objectType({
  name: 'NegociateSpotWithData',
  definition(t) {
    t.field('value', { type: 'NegociateSpot' })
    t.int('type')
  },
})

const CorporateWithData = objectType({
  name: 'CorporateWithData',
  definition(t) {
    t.nonNull.list.field('value', { type: "SpotCorporate" })
    t.int('type')
  },
})
const Corporate = objectType({
  name: "SpotCorporate",
  definition(t) {
    t.nonNull.int('id')
    t.int('amount')
    t.boolean('finished')
    t.int('transactionId')
    t.nonNull.field('transaction', {
      type: "SpotTransaction",
      resolve: (parent, _, context) => {
        return context.prisma.spotTransaction.findUnique({
          where: { id: parent.transactionId },
        })
      },
    })
    t.nonNull.list.nonNull.field('corporateDeals', {
      type: "SpotCorporateDeal",
      resolve: (parent, _, context) => {
        return context.prisma.spotCorporateDeal.findMany({
          where: { corporateId: parent.id },
        })
      },
    })
    t.field('dealWinner', {
      type: "SpotCorporateDeal",
      resolve: async (parent, _, context) => {
        const value = await context.prisma.spotTransaction.findFirst({
          where: {
            id: parent.transactionId,
          },
        })
        if (value.type) {
          return context.prisma.spotCorporateDeal.findFirst({
            where: {
              corporateId: parent.id,
            },
            orderBy: {
              price: 'asc',
            },
          })
        } else {
          return context.prisma.spotCorporateDeal.findFirst({
            where: {
              corporateId: parent.id,
            },
            orderBy: {
              price: 'desc',
            },
          })
        }
      },
    })
  },
})

const CorporateDeal = objectType({
  name: "SpotCorporateDeal",
  definition(t) {
    t.nonNull.int('id')
    t.float('price')
    t.int('dealerId')
    t.int('corporateId')
    t.nonNull.field('corporate', {
      type: "SpotCorporate",
      resolve: (parent, _, context) => {
        return context.prisma.corporate
          .findUnique({
            where: { id: parent.corporateId },
          })
          .corporate()
      },
    })
    t.nonNull.field('dealer', {
      type: 'UserSession',
      resolve: (parent, _, context) => {
        return context.prisma.userSession.findUnique({
          where: { id: parent.dealerId },
        })
      },
    })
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

const MarketRate = objectType({
  name: "SpotMarketRate",
  definition(t) {
    t.nonNull.int('id')
    t.float('buy')
    t.float('sell')
    t.int('currencyId')
    t.int('userSessionId')
    t.int('userId')
    t.int('sessionId')
    t.string('fullname')
    // t.int("email")
    // t.int("baned")
    // t.int("created")
    t.field('lastLogin', { type: 'DateTime' })
    t.string('currencyName')
  },
})

const SpotRank = objectType({
  name: 'SpotRank',
  definition(t) {
    t.nonNull.int('rank')
    t.int('userSessionId')
    t.int('sessionId')
    t.float('staticPnl')
    t.float('dynamicPnl')
    t.float('position')
  },
})

const BestMarketRate = objectType({
  name: "SpotBestMarketRate",
  definition(t) {
    t.nonNull.int('id')
    t.float('buy')
    t.float('sell')
    t.int('currencyId')
    t.int('userSessionId')
    t.int('userId')
    t.int('sessionId')
    t.int('market')
    t.string('fullname')
    // t.int("email")
    // t.int("baned")
    // t.int("created")
    t.boolean('type')
    t.field('lastLogin', { type: 'DateTime' })
    t.string('currencyName')
  },
})

const SpotBlotter = objectType({
  name: 'SpotBlotter',
  definition(t) {
    t.nonNull.int('id')
    t.float('buy')
    t.float('sell')
    t.string('market')
    t.boolean('action')
    t.float('amount')
    t.float('price')
    t.float('dynamicRate')
    t.int('senderId')
    t.int('recipientId')
    t.int('sessionId')
    t.string('fullnameSender')
    t.string('fullnameRecipient')
    t.field('time', { type: 'DateTime' })
    t.string('currency')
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
    t.field('user', { type: 'UserSession' })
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

const UserSessionLogin = objectType({
  name: 'UserSessionLogin',
  definition(t) {
    t.nonNull.string('id')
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

module.exports = {
  User,
  GraphDataTest,
  Count,
  MinMax,
  AlfaGraph,
  GraphCheckPoint,
  CustomSessionItems,
  UserSessionLogin,
  ConfigData,
  ConfigType,
  AdminSession,
  Token,
  UserAdmin,
  Position,
  GraphData,
  SimpleChat,
  NegociateSpotWithData,
  CorporateWithData,
  SpotBlotter,
  BestMarketRate,
  Session,
  AuthPayload,
  SessionConfig,
  Currency,
  Graph,
  News,
  Spread,
  UserSession,
  Rate,
  Type,
  Role,
  Transaction,
  DirectSpot,
  File,
  NegociateSpot,
  Corporate,
  CorporateDeal,
  OffreChat,
  Chat,
  SessionCurrency,
  SessionRate,
  MarketRate,
  Admin,
  AuthAdminPayload,
  // Corporate,
  Forwards,
  Hedgeds,
  Swaps,
  Mmks,
  Tenor,
  AuthPayloadV2,
  SpotRank,
}
