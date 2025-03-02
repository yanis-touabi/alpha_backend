const { objectType } = require('nexus')

// ******************************** SPOT TABLES ********************************

/**
 * Represents a Spot Rate in GraphQL.
 * @typedef {object} SpotRate
 * @property {int} id - The ID of the Spot Rate.
 * @property {float} buy - The buying rate associated with the Spot Rate.
 * @property {float} sell - The selling rate associated with the Spot Rate.
 * @property {int} currencyId - The ID of the associated Currency.
 * @property {int} userTeamId - The ID of the associated User Session.
 * @property {Currency} currency - The Currency associated with the Spot Rate.
 * @property {UserTeam} userTeam - The User Session associated with the Spot Rate.
 */
const Rate = objectType({
  name: 'SpotRate',
  definition(t) {
    t.nonNull.int('id')
    t.float('buy')
    t.float('sell')
    t.int('sessionCurrencyId')
    t.int('userTeamId')
    t.nonNull.list.nonNull.field('deal', {
      type: 'DirectSpot',
      resolve: (parent, _, context) => {
        return context.prisma.directSpot.findMany({
          where: { rateId: parent.id || undefined },
        })
      },
    })
    t.nonNull.field('sessionCurrency', {
      type: 'SessionCurrency',
      resolve: (parent, _, context) => {
        return context.prisma.sessionCurrency.findUnique({
          where: { id: parent.sessionCurrencyId || undefined },
        })
      },
    })
    t.nonNull.field('userTeam', {
      type: 'UserTeamDetails',
      resolve: (parent, _, context) => {
        return context.prisma.userTeamDetails.findUnique({
          where: { id: parent.userTeamId || undefined },
        })
      },
    })
    t.nonNull.list.nonNull.field('bestSpotRate', {
      type: 'BestSpotRate',
      resolve: (parent, _, context) => {
        return context.prisma.bestSpotRate.findMany({
          where: { spotRateId: parent.id || undefined },
        })
      },
    })
  },
})

/**
 * Represents a Spot Transaction in GraphQL.
 * @typedef {object} SpotTransaction
 * @property {int} id - The ID of the Spot Transaction.
 * @property {Type} type - The type of the Spot Transaction.
 * @property {DateTime} time - The timestamp of the Spot Transaction.
 * @property {int} sessionId - The ID of the associated Session.
 * @property {SessionRate} sessionRate - The Session Rate associated with the Spot Transaction.
 * @property {DirectSpot} directSpot - The Direct Spot associated with the Spot Transaction.
 * @property {NegotiateSpot} negotiateSpot - The Negotiate Spot associated with the Spot Transaction.
 * @property {SpotCorporate} corporate - The Spot Corporate associated with the Spot Transaction.
 * @property {OffreChat} offreChat - The Offre Chat associated with the Spot Transaction.
 */
const SpotTransaction = objectType({
  name: 'SpotTransaction',
  definition(t) {
    t.nonNull.int('id')
    t.field('type', { type: 'Type' })
    t.field('time', { type: 'DateTime' })
    t.int('sessionRateId')
    t.int('bestSpotRateAskId')
    t.int('bestSpotRateBidId')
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
    t.field('negotiateSpot', {
      type: 'NegotiateSpot',
      resolve: (parent, _, context) => {
        return context.prisma.negotiateSpot.findFirst({
          where: { transactionId: parent.id || undefined },
        })
      },
    })
    t.field('corporate', {
      type: 'SpotCorporate',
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

/**
 * Represents a Direct Spot in GraphQL.
 * @typedef {object} DirectSpot
 * @property {int} id - The ID of the Direct Spot.
 * @property {int} transactionId - The ID of the associated Spot Transaction.
 * @property {int} recipientId - The ID of the recipient User Session.
 * @property {int} rateId - The ID of the associated Spot Rate.
 * @property {SpotTransaction} transaction - The Spot Transaction associated with the Direct Spot.
 * @property {UserTeam} recipient - The recipient User Session associated with the Direct Spot.
 * @property {SpotRate} rate - The Spot Rate associated with the Direct Spot.
 */
const DirectSpot = objectType({
  name: 'DirectSpot',
  definition(t) {
    t.nonNull.int('id')
    t.int('transactionId')
    t.int('recipientId')
    t.int('rateId')
    t.nonNull.field('transaction', {
      type: 'SpotTransaction',
      resolve: (parent, _, context) => {
        return context.prisma.spotTransaction.findUnique({
          where: { id: parent.transactionId },
        })
      },
    })
    t.nonNull.field('recipient', {
      type: 'UserTeamDetails',
      resolve: (parent, _, context) => {
        return context.prisma.userTeamDetails.findUnique({
          where: { id: parent.recipientId },
        })
      },
    })
    t.nonNull.field('rate', {
      type: 'SpotRate',
      resolve: (parent, _, context) => {
        return context.prisma.spotRate.findUnique({
          where: { id: parent.rateId },
        })
      },
    })
  },
})

/**
 * Represents a Negotiated Spot in GraphQL.
 * @typedef {object} NegotiateSpot
 * @property {int} id - The ID of the Negotiated Spot.
 * @property {int} amount - The amount associated with the Negotiated Spot.
 * @property {float} buy - The buy rate associated with the Negotiated Spot.
 * @property {float} sell - The sell rate associated with the Negotiated Spot.
 * @property {int} notif - The notification associated with the Negotiated Spot.
 * @property {int} senderId - The ID of the sender User Session.
 * @property {int} recipientId - The ID of the recipient User Session.
 * @property {int} transactionId - The ID of the associated Spot Transaction.
 * @property {SpotTransaction} transaction - The Spot Transaction associated with the Negotiated Spot.
 * @property {UserTeam} recipient - The recipient User Session associated with the Negotiated Spot.
 * @property {UserTeam} sender - The sender User Session associated with the Negotiated Spot.
 */
const NegotiateSpot = objectType({
  name: 'NegotiateSpot',
  definition(t) {
    t.nonNull.int('id')
    t.int('amount')
    t.float('buy')
    t.float('sell')
    t.int('notif')
    t.boolean('finished')
    t.int('senderId')
    t.int('senderTeamId')
    t.string('senderTeamName')
    t.int('recipientId')
    t.int('recipientTeamId')
    t.string('recipientTeamName')
    t.int('transactionId')
    t.list.float('pnlStatic')
    t.nonNull.field('transaction', {
      type: 'SpotTransaction',
      resolve: (parent, _, context) => {
        return context.prisma.spotTransaction.findUnique({
          where: { id: parent.transactionId },
        })
      },
    })
    t.nonNull.field('recipient', {
      type: 'UserTeamDetails',
      resolve: (parent, _, context) => {
        return context.prisma.userTeamDetails.findUnique({
          where: { id: parent.recipientId },
        })
      },
    })
    t.nonNull.field('sender', {
      type: 'UserTeamDetails',
      resolve: (parent, _, context) => {
        return context.prisma.userTeamDetails.findUnique({
          where: { id: parent.senderId },
        })
      },
    })
  },
})

const NegotiateSpotWithData = objectType({
  name: 'NegotiateSpotWithData',
  definition(t) {
    t.field('value', { type: 'NegotiateSpot' })
    t.int('type')
  },
})

/**
 * Represents a Corporate Spot Transaction in GraphQL.
 * @typedef {object} Corporate
 * @property {int} id - The ID of the Corporate Spot Transaction.
 * @property {int} amount - The amount associated with the Corporate Spot Transaction.
 * @property {boolean} finished - Indicates if the Corporate Spot Transaction is finished.
 * @property {int} transactionId - The ID of the associated Spot Transaction.
 * @property {SpotTransaction} transaction - The Spot Transaction associated with the Corporate Spot Transaction.
 * @property {SpotCorporateDeal[]} corporateDeals - The list of Spot Corporate Deals associated with the Corporate Spot Transaction.
 * @property {SpotCorporateDeal} dealWinner - The winning Spot Corporate Deal associated with the Corporate Spot Transaction.
 */
const Corporate = objectType({
  name: 'SpotCorporate',
  definition(t) {
    t.nonNull.int('id')
    t.int('amount')
    t.boolean('finished')
    t.int('transactionId')
    t.list.float('pnlStatic')
    t.nonNull.field('transaction', {
      type: 'SpotTransaction',
      resolve: (parent, _, context) => {
        return context.prisma.spotTransaction.findUnique({
          where: { id: parent.transactionId },
        })
      },
    })
    t.nonNull.list.nonNull.field('corporateDeals', {
      type: 'SpotCorporateDeal',
      resolve: (parent, _, context) => {
        return context.prisma.spotCorporateDeal.findMany({
          where: { corporateId: parent.id },
        })
      },
    })
    t.field('dealWinner', {
      type: 'SpotCorporateDeal',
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

const CorporateWithData = objectType({
  name: 'CorporateWithData',
  definition(t) {
    t.nonNull.list.field('value', { type: 'SpotCorporate' })
    t.int('type')
  },
})

/**
 * Represents a Spot Corporate Deal in GraphQL.
 * @typedef {object} CorporateDeal
 * @property {int} id - The ID of the Spot Corporate Deal.
 * @property {float} price - The price associated with the Spot Corporate Deal.
 * @property {int} dealerId - The ID of the associated User Session (dealer).
 * @property {int} corporateId - The ID of the associated Spot Corporate transaction.
 * @property {SpotCorporate} corporate - The Spot Corporate transaction associated with the Spot Corporate Deal.
 * @property {UserTeam} dealer - The User Session (dealer) associated with the Spot Corporate Deal.
 */
const CorporateDeal = objectType({
  name: 'SpotCorporateDeal',
  definition(t) {
    t.nonNull.int('id')
    t.float('price')
    t.int('dealerId')
    t.int('corporateId')
    t.nonNull.field('corporate', {
      type: 'SpotCorporate',
      resolve: (parent, _, context) => {
        return context.prisma.corporate
          .findUnique({
            where: { id: parent.corporateId },
          })
          .corporate()
      },
    })
    t.nonNull.field('dealer', {
      type: 'UserTeamDetails',
      resolve: (parent, _, context) => {
        return context.prisma.userTeamDetails.findUnique({
          where: { id: parent.dealerId },
        })
      },
    })
  },
})

/**
 * Represents the Best Spot Rate in GraphQL.
 * @typedef {object} BestSpotRate
 * @property {number} id - The unique identifier for the Best Spot Rate.
 * @property {boolean} type - The type of the Best Spot Rate.
 * @property {number} spotRateId - The ID of the associated Spot Rate.
 * @property {SpotRate} rate - The associated Spot Rate.
 * @property {SpotTransaction[]} transactionsAsk - The list of Spot Transactions for asking.
 * @property {SpotTransaction[]} transactionsBid - The list of Spot Transactions for bidding.
 */
const BestSpotRate = objectType({
  name: 'BestSpotRate',
  definition(t) {
    t.nonNull.int('id')
    t.boolean('type')
    t.nonNull.int('spotRateId')
    t.field('rate', {
      type: 'SpotRate',
      resolve: (parent, _, context) => {
        return context.prisma.spotRate.findUnique({
          where: { id: parent.spotRateId || undefined },
        })
      },
    })
    t.list.field('transactionsAsk', {
      type: 'SpotTransaction',
      resolve: (parent, _, context) => {
        return context.prisma.spotTransaction.findMany({
          where: {
            AND: [
              { bestSpotRateAskId: parent.id || undefined },
              { type: true }, // Assuming 'true' indicates asking transactions
            ],
          },
        })
      },
    })
    t.list.field('transactionsBid', {
      type: 'SpotTransaction',
      resolve: (parent, _, context) => {
        return context.prisma.spotTransaction.findMany({
          where: {
            AND: [
              { bestSpotRateBidId: parent.id || undefined },
              { type: false }, // Assuming 'false' indicates bidding transactions
            ],
          },
        })
      },
    })
  },
})

// ******************************** SPOT VIEWS ********************************

/**
 * Represents Spot Best Rate History in GraphQL.
 * @typedef {object} SpotBestRateHistory
 * @property {int} id - The ID of the Spot Best Rate History.
 * @property {int} rateId - The ID of the related rate.
 * @property {float} sell - The sell rate associated with the Spot Best Rate History.
 * @property {float} buy - The buy rate associated with the Spot Best Rate History.
 * @property {int} currencyId - The ID of the associated Currency.
 * @property {int} userTeamId - The ID of the associated User Session.
 * @property {boolean} type - The type of the Spot Best Rate History.
 * @property {Rate} rate - The related rate.
 * @property {Currency} currency - The associated Currency.
 * @property {UserTeam} userTeam - The associated User Session.
 */
const SpotBestRateHistory = objectType({
  name: 'SpotBestRateHistory',
  definition(t) {
    t.int('id')
    t.int('rateId')
    t.float('sell')
    t.float('buy')
    t.int('sessionCurrencyId')
    t.int('currencyId')
    t.int('baseCurrencyId')
    t.string('currencyName')
    t.string('baseCurrencyName')
    t.int('userTeamId')
    t.int('teamId')
    t.string('name')
    t.boolean('type')
    t.field('rate', {
      type: 'SpotRate',
      resolve: (parent, _, context) => {
        return context.prisma.rate.findUnique({
          where: { id: parent.rateId },
        })
      },
    })
    t.field('sessionCurrency', {
      type: 'SessionCurrency',
      resolve: (parent, _, context) => {
        return context.prisma.currency.findUnique({
          where: { id: parent.sessionCurrencyId },
        })
      },
    })
    t.field('currency', {
      type: 'Currency',
      resolve: (parent, _, context) => {
        return context.prisma.currency.findUnique({
          where: { id: parent.currencyId },
        })
      },
    })
    t.field('baseCurrency', {
      type: 'Currency',
      resolve: (parent, _, context) => {
        return context.prisma.currency.findUnique({
          where: { id: parent.baseCurrencyId },
        })
      },
    })
    t.field('userTeam', {
      type: 'UserTeamDetails',
      resolve: (parent, _, context) => {
        return context.prisma.userTeamDetails.findUnique({
          where: { id: parent.userTeamId },
        })
      },
    })
  },
})

/**
 * Represents Market Rate in GraphQL.
 * @typedef {object} SpotMarketRate
 * @property {int} id - The ID of the Market Rate.
 * @property {float} buy - The buy rate associated with the Market Rate.
 * @property {float} sell - The sell rate associated with the Market Rate.
 * @property {int} sessionCurrencyId - The ID of the associated Session Currency.
 * @property {int} currencyId - The ID of the associated Currency.
 * @property {int} baseCurrencyId - The ID of the associated Base Currency.
 * @property {int} userTeamId - The ID of the associated User Session.
 * @property {int} teamId - The ID of the associated Team.
 * @property {string} name - The name of the associated User.
 * @property {int} userId - The ID of the associated User.
 * @property {int} sessionId - The ID of the associated Session.
 * @property {string} fullname - The full name of the associated User.
 * @property {boolean} type - The type of the associated User.
 * @property {DateTime} lastLogin - The last login timestamp of the associated User.
 * @property {string} currencyName - The name of the associated Currency.
 * @property {string} baseCurrencyName - The name of the associated Base Currency.
 * @property {Currency} currency - The associated Currency.
 * @property {Currency} baseCurrency - The associated Base Currency.
 */
const MarketRate = objectType({
  name: 'SpotMarketRate',
  definition(t) {
    t.nonNull.int('id')
    t.float('buy')
    t.float('sell')
    t.int('sessionCurrencyId')
    t.int('currencyId')
    t.int('baseCurrencyId')
    t.int('userTeamId')
    t.int('teamId')
    t.string('name')
    t.int('userId')
    t.int('sessionId')
    t.string('fullname')
    t.boolean('type')
    // t.int("email")
    // t.int("baned")
    // t.int("created")
    t.field('lastLogin', { type: 'DateTime' })
    t.string('currencyName')
    t.string('baseCurrencyName')
    t.int('position')
    t.field('team', {
      type: 'Team',
      resolve: (parent, _, context) => {
        return context.prisma.team.findUnique({
          where: { id: parent.teamId },
        })
      },
    })
    t.field('currency', {
      type: 'Currency',
      resolve: (parent, _, context) => {
        return context.prisma.currency.findUnique({
          where: { id: parent.currencyId },
        })
      },
    })
    t.field('baseCurrency', {
      type: 'Currency',
      resolve: (parent, _, context) => {
        return context.prisma.currency.findUnique({
          where: { id: parent.baseCurrencyId },
        })
      },
    })
  },
})
/**
 * Represents Spot Last Quotation in GraphQL.
 * @typedef {object} SpotLastQuotation
 * @property {int} id - The ID of the Spot Last Quotation.
 * @property {float} buy - The buy rate associated with the Spot Last Quotation.
 * @property {float} sell - The sell rate associated with the Spot Last Quotation.
 * @property {int} currencyId - The ID of the associated Currency.
 * @property {int} userTeamId - The ID of the associated User Session.
 * @property {int} userId - The ID of the associated User.
 * @property {string} fullname - The full name associated with the User.
 * @property {string} email - The email associated with the User.
 * @property {boolean} baned - The baned status associated with the User.
 * @property {DateTime} created - The creation timestamp associated with the Spot Last Quotation.
 * @property {DateTime} lastLogin - The last login timestamp associated with the User.
 * @property {string} currencyName - The name of the associated Currency.
 * @property {int} sessionId - The ID of the associated Session.
 * @property {Currency} currency - The associated Currency.
 * @property {UserTeam} userTeam - The associated User Session.
 * @property {User} user - The associated User.
 */
const SpotLastQuotation = objectType({
  name: 'SpotLastQuotation',
  definition(t) {
    t.int('id')
    t.float('buy')
    t.float('sell')
    t.int('sessionCurrencyId')
    t.int('currencyId')
    t.int('baseCurrencyId')
    t.int('userTeamId')
    t.int('teamId')
    t.string('name')
    t.int('userId')
    t.string('fullname')
    t.string('email')
    t.boolean('baned')
    t.field('created', { type: 'DateTime' })
    t.nonNull.field('lastLogin', { type: 'DateTime' })
    t.string('currencyName')
    t.string('baseCurrencyName')
    t.int('sessionId')
    t.field('sessionCurrency', {
      type: 'SessionCurrency',
      resolve: (parent, _, context) => {
        return context.prisma.sessionCurrency.findUnique({
          where: { id: parent.sessionCurrencyId },
        })
      },
    })
    t.field('currency', {
      type: 'Currency',
      resolve: (parent, _, context) => {
        return context.prisma.currency.findUnique({
          where: { id: parent.currencyId },
        })
      },
    })
    t.field('baseCurrency', {
      type: 'Currency',
      resolve: (parent, _, context) => {
        return context.prisma.currency.findUnique({
          where: { id: parent.baseCurrencyId },
        })
      },
    })
    t.field('userTeam', {
      type: 'UserTeamDetails',
      resolve: (parent, _, context) => {
        return context.prisma.userTeamDetails.findUnique({
          where: { id: parent.userTeamId },
        })
      },
    })
    t.field('user', {
      type: 'User',
      resolve: (parent, _, context) => {
        return context.prisma.user.findUnique({
          where: { id: parent.userId },
        })
      },
    })
  },
})

/**
 * Represents Spot Active Market Rate in GraphQL.
 * @typedef {object} SpotActiveMarketRate
 * @property {int} id - The ID of the Spot Active Market Rate.
 * @property {float} buy - The buy rate associated with the Spot Active Market Rate.
 * @property {float} sell - The sell rate associated with the Spot Active Market Rate.
 * @property {int} currencyId - The ID of the associated Currency.
 * @property {int} userTeamId - The ID of the associated User Session.
 * @property {int} userId - The ID of the associated User.
 * @property {string} fullname - The full name associated with the User.
 * @property {string} email - The email associated with the User.
 * @property {boolean} baned - The baned status associated with the User.
 * @property {DateTime} created - The creation timestamp associated with the Spot Active Market Rate.
 * @property {DateTime} lastLogin - The last login timestamp associated with the User.
 * @property {string} currencyName - The name of the associated Currency.
 * @property {int} sessionId - The ID of the associated Session.
 * @property {Currency} currency - The associated Currency.
 * @property {UserTeam} userTeam - The associated User Session.
 * @property {User} user - The associated User.
 */
const SpotActiveMarketRate = objectType({
  name: 'SpotActiveMarketRate',
  definition(t) {
    t.int('id')
    t.float('buy')
    t.float('sell')
    t.int('sessionCurrencyId')
    t.int('currencyId')
    t.int('baseCurrencyId')
    t.string('currencyName')
    t.string('baseCurrencyName')
    t.int('userTeamId')
    t.int('userId')
    t.string('fullname')
    t.string('email')
    t.boolean('baned')
    t.field('created', { type: 'DateTime' })
    t.nonNull.field('lastLogin', { type: 'DateTime' })
    t.string('currencyName')
    t.int('sessionId')
    t.field('sessionCurrency', {
      type: 'SessionCurrency',
      resolve: (parent, _, context) => {
        return context.prisma.currency.findUnique({
          where: { id: parent.sessionCurrencyId },
        })
      },
    })
    t.field('currency', {
      type: 'Currency',
      resolve: (parent, _, context) => {
        return context.prisma.currency.findUnique({
          where: { id: parent.currencyId },
        })
      },
    })
    t.field('baseCurrency', {
      type: 'Currency',
      resolve: (parent, _, context) => {
        return context.prisma.currency.findUnique({
          where: { id: parent.baseCurrencyId },
        })
      },
    })
    t.field('userTeam', {
      type: 'UserTeamDetails',
      resolve: (parent, _, context) => {
        return context.prisma.userTeamDetails.findUnique({
          where: { id: parent.userTeamId },
        })
      },
    })
    t.field('user', {
      type: 'User',
      resolve: (parent, _, context) => {
        return context.prisma.user.findUnique({
          where: { id: parent.userId },
        })
      },
    })
  },
})

/**
 * Represents Spot Transaction Rate in GraphQL.
 * @typedef {object} SpotTransactionRate
 * @property {int} id - The ID of the Spot Transaction Rate.
 * @property {float} buy - The buy rate associated with the Spot Transaction Rate.
 * @property {float} sell - The sell rate associated with the Spot Transaction Rate.
 * @property {float} dynamicRate - The dynamic rate associated with the Spot Transaction Rate.
 * @property {boolean} type - The type of transaction.
 * @property {DateTime} time - The timestamp of the Spot Transaction Rate.
 * @property {int} sessionRateId - The ID of the associated Session Rate.
 * @property {int} bestSpotRateAskId - The ID of the best Spot Rate for asking.
 * @property {int} bestSpotRateBidId - The ID of the best Spot Rate for bidding.
 */
const SpotTransactionRate = objectType({
  name: 'SpotTransactionRate',
  definition(t) {
    t.int('id')
    t.float('buy')
    t.float('sell')
    t.float('dynamicRate')
    t.boolean('type')
    t.field('time', { type: 'DateTime' })
    t.int('sessionRateId')
    t.int('bestSpotRateAskId')
    t.int('bestSpotRateBidId')
  },
})

/**
 * Represents Spot Best Market Rate in GraphQL.
 * @typedef {object} SpotBestMarketRate
 * @property {int} id - The ID of the Spot Best Market Rate.
 * @property {float} buy - The buy rate associated with the Spot Best Market Rate.
 * @property {float} sell - The sell rate associated with the Spot Best Market Rate.
 * @property {int} sessionCurrencyId - The ID of the associated Session Currency.
 * @property {int} currencyId - The ID of the associated Currency.
 * @property {int} baseCurrencyId - The ID of the associated Base Currency.
 * @property {string} currencyName - The name of the associated Currency.
 * @property {string} baseCurrencyName - The name of the associated Base Currency.
 * @property {int} userTeamId - The ID of the associated User Session.
 * @property {int} teamId - The ID of the associated Team.
 * @property {string} name - The name of the associated Team.
 * @property {int} userId - The ID of the associated User.
 * @property {int} sessionId - The ID of the associated Session.
 * @property {int} market - The market of the associated Session.
 * @property {string} fullname - The full name of the associated User.
 * @property {int} market - The market of the associated Session.
 * @property {boolean} type - The type of the associated Session.
 * @property {DateTime} lastLogin - The last login timestamp of the associated User.
 * @property {string} currencyName - The name of the associated Currency.
 */
const BestMarketRate = objectType({
  name: 'SpotBestMarketRate',
  definition(t) {
    t.int('id')
    t.float('buy')
    t.float('sell')
    t.int('sessionCurrencyId')
    t.int('currencyId')
    t.int('baseCurrencyId')
    t.string('currencyName')
    t.string('baseCurrencyName')
    t.int('userTeamId')
    t.int('teamId')
    t.string('name')
    t.int('userId')
    t.int('sessionId')
    t.int('market')
    t.string('fullname')
    t.int('market')
    // t.int("email")
    // t.int("baned")
    // t.int("created")
    t.boolean('type')
    t.field('lastLogin', { type: 'DateTime' })
    t.string('currencyName')
  },
})

/**
 * Represents Spot Real Best Market in GraphQL.
 * @typedef {object} SpotRealBestMarket
 * @property {int} id - The ID of the Spot Real Best Market.
 * @property {float} buy - The buy rate associated with the Spot Real Best Market.
 * @property {float} sell - The sell rate associated with the Spot Real Best Market.
 * @property {int} currencyId - The ID of the associated Currency.
 * @property {int} userTeamId - The ID of the associated User Session.
 * @property {int} sessionId - The ID of the associated Session.
 * @property {int} userId - The ID of the associated User.
 * @property {string} fullname - The full name associated with the User.
 * @property {string} email - The email associated with the User.
 * @property {boolean} baned - The baned status associated with the User.
 * @property {DateTime} created - The creation timestamp associated with the Spot Real Best Market.
 * @property {DateTime} lastLogin - The last login timestamp associated with the User.
 * @property {string} currencyName - The name of the associated Currency.
 * @property {boolean} type - The type of market.
 */
const SpotRealBestMarket = objectType({
  name: 'SpotRealBestMarket',
  definition(t) {
    t.int('id')
    t.float('buy')
    t.float('sell')
    t.int('sessionCurrencyId')
    t.int('currencyId')
    t.int('baseCurrencyId')
    t.string('currencyName')
    t.string('baseCurrencyName')
    t.int('userTeamId')
    t.int('sessionId')
    t.int('userId')
    t.string('fullname')
    t.string('email')
    t.boolean('baned')
    t.field('created', { type: 'DateTime' })
    t.field('lastLogin', { type: 'DateTime' })
    t.boolean('type')
  },
})

/**
 * Represents Spot Blotter in GraphQL.
 * @typedef {object} SpotBlotter
 * @property {int} id - The ID of the Spot Blotter entry.
 * @property {float} buy - The buy rate associated with the Spot Blotter.
 * @property {float} sell - The sell rate associated with the Spot Blotter.
 * @property {string} market - The market associated with the Spot Blotter.
 * @property {boolean} action - The action associated with the Spot Blotter.
 * @property {int} amount - The amount associated with the Spot Blotter.
 * @property {float} price - The price associated with the Spot Blotter.
 * @property {float} dynamicRate - The dynamic rate associated with the Spot Blotter.
 * @property {int} senderId - The ID of the sender associated with the Spot Blotter.
 * @property {int} recipientId - The ID of the recipient associated with the Spot Blotter.
 * @property {string} sessionId - The session ID associated with the Spot Blotter.
 * @property {string} fullnameSender - The full name of the sender associated with the Spot Blotter.
 * @property {string} fullnameRecipient - The full name of the recipient associated with the Spot Blotter.
 * @property {DateTime} time - The timestamp associated with the Spot Blotter.
 * @property {string} currency - The currency associated with the Spot Blotter.
 */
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
    t.int('senderTeamId')
    t.int('recipientId')
    t.int('recipientTeamId')
    t.string('recipientTeamName')
    t.int('senderTeamId')
    t.string('senderTeamName')
    t.int('sessionId')
    t.int('sessionCurrencyId')
    t.int('currencyId')
    t.int('baseCurrencyId')
    t.string('currency')
    t.string('baseCurrency')
    t.string('fullnameSender')
    t.string('fullnameRecipient')
    t.field('time', { type: 'DateTime' })
    t.string('currency')
    t.list.float('pnlStatic')
  },
})

/**
 * Represents Spot Best Dealers in GraphQL.
 * @typedef {object} SpotBestDealers
 * @property {int} id - The ID of the Spot Best Dealers entry.
 * @property {int} amount - The amount associated with the Spot Best Dealers.
 * @property {boolean} finished - The status indicating if the transaction is finished.
 * @property {int} transactionId - The ID of the transaction associated with the Spot Best Dealers.
 * @property {float} price - The price associated with the Spot Best Dealers.
 * @property {int} dealerId - The ID of the dealer associated with the Spot Best Dealers.
 * @property {DateTime} time - The timestamp associated with the Spot Best Dealers.
 * @property {int} sessionRateId - The ID of the session rate associated with the Spot Best Dealers.
 * @property {boolean} type - The type of transaction.
 */
const SpotBestDealers = objectType({
  name: 'SpotBestDealers',
  definition(t) {
    t.int('id')
    t.int('amount')
    t.boolean('finished')
    t.float('price')
    t.boolean('type')
    t.int('dealerId')
    t.int('teamId')
    t.string('teamName')
    t.int('sessionId')
    t.int('sessionCurrencyId')
    t.int('currencyId')
    t.int('baseCurrencyId')
    t.string('currencyName')
    t.string('baseCurrencyName')
    t.int('transactionId')
    t.int('sessionRateId')
    t.field('time', { type: 'DateTime' })
    t.field('sessionCurrency', {
      type: 'SessionCurrency',
      resolve: (parent, _, context) => {
        return context.prisma.currency.findUnique({
          where: { id: parent.sessionCurrencyId },
        })
      },
    })
    t.field('currency', {
      type: 'Currency',
      resolve: (parent, _, context) => {
        return context.prisma.currency.findUnique({
          where: { id: parent.currencyId },
        })
      },
    })
    t.field('baseCurrency', {
      type: 'Currency',
      resolve: (parent, _, context) => {
        return context.prisma.currency.findUnique({
          where: { id: parent.baseCurrencyId },
        })
      },
    })
  },
})

/**
 * Represents Spot Rank in GraphQL.
 * @typedef {object} SpotRank
 * @property {int} rank - The rank associated with the Spot.
 * @property {int} userTeamId - The ID of the user session associated with the Spot.
 * @property {int} sessionId - The ID of the session associated with the Spot.
 * @property {float} staticPnl - The static PnL (Profit and Loss) associated with the Spot.
 * @property {float} dynamicPnl - The dynamic PnL (Profit and Loss) associated with the Spot.
 * @property {float} position - The position associated with the Spot.
 */
const SpotRank = objectType({
  name: 'SpotRank',
  definition(t) {
    t.nonNull.int('rank')
    t.int('userTeamId')
    t.int('sessionId')
    t.float('staticPnl')
    t.float('dynamicPnl')
    t.float('position')
    t.int('teamId')
    t.field('userTeam', {
      type: 'UserTeamDetails',
      resolve: async (parent, _, context) => {
        const userTeamDetails = await context.prisma.userTeamDetails.findFirst({
          where: { id: parent.userTeamId },
        })

        if (!userTeamDetails) {
          // Handle case when no user team details are found
          return null // or throw new Error("No UserTeamDetails found");
        }

        return userTeamDetails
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
  },
})

/**
 * Represents Spot Central Rate in GraphQL.
 * @typedef {object} SpotCentralRate
 * @property {float} buy - The buy rate associated with the Spot Central Rate.
 * @property {float} sell - The sell rate associated with the Spot Central Rate.
 * @property {int} sessionId - The ID of the associated Session.
 * @property {int} sessionCurrencyId - The ID of the associated Session Currency.
 * @property {int} baseCurrencyId - The ID of the associated Base Currency.
 * @property {int} currencyId - The ID of the associated Currency.
 * @property {int} state - The state of the Spot Central Rate.
 */
const SpotCentralRate = objectType({
  name: 'SpotCentralRate',
  definition(t) {
    t.float('buy')
    t.float('sell')
    t.int('sessionId')
    t.int('sessionCurrencyId')
    t.int('baseCurrencyId')
    t.int('currencyId')
    t.int('state')
  },
})

/**
 * Represents a Spot Position in GraphQL.
 * @typedef {object} SpotPosition
 * @property {int} id - The unique identifier for the Spot Position.
 * @property {int} userTeamId - The ID of the associated User Team.
 * @property {int} teamId - The ID of the associated Team.
 * @property {string} name - The name associated with the Spot Position.
 * @property {int} sessionId - The ID of the associated Session.
 * @property {int} sessionCurrencyId - The ID of the associated Session Currency.
 * @property {int} currencyId - The ID of the associated Currency.
 * @property {int} baseCurrencyId - The ID of the associated Base Currency.
 * @property {string} currencyName - The name associated with the Currency.
 * @property {string} baseCurrencyName - The name associated with the Base Currency.
 * @property {float} staticPnl - The static profit/loss associated with the Spot Position.
 * @property {float} dynamicPnl - The dynamic profit/loss associated with the Spot Position.
 * @property {float} position - The overall position associated with the Spot Position.
 * @property {float} avgSell - The average sell rate associated with the Spot Position.
 * @property {float} avgBuy - The average buy rate associated with the Spot Position.
 * @property {Currency} currency - The associated Currency.
 */
const SpotPosition = objectType({
  name: 'SpotPosition',
  definition(t) {
    t.nonNull.int('id')
    t.int('userTeamId')
    t.int('teamId')
    t.string('name')
    t.int('sessionId')
    t.int('sessionCurrencyId')
    t.int('currencyId')
    t.int('baseCurrencyId')
    t.string('currencyName')
    t.string('baseCurrencyName')
    t.float('staticPnl')
    t.float('dynamicPnl')
    t.float('position')
    t.float('avgSell')
    t.float('avgBuy')
    t.field('currency', {
      type: 'Currency',
      resolve: (parent, _, context) => {
        return context.prisma.currency.findUnique({
          where: { id: parent.currencyId },
        })
      },
    })
  },
})

/**
 * Represents the last Spot Rate in the system.
 * @typedef {object} SpotLastSessionRate
 * @property {int} id - The unique identifier for the last Spot Rate.
 * @property {int} rate - The rate associated with the last Spot Rate.
 * @property {int} state - The state of the last Spot Rate.
 * @property {int} sessionId - The ID of the associated Session.
 * @property {int} sessionCurrencyId - The ID of the associated Session Currency.
 * @property {int} currencyId - The ID of the associated Currency.
 * @property {int} baseCurrencyId - The ID of the associated Base Currency.
 * @property {string} currencyName - The name associated with the Currency.
 * @property {string} baseCurrencyName - The name associated with the Base Currency.
 * @property {Currency} currency - The associated Currency.
 * @property {Currency} baseCurrency - The associated Base Currency.
 */
const SpotLastSessionRate = objectType({
  name: 'SpotLastSessionRate',
  definition(t) {
    t.nonNull.int('id')
    t.float('rate')
    t.int('state')
    t.int('sessionId')
    t.int('sessionCurrencyId')
    t.int('currencyId')
    t.int('baseCurrencyId')
    t.string('currencyName')
    t.string('baseCurrencyName')
    t.field('currency', {
      type: 'Currency',
      resolve: (parent, _, context) => {
        return context.prisma.currency.findUnique({
          where: { id: parent.currencyId },
        })
      },
    })
    t.field('baseCurrency', {
      type: 'Currency',
      resolve: (parent, _, context) => {
        return context.prisma.currency.findUnique({
          where: { id: parent.baseCurrencyId },
        })
      },
    })
  },
})

/**
 * Represents a User's score in the Spot Market.
 * @typedef {object} SpotUserScore
 * @property {int} id - The ID of the User's score.
 * @property {float} avgBuy - The average buy rate of the User.
 * @property {float} avgSell - The average sell rate of the User.
 * @property {float} staticPnl - The static P&L of the User.
 * @property {float} buyCount - The number of buy transactions of the User.
 * @property {float} sellCount - The number of sell transactions of the User.
 * @property {int} amount - The total amount of the User's transactions.
 * @property {int} sessionCurrencyId - The ID of the associated Session Currency.
 * @property {int} userTeamId - The ID of the associated User Team.
 * @property {SessionCurrency} sessionCurrency - The associated Session Currency.
 * @property {UserTeamDetails} userTeam - The associated User Team.
 */
const SpotUserScore = objectType({
  name: 'SpotUserScore',
  definition(t) {
    t.nonNull.int('id')
    t.float('avgBuy')
    t.float('avgSell')
    t.float('staticPnl')
    t.float('buyCount')
    t.float('sellCount')
    t.int('amount')
    t.int('sessionCurrencyId')
    t.int('userTeamId')

    t.field('sessionCurrency', {
      type: 'SessionCurrency',
      resolve: (parent, _, context) => {
        return context.prisma.sessionCurrency.findUnique({
          where: { id: parent.sessionCurrencyId },
        })
      },
    })

    t.field('userTeam', {
      type: 'UserTeamDetails',
      resolve: (parent, _, context) => {
        return context.prisma.userTeamDetails.findUnique({
          where: { id: parent.userTeamId },
        })
      },
    })
  },
})

/**
 * Represents a Spot User Score View in GraphQL.
 * @typedef {object} SpotUserScoreView
 * @property {int} id - The ID of the Spot User Score View.
 * @property {float} avgBuy - The average buy price of the User.
 * @property {float} avgSell - The average sell price of the User.
 * @property {float} staticPnl - The static profit and loss of the User.
 * @property {float} buyCount - The number of buy transactions of the User.
 * @property {float} sellCount - The number of sell transactions of the User.
 * @property {int} amount - The total amount of the User's transactions.
 * @property {int} currencyId - The ID of the associated Currency.
 * @property {int} userTeamId - The ID of the associated User Team.
 * @property {Currency} currency - The associated Currency.
 * @property {UserTeamDetails} userTeam - The associated User Team.
 */
const SpotUserScoreView = objectType({
  name: 'SpotUserScoreView',
  definition(t) {
    t.int('id')
    t.float('avgBuy')
    t.float('avgSell')
    t.float('staticPnl')
    t.float('buyCount')
    t.float('sellCount')
    t.int('amount')
    t.int('currencyId')
    t.int('sessionCurrencyId')
    t.int('baseCurrencyId')
    t.int('userTeamId')

    t.field('currency', {
      type: 'Currency',
      resolve: (parent, _, context) => {
        return context.prisma.currency.findUnique({
          where: { id: parent.currencyId },
        })
      },
    })

    t.field('userTeam', {
      type: 'UserTeamDetails',
      resolve: (parent, _, context) => {
        return context.prisma.userTeamDetails.findUnique({
          where: { id: parent.userTeamId },
        })
      },
    })
  },
})

/**
 * Represents an Admin Spot Transaction in GraphQL.
 * @typedef {object} AdminSpotTransaction
 * @property {int} id - The ID of the Admin Spot Transaction.
 * @property {int} transactionId - The ID of the associated Spot Transaction.
 * @property {float} amount - The amount of the Admin Spot Transaction.
 * @property {float} price - The price of the Admin Spot Transaction.
 * @property {int} adminId - The ID of the associated Admin.
 * @property {int} userRateId - The ID of the associated Spot User Rate.
 * @property {DateTime} time - The time of the Admin Spot Transaction.
 * @property {SpotTransaction} spotTransaction - The associated Spot Transaction.
 */
const AdminSpotTransaction = objectType({
  name: 'AdminSpotTransaction',
  definition(t) {
    t.nonNull.int('id')
    t.int('transactionId')
    t.float('amount')
    t.float('price')
    t.int('adminId')
    t.int('userRateId')
    t.field('time', { type: 'DateTime' })

    t.nonNull.field('spotTransaction', {
      type: 'SpotTransaction',
      resolve: (parent, _, context) => {
        return context.prisma.spotTransaction.findUnique({
          where: { id: parent.transactionId },
        })
      },
    })
    t.nonNull.field('spotUserRate', {
      type: 'SpotRate',
      resolve: (parent, _, context) => {
        return context.prisma.spotRate.findUnique({
          where: { id: parent.spotUserRateId },
        })
      },
    })

    t.nonNull.field('admin', {
      type: 'Admin',
      resolve: (parent, _, context) => {
        return context.prisma.admin.findUnique({
          where: { id: parent.adminId },
        })
      },
    })
  },
})

/**
 * Represents General Spot Quotation in GraphQL.
 * @typedef {object} GeneralSpotQuotation
 * @property {int} id - The ID of the General Spot Quotation.
 * @property {float} buy - The buy rate associated with the General Spot Quotation.
 * @property {float} sell - The sell rate associated with the General Spot Quotation.
 * @property {int} userTeamId - The ID of the associated User Team.
 * @property {int} teamId - The ID of the associated Team.
 * @property {string} name - The name of the associated Team.
 * @property {int} sessionCurrencyId - The ID of the associated Session Currency.
 * @property {int} currencyId - The ID of the associated Currency.
 * @property {int} baseCurrencyId - The ID of the associated Base Currency.
 * @property {string} currencyName - The name of the associated Currency.
 * @property {string} baseCurrencyName - The name of the associated Base Currency.
 * @property {int} userId - The ID of the associated User.
 * @property {string} fullname - The full name associated with the User.
 * @property {string} email - The email associated with the User.
 * @property {boolean} baned - The baned status associated with the User.
 * @property {DateTime} lastLogin - The last login timestamp associated with the User.
 * @property {DateTime} created - The creation timestamp associated with the General Spot Quotation.
 * @property {int} sessionId - The ID of the associated Session.
 * @property {DateTime} date - The date associated with the General Spot Quotation.
 */
const GeneralSpotQuotation = objectType({
  name: 'GeneralSpotQuotation',
  definition(t) {
    t.nonNull.int('id')
    t.float('buy')
    t.float('sell')
    t.int('userTeamId')
    t.int('teamId')
    t.string('name')
    t.int('sessionCurrencyId')
    t.int('currencyId')
    t.int('baseCurrencyId')
    t.string('currencyName')
    t.string('baseCurrencyName')
    t.int('userId')
    t.string('fullname')
    t.string('email')
    t.boolean('baned')
    t.field('lastLogin', { type: 'DateTime' })
    t.field('created', { type: 'DateTime' })
    t.int('sessionId')
    t.field('date', { type: 'DateTime' })
  },
})

module.exports = {
  // Tables
  Rate,
  SpotTransaction,
  DirectSpot,
  NegotiateSpot,
  NegotiateSpotWithData,
  Corporate,
  CorporateDeal,
  CorporateWithData,
  BestSpotRate,
  // Views
  SpotPosition,
  SpotBestRateHistory,
  MarketRate,
  SpotLastQuotation,
  SpotActiveMarketRate,
  SpotTransactionRate,
  BestMarketRate,
  SpotRealBestMarket,
  SpotBlotter,
  SpotBestDealers,
  SpotRank,
  SpotLastSessionRate,
  SpotUserScore,
  SpotUserScoreView,
  AdminSpotTransaction,
  SpotCentralRate,
  GeneralSpotQuotation,
}
