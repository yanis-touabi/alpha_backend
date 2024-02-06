const { objectType } = require('nexus')

// ****************************** FWD TABLES ******************************
// ******************************   START    ******************************

/**
 * Represents Forward Rates in GraphQL.
 * @typedef {object} FwdRates
 * @property {int} id - The ID of the Forward Rates.
 * @property {int} mmkTransactionId - The related mmkTransaction.
 * @property {int} rateId - The related rate.
 * @property {int} mmkUserRatesId - The related mmkUserRate.
 * @property {int} currencyId - The ID of the associated Session Currency.
 * @property {int} userSessionId - The ID of the associated User Session.
 * @property {int} tenorId - The ID of the associated Tenor.
 * @property {Date} date - The date associated with the Forward Rates.
 * @property {currency} Currency - The Session Currency associated with these rates.
 * @property {userSession} UserSession - The User Session associated with these rates.
 * @property {tenor} Tenor - The Tenor associated with these rates.
 */
const FwdRates = objectType({
  name: 'FwdRates',
  definition(t) {
    t.int('id')
    t.int('rateId')
    t.int('mmkUserRatesValueId')
    t.int('mmkUserRatesCvId')
    t.field('date', { type: 'DateTime' })
  },
})

/**
 * Represents Forward Transaction in GraphQL.
 * @typedef {object} FwdTransaction
 * @property {int} id - The ID of the Forward Transaction.
 * @property {boolean} type - The type of the Forward Transaction.
 * @property {DateTime} time - The time associated with the Forward Transaction.
 * @property {int} bestFwdRatesAskId - The ID of the best ask Forward Rates associated with the transaction.
 * @property {int} bestFwdRatesBidId - The ID of the best bid Forward Rates associated with the transaction.
 */
const FwdTransaction = objectType({
  name: 'FwdTransaction',
  definition(t) {
    t.int('id')
    t.boolean('type')
    t.field('time', { type: 'DateTime' })
    t.int('bestFwdRatesAskId')
    t.int('bestFwdRatesBidId')
    t.field('bestFwdRatesAsk', {
      type: 'FwdRates',
      resolve: (parent, _, context) => {
        return context.prisma.fwdRates.findUnique({
          where: { id: parent.bestFwdRatesAskId || undefined },
        })
      },
    })
    t.field('bestFwdRatesBid', {
      type: 'FwdRates',
      resolve: (parent, _, context) => {
        return context.prisma.fwdRates.findUnique({
          where: { id: parent.bestFwdRatesBidId || undefined },
        })
      },
    })
    t.field('direct', {
      type: 'DirectForward',
      resolve: (parent, _, context) => {
        return context.prisma.directForward.findFirst({
          where: { transactionId: parent.id || undefined },
        })
      },
    })
    t.field('negociate', {
      type: 'NegotiateForward',
      resolve: (parent, _, context) => {
        return context.prisma.negotiateForward.findFirst({
          where: { transactionId: parent.id || undefined },
        })
      },
    })
    t.field('corporate', {
      type: 'ForwardCorporate',
      resolve: (parent, _, context) => {
        return context.prisma.forwardCorporate.findFirst({
          where: { transactionId: parent.id || undefined },
        })
      },
    })
  },
})

/**
 * Represents a Direct Forward in GraphQL.
 * @typedef {object} DirectForward
 * @property {int} id - The ID of the Direct Forward.
 * @property {boolean} type - The type of the transaction.
 * @property {int} transactionId - The ID of the associated transaction.
 * @property {int} currency - The ID of the Session Currency.
 * @property {int} FwdRatesId - The ID of the associated Forward Rates.
 * @property {int} recipientId - The ID of the recipient.
 * @property {currency} Currency - The Session Currency associated with this direct forward.
 * @property {transaction} Transaction - The Transaction associated with this direct forward.
 * @property {fwdRates} FwdRates - The Forward Rates associated with this direct forward.
 * @property {userSession} UserSession - The User Session associated with this direct forward.
 */

const DirectForward = objectType({
  name: 'DirectForward',
  definition(t) {
    t.int('id')
    t.boolean('type')
    t.int('transactionId')
    t.int('FwdRatesId')
    t.int('recipientId')

    t.field('transaction', {
      type: 'FwdTransaction',
      resolve: (parent, _, context) => {
        return context.prisma.fwdTransaction.findUnique({
          where: { id: parent.transactionId },
        })
      },
    })

    t.field('fwdRates', {
      type: 'FwdRatesView',
      resolve: (parent, _, context) => {
        return context.prisma.FwdRatesView.findUnique({
          where: { id: parent.FwdRatesId },
        })
      },
    })

    t.field('recipient', {
      type: 'UserSession',
      resolve: (parent, _, context) => {
        return context.prisma.UserSession.findUnique({
          where: { id: parent.recipientId },
        })
      },
    })
  },
})

/**
 * Represents a Negotiate Forward in GraphQL.
 * @typedef {object} NegotiateForward
 * @property {int} id - The ID of the Negotiate Forward.
 * @property {float} amount - The amount of the negotiation.
 * @property {float} ask - The ask rate.
 * @property {float} bid - The bid rate.
 * @property {int} notify - The notification setting.
 * @property {boolean} finished - Indicates whether the negotiation is finished.
 * @property {int} recipientId - The ID of the recipient.
 * @property {int} senderId - The ID of the sender.
 * @property {int} transactionId - The ID of the associated transaction.
 * @property {int} tenorId - The ID of the associated tenor.
 * @property {currency} Currency - The Session Currency associated with this negotiation.
 * @property {userSession} recipient - The User Session associated with the recipient.
 * @property {userSession} sender - The User Session associated with the sender.
 * @property {transaction} transaction - The Transaction associated with this negotiation.
 * @property {tenor} tenor - The Tenor associated with this negotiation.
 */
const NegotiateForward = objectType({
  name: 'NegotiateForward',
  definition(t) {
    t.int('id')
    t.float('amount')
    t.float('ask')
    t.float('bid')
    t.int('notify')
    t.boolean('finished')
    t.int('recipientId')
    t.int('senderId')
    t.int('transactionId')
    t.int('tenorId')
    t.field('date', { type: 'DateTime' })

    t.field('recipient', {
      type: 'UserSession',
      resolve: (parent, _, context) => {
        return context.prisma.UserSession.findUnique({
          where: { id: parent.recipientId },
        })
      },
    })

    t.field('sender', {
      type: 'UserSession',
      resolve: (parent, _, context) => {
        return context.prisma.UserSession.findUnique({
          where: { id: parent.senderId },
        })
      },
    })

    t.field('transaction', {
      type: 'FwdTransaction',
      resolve: (parent, _, context) => {
        return context.prisma.fwdTransaction.findUnique({
          where: { id: parent.transactionId },
        })
      },
    })

    t.field('tenor', {
      type: 'Tenor',
      resolve: (parent, _, context) => {
        return context.prisma.Tenor.findUnique({
          where: { id: parent.tenorId },
        })
      },
    })
  },
})

/**
 * Represents ForwardCorporate in GraphQL.
 * @typedef {object} ForwardCorporate
 * @property {int} id - The ID of the ForwardCorporate entity.
 * @property {int} amount - The amount associated with the ForwardCorporate entity.
 * @property {boolean} finished - Indicates if the ForwardCorporate entity is finished.
 * @property {int} tenorId - The ID of the tenor associated with the ForwardCorporate entity.
 * @property {int} transactionId - The ID of the transaction associated with the ForwardCorporate entity.
 */
const ForwardCorporate = objectType({
  name: 'ForwardCorporate',
  definition(t) {
    t.int('id')
    t.float('amount')
    t.boolean('finished')
    t.int('tenorId')
    t.int('transactionId')

    t.field('tenor', {
      type: 'Tenor', // Assuming you have a Tenor object type defined
      resolve: (parent, _, context) => {
        return context.prisma.tenor.findUnique({
          where: { id: parent.tenorId },
        })
      },
    })

    t.field('transaction', {
      type: 'Transaction', // Assuming you have a Transaction object type defined
      resolve: (parent, _, context) => {
        return context.prisma.fwdTransaction.findUnique({
          where: { id: parent.transactionId },
        })
      },
    })
  },
})

/**
 * Represents ForwardCorporateDeal in GraphQL.
 * @typedef {object} ForwardCorporateDeal
 * @property {int} id - The ID of the ForwardCorporateDeal.
 * @property {float} price - The price associated with the ForwardCorporateDeal.
 * @property {int} dealerId - The ID of the dealer involved in the deal.
 * @property {int} corporateId - The ID of the corporate entity involved in the deal.
 */
const ForwardCorporateDeal = objectType({
  name: 'ForwardCorporateDeal',
  definition(t) {
    t.int('id')
    t.float('price')
    t.int('dealerId')
    t.int('corporateId')

    t.field('corporate', {
      type: 'ForwardCorporate', // Assuming you have a Corporate object type defined
      resolve: (parent, _, context) => {
        return context.prisma.ForwardCorporate.findUnique({
          where: { id: parent.corporateId },
        })
      },
    })

    t.field('dealer', {
      type: 'UserSession', // Assuming you have a UserSession object type defined
      resolve: (parent, _, context) => {
        return context.prisma.UserSession.findUnique({
          where: { id: parent.dealerId },
        })
      },
    })
  },
})

/**
 * Represents the Best Forward Rates in GraphQL.
 * @typedef {object} BestFwdRates
 * @property {int} id - The ID of the Best Forward Rates.
 * @property {boolean} type - The type of (1 sell, 0 buy).
 * @property {int} fwdRatesId - The ID of the associated Forward Rates.
 * @property {fwdRates} FwdRates - The Forward Rates associated with these best rates.
 */
const BestFwdRates = objectType({
  name: 'BestFwdRates',
  definition(t) {
    t.int('id')
    t.boolean('type')
    t.int('fwdRatesId')
    t.field('fwdRates', {
      type: 'FwdRates',
      resolve: (parent, _, context) => {
        return context.prisma.FwdRatesView.findUnique({
          where: { id: parent.fwdRatesId },
        })
      },
    })
  },
})

// ****************************** View TABLES ******************************
// ******************************   START    ******************************

/**
 * Represents Forward Rates View in GraphQL.
 * @typedef {object} FwdRatesView
 * @property {int} id - The ID of the Forward Rates.
 * @property {float} bid - The bid rate.
 * @property {float} ask - The ask rate.
 * @property {int} currencyId - The ID of the associated Session Currency.
 * @property {int} userSessionId - The ID of the associated User Session.
 * @property {int} tenorId - The ID of the associated Tenor.
 * @property {Date} date - The date associated with the Forward Rates.
 * @property {currency} Currency - The Session Currency associated with these rates.
 * @property {userSession} UserSession - The User Session associated with these rates.
 * @property {tenor} Tenor - The Tenor associated with these rates.
 */
const FwdRatesView = objectType({
  name: 'FwdRatesView',
  definition(t) {
    t.int('id')
    t.float('bid')
    t.float('ask')
    t.float('cvDeposit')
    t.float('cvLoan')
    t.float('vDeposit')
    t.float('vLoan')
    t.float('buy')
    t.float('sell')
    t.int('currencyIdValue')
    t.int('currencyIdCv')
    t.int('userSessionId')
    t.int('currencyId')
    t.field('date', { type: 'DateTime' })
    t.int('sessionId')
    t.int('tenorId')
    t.int('mmkUserRatesValueId')
    t.int('mmkUserRatesCvId')
    t.int('rateId')

    t.field('currencyValue', {
      type: 'Currency',
      resolve: (parent, _, context) => {
        return context.prisma.currency.findUnique({
          where: {
            id: parent.currencyIdValue,
          },
        })
      },
    })

    t.field('currencyCv', {
      type: 'Currency',
      resolve: (parent, _, context) => {
        return context.prisma.currency.findUnique({
          where: {
            id: parent.currencyIdCv,
          },
        })
      },
    })

    t.field('currency', {
      type: 'Currency',
      resolve: (parent, _, context) => {
        return context.prisma.currency.findUnique({
          where: {
            id: parent.currencyId,
          },
        })
      },
    })

    t.field('userSession', {
      type: 'UserSession',
      resolve: (parent, _, context) => {
        return context.prisma.UserSession.findUnique({
          where: { id: parent.userSessionId },
        })
      },
    })

    t.field('tenor', {
      type: 'Tenor',
      resolve: (parent, _, context) => {
        return context.prisma.Tenor.findUnique({
          where: { id: parent.tenorId },
        })
      },
    })
  },
})

/**
 * Represents Forward Best Rates History in GraphQL.
 * @typedef {object} FwdBestRatesHistory
 * @property {int} id - The ID of the Forward Best Rates History.
 * @property {int} fwdRatesId - The ID of the associated Forward Rates.
 * @property {float} bid - The bid rate.
 * @property {float} ask - The ask rate.
 * @property {int} tenorId - The ID of the associated Tenor.
 * @property {int} currencyId - The ID of the associated Currency.
 * @property {int} userSessionId - The ID of the associated User Session.
 * @property {string} type - The type of the Forward Best Rates History.
 * @property {int} sessionId - The ID of the associated Session.
 */
const FwdBestRatesHistory = objectType({
  name: 'FwdBestRatesHistory',
  definition(t) {
    t.int('id')
    t.int('fwdRatesId')
    t.float('bid')
    t.float('ask')
    t.int('tenorId')
    t.int('currencyId')
    t.int('userSessionId')
    t.string('type')
    t.int('sessionId')

    t.field('fwdRates', {
      type: 'FwdRates',
      resolve: (parent, _, context) => {
        return context.prisma.fwdRates.findUnique({
          where: { id: parent.fwdRatesId },
        })
      },
    })

    t.field('tenor', {
      type: 'Tenor',
      resolve: (parent, _, context) => {
        return context.prisma.tenor.findUnique({
          where: { id: parent.tenorId },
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

    t.field('userSession', {
      type: 'UserSession',
      resolve: (parent, _, context) => {
        return context.prisma.UserSession.findUnique({
          where: { id: parent.userSessionId },
        })
      },
    })

    t.field('session', {
      type: 'Session',
      resolve: (parent, _, context) => {
        return context.prisma.Session.findUnique({
          where: { id: parent.sessionId },
        })
      },
    })
  },
})

/**
 * Represents Forward Forward Market Rate in GraphQL.
 * @typedef {object} FwdMarketRate
 * @property {int} id - The ID of the Forward Market Rate Quotation.
 * @property {float} bid - The bid rate associated with the Forward Market Rate.
 * @property {float} ask - The ask rate associated with the Forward Market Rate.
 * @property {int} currencyId - The ID of the associated Currency.
 * @property {int} userSessionId - The ID of the associated User Session.
 * @property {int} userId - The ID of the associated User.
 * @property {string} email - The email associated with the User.
 * @property {boolean} baned - The baned status associated with the User.
 * @property {DateTime} created - The creation timestamp associated with the Forward Market Rate.
 * @property {DateTime} lastLogin - The last login timestamp associated with the User.
 * @property {string} currencyName - The name of the associated Currency.
 * @property {string} fullname - The full name associated with the User.
 * @property {int} sessionId - The ID of the associated Session.
 * @property {int} tenorId - The ID of the associated Tenor.
 * @property {string} tenor - The Tenor associated with the Forward Market Rate.
 */

const FwdMarketRate = objectType({
  name: 'FwdMarketRate',
  definition(t) {
    t.nonNull.int('id')
    t.float('bid')
    t.float('ask')
    t.int('currencyId')
    t.int('userSessionId')
    t.int('userId')
    t.string('email')
    t.boolean('baned')
    t.field('created', { type: 'DateTime' })
    t.field('lastLogin', { type: 'DateTime' })
    t.string('currencyName')
    t.string('fullname')
    t.int('sessionId')
    t.int('tenorId')
    t.int('tenor')
  },
})


/**
 * Represents Forward Last Quotation in GraphQL.
 * @typedef {object} FwdLastQuotation
 * @property {int} id - The ID of the Forward Last Quotation.
 * @property {float} bid - The bid rate associated with the Forward Last Quotation.
 * @property {float} ask - The ask rate associated with the Forward Last Quotation.
 * @property {int} currencyId - The ID of the associated Currency.
 * @property {int} userSessionId - The ID of the associated User Session.
 * @property {int} userId - The ID of the associated User.
 * @property {string} email - The email associated with the User.
 * @property {boolean} baned - The baned status associated with the User.
 * @property {DateTime} created - The creation timestamp associated with the Forward Last Quotation.
 * @property {DateTime} lastLogin - The last login timestamp associated with the User.
 * @property {string} currencyName - The name of the associated Currency.
 * @property {string} fullname - The full name associated with the User.
 * @property {int} sessionId - The ID of the associated Session.
 * @property {int} tenorId - The ID of the associated Tenor.
 * @property {string} tenor - The Tenor associated with the Forward Last Quotation.
 */
const FwdLastQuotation = objectType({
  name: 'FwdLastQuotation',
  definition(t) {
    t.int('id')
    t.float('bid')
    t.float('ask')
    t.int('currencyId')
    t.int('userSessionId')
    t.int('userId')
    t.string('email')
    t.boolean('baned')
    t.field('created', { type: 'DateTime' })
    t.field('lastLogin', { type: 'DateTime' })
    t.string('currencyName')
    t.string('fullname')
    t.int('sessionId')
    t.int('tenorId')
    t.string('tenor')
  },
})


/**
 * Represents Forward Best Market Rate in GraphQL.
 * @typedef {object} FwdBestMarketRate
 * @property {int} id - The ID of the Forward Best Market Rate.
 * @property {int} fwdRatesId - The ID of the associated Forward Rates.
 * @property {float} bid - The bid rate.
 * @property {float} ask - The ask rate.
 * @property {string} type - The type of the Forward Best Market Rate.
 * @property {int} userSessionId - The ID of the associated User Session.
 * @property {int} currencyId - The ID of the associated Currency.
 * @property {int} tenorId - The ID of the associated Tenor.
 * @property {int} sessionId - The ID of the associated Session.
 * @property {string} currency - The Currency associated with the Forward Best Market Rate.
 * @property {string} tenor - The Tenor associated with the Forward Best Market Rate.
 * @property {string} fullname - The full name associated with the Forward Best Market Rate.
 */
const FwdBestMarketRate = objectType({
  name: 'FwdBestMarketRate',
  definition(t) {
    t.nonNull.int('id')
    t.int('fwdRatesId')
    t.float('bid')
    t.float('ask')
    t.boolean('type')
    t.int('userSessionId')
    t.int('currencyId')
    t.int('tenorId')
    t.int('sessionId')
    t.string('currency')
    t.string('tenor')
    t.string('fullname')
    t.int("market")
    t.field('fwdRates', {
      type: 'FwdRates',
      resolve: (parent, _, context) => {
        return context.prisma.fwdRates.findUnique({
          where: { id: parent.fwdRatesId },
        })
      },
    })

    t.field('userSession', {
      type: 'UserSession',
      resolve: (parent, _, context) => {
        return context.prisma.UserSession.findUnique({
          where: { id: parent.userSessionId },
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

    t.field('tenor', {
      type: 'Tenor',
      resolve: (parent, _, context) => {
        return context.prisma.tenor.findUnique({
          where: { id: parent.tenorId },
        })
      },
    })

    t.field('session', {
      type: 'Session',
      resolve: (parent, _, context) => {
        return context.prisma.Session.findUnique({
          where: { id: parent.sessionId },
        })
      },
    })
  },
})

/**
 * Represents Forward Quotation in GraphQL.
 * @typedef {object} FwdQuotation
 * @property {int} id - The ID of the Forward Quotation.
 * @property {float} bid - The bid rate.
 * @property {float} ask - The ask rate.
 * @property {int} mmkUserRatesValueId - The ID associated with mmkUserRates for value.
 * @property {int} mmkUserRatesCvId - The ID associated with mmkUserRates for CV.
 * @property {int} currencyId - The ID of the associated Currency.
 * @property {int} userSessionId - The ID of the associated User Session.
 * @property {int} userId - The ID of the associated User.
 * @property {string} email - The email associated with the User.
 * @property {boolean} baned - Indicates whether the User is banned.
 * @property {DateTime} created - The timestamp when the User was created.
 * @property {DateTime} lastLogin - The timestamp of the last login.
 * @property {string} currencyName - The name of the associated Currency.
 * @property {string} fullname - The full name of the User.
 * @property {int} sessionId - The ID of the associated Session.
 * @property {int} tenorId - The ID of the associated Tenor.
 * @property {string} tenor - The Tenor associated with the Forward Quotation.
 */
const FwdQuotation = objectType({
  name: 'FwdFirstQuotation',
  definition(t) {
    t.int('id')
    t.float('bid')
    t.float('ask')
    t.int('mmkUserRatesValueId')
    t.int('mmkUserRatesCvId')
    t.int('currencyId')
    t.int('userSessionId')
    t.int('userId')
    t.string('email')
    t.boolean('baned')
    t.field('created', { type: 'DateTime' })
    t.field('lastLogin', { type: 'DateTime' })
    t.string('currencyName')
    t.string('fullname')
    t.int('sessionId')
    t.int('tenorId')
    t.string('tenor')

    t.field('currency', {
      type: 'Currency',
      resolve: (parent, _, context) => {
        return context.prisma.currency.findUnique({
          where: { id: parent.currencyId },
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

    t.field('session', {
      type: 'Session',
      resolve: (parent, _, context) => {
        return context.prisma.Session.findUnique({
          where: { id: parent.sessionId },
        })
      },
    })

    t.field('tenor', {
      type: 'Tenor',
      resolve: (parent, _, context) => {
        return context.prisma.tenor.findUnique({
          where: { id: parent.tenorId },
        })
      },
    })
  },
})

/**
 * Represents Forward Best Dealers in GraphQL.
 * @typedef {object} FwdBestDealers
 * @property {int} id - The ID of the Forward Best Dealers.
 * @property {float} amount - The amount associated with the Forward Best Dealers.
 * @property {boolean} finished - Indicates whether the Forward Best Dealers is finished.
 * @property {int} transactionId - The ID of the associated Forward Transaction.
 * @property {float} price - The price associated with the Forward Best Dealers.
 * @property {int} dealerId - The ID of the associated Dealer.
 * @property {DateTime} time - The time associated with the Forward Best Dealers.
 * @property {string} type - The type of the Forward Best Dealers.
 * @property {int} tenorId - The ID of the associated Tenor.
 * @property {int} currencyId - The ID of the associated Currency.
 */
const FwdBestDealers = objectType({
  name: 'FwdBestDealers',
  definition(t) {
    t.int('id')
    t.float('amount')
    t.boolean('finished')
    t.int('transactionId')
    t.float('price')
    t.int('dealerId')
    t.field('time', { type: 'DateTime' })
    t.string('type')
    t.int('tenorId')
    t.int('currencyId')

    t.field('transaction', {
      type: 'FwdTransaction',
      resolve: (parent, _, context) => {
        return context.prisma.fwdTransaction.findUnique({
          where: { id: parent.transactionId },
        })
      },
    })

    t.field('dealer', {
      type: 'UserSession',
      resolve: (parent, _, context) => {
        return context.prisma.userSession.findUnique({
          where: { id: parent.dealerId },
        })
      },
    })

    t.field('tenor', {
      type: 'Tenor',
      resolve: (parent, _, context) => {
        return context.prisma.tenor.findUnique({
          where: { id: parent.tenorId },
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
  },
})

/**
 * Represents Forward Blotter in GraphQL.
 * @typedef {object} FwdBlotter
 * @property {int} id - The ID of the Forward Blotter.
 * @property {string} action - The action associated with the Forward Blotter.
 * @property {float} bid - The bid rate.
 * @property {float} ask - The ask rate.
 * @property {float} amount - The amount associated with the Forward Blotter.
 * @property {int} recipientId - The ID of the recipient.
 * @property {string} fullNameRecipient - The full name of the recipient.
 * @property {int} senderId - The ID of the sender.
 * @property {string} fullNameSender - The full name of the sender.
 * @property {int} tenorId - The ID of the associated Tenor.
 * @property {string} tenor - The Tenor associated with the Forward Blotter.
 * @property {boolean} finished - Indicates whether the Forward Blotter is finished.
 * @property {string} market - The market associated with the Forward Blotter.
 * @property {int} currencyId - The ID of the associated Currency.
 * @property {string} currency - The Currency associated with the Forward Blotter.
 * @property {DateTime} time - The time associated with the Forward Blotter.
 * @property {int} sessionId - The ID of the associated Session.
 * @property {boolean} isHedged - Indicates whether the Forward Blotter is hedged.
 * @property {boolean} isDeposit - Indicates whether the Forward Blotter is a deposit.
 * @property {boolean} isLoan - Indicates whether the Forward Blotter is a loan.
 * @property {boolean} isSpot - Indicates whether the Forward Blotter is a spot transaction.
 * @property {int} hedgedId - The ID of the hedged Forward Blotter (if hedged).
 */
const FwdBlotter = objectType({
  name: 'FwdBlotter',
  definition(t) {
    t.int('id')
    t.boolean('action')
    t.float('bid')
    t.float('ask')
    t.float('amount')
    t.int('recipientId')
    t.string('fullNameRecipient')
    t.int('senderId')
    t.string('fullNameSender')
    t.int('tenorId')
    t.string('tenor')
    t.boolean('finished')
    t.string('market')
    t.int('currencyId')
    t.string('currency')
    t.field('time', { type: 'DateTime' })
    t.int('sessionId')
    t.boolean('isHedged')
    t.boolean('isDeposit')
    t.boolean('isLoan')
    t.boolean('isSpot')
    t.int('hedgedId')

    t.field('recipient', {
      type: 'UserSession',
      resolve: (parent, _, context) => {
        return context.prisma.UserSession.findUnique({
          where: { id: parent.recipient },
        })
      },
    })

    t.field('sender', {
      type: 'UserSession',
      resolve: (parent, _, context) => {
        return context.prisma.UserSession.findUnique({
          where: { id: parent.sender },
        })
      },
    })
  },
})

/**
 * Represents Forward User Blotter in GraphQL.
 * @typedef {object} FwdUserBlotter
 * @property {int} id - The ID of the Forward User Blotter.
 * @property {int} usId - The ID of the associated User Session.
 * @property {string} market - The market associated with the Forward User Blotter.
 * @property {int} senderId - The ID of the sender.
 * @property {int} recipientId - The ID of the recipient.
 * @property {float} price - The price associated with the Forward User Blotter.
 * @property {boolean} action - The action associated with the Forward User Blotter.
 * @property {float} amount - The amount associated with the Forward User Blotter.
 * @property {int} sessionId - The ID of the associated Session.
 * @property {int} currencyId - The ID of the associated Currency.
 * @property {int} tenorId - The ID of the associated Tenor.
 */
const FwdUserBlotter = objectType({
  name: 'FwdUserBlotter',
  definition(t) {
    t.int('id')
    t.int('usId')
    t.string('market')
    t.int('senderId')
    t.int('recipientId')
    t.float('price')
    t.boolean('action')
    t.float('amount')
    t.int('sessionId')
    t.int('currencyId')
    t.int('tenorId')

    t.field('userSession', {
      type: 'UserSession',
      resolve: (parent, _, context) => {
        return context.prisma.UserSession.findUnique({
          where: { id: parent.usId },
        })
      },
    })

    t.field('sender', {
      type: 'User',
      resolve: (parent, _, context) => {
        return context.prisma.user.findUnique({
          where: { id: parent.senderId },
        })
      },
    })

    t.field('recipient', {
      type: 'User',
      resolve: (parent, _, context) => {
        return context.prisma.user.findUnique({
          where: { id: parent.recipientId },
        })
      },
    })

    t.field('session', {
      type: 'Session',
      resolve: (parent, _, context) => {
        return context.prisma.Session.findUnique({
          where: { id: parent.sessionId },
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

    t.field('tenor', {
      type: 'Tenor',
      resolve: (parent, _, context) => {
        return context.prisma.tenor.findUnique({
          where: { id: parent.tenorId },
        })
      },
    })
  },
})

/**
 * Represents Forward Central Rates in GraphQL.
 * @typedef {object} FwdCentralRates
 * @property {float} bid - The bid rate.
 * @property {float} ask - The ask rate.
 * @property {int} sessionId - The ID of the associated Session.
 * @property {int} currencyId - The ID of the associated Currency.
 * @property {int} tenorId - The ID of the associated Tenor.
 */
const FwdCentralRates = objectType({
  name: 'FwdCentralRates',
  definition(t) {
    t.float('bid')
    t.float('ask')
    t.int('sessionId')
    t.int('currencyId')
    t.int('tenorId')

    t.field('session', {
      type: 'Session',
      resolve: (parent, _, context) => {
        return context.prisma.Session.findUnique({
          where: { id: parent.sessionId },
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

    t.field('tenor', {
      type: 'Tenor',
      resolve: (parent, _, context) => {
        return context.prisma.tenor.findUnique({
          where: { id: parent.tenorId },
        })
      },
    })
  },
})

/**
 * Represents Forward Dynamic Rate in GraphQL.
 * @typedef {object} FwdDynamicRate
 * @property {int} usId - The ID of the associated User Session.
 * @property {float} dynamicPnl - The dynamic PnL associated with the Forward Dynamic Rate.
 * @property {int} sessionId - The ID of the associated Session.
 * @property {int} currencyId - The ID of the associated Currency.
 * @property {int} tenorId - The ID of the associated Tenor.
 * @property {float} amount - The amount associated with the Forward Dynamic Rate.
 */
const FwdDynamicRate = objectType({
  name: 'FwdDynamicRate',
  definition(t) {
    t.int('usId')
    t.float('dynamicPnl')
    t.int('sessionId')
    t.int('currencyId')
    t.int('tenorId')
    t.float('amount')

    t.field('userSession', {
      type: 'UserSession',
      resolve: (parent, _, context) => {
        return context.prisma.UserSession.findUnique({
          where: { id: parent.usId },
        })
      },
    })

    t.field('session', {
      type: 'Session',
      resolve: (parent, _, context) => {
        return context.prisma.Session.findUnique({
          where: { id: parent.sessionId },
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

    t.field('tenor', {
      type: 'Tenor',
      resolve: (parent, _, context) => {
        return context.prisma.tenor.findUnique({
          where: { id: parent.tenorId },
        })
      },
    })
  },
})

/**
 * Represents Forward Rank in GraphQL.
 * @typedef {object} FwdRank
 * @property {int} rank - The rank associated with the Forward Rank.
 * @property {int} userSessionId - The ID of the associated User Session.
 * @property {float} dynamicPnl - The dynamic PnL associated with the Forward Rank.
 * @property {float} staticPnl - The static PnL associated with the Forward Rank.
 * @property {int} sessionId - The ID of the associated Session.
 * @property {float} position - The position associated with the Forward Rank.
 */
const FwdRank = objectType({
  name: 'FwdRank',
  definition(t) {
    t.int('rank')
    t.int('userSessionId')
    t.float('dynamicPnl')
    t.float('staticPnl')
    t.int('sessionId')
    t.float('position')

    t.field('userSession', {
      type: 'UserSession',
      resolve: (parent, _, context) => {
        return context.prisma.UserSession.findUnique({
          where: { id: parent.userSessionId },
        })
      },
    })

    t.field('session', {
      type: 'Session',
      resolve: (parent, _, context) => {
        return context.prisma.Session.findUnique({
          where: { id: parent.sessionId },
        })
      },
    })
  },
})

module.exports = {
  // tables
  FwdRates,
  FwdTransaction,
  DirectForward,
  NegotiateForward,
  ForwardCorporate,
  ForwardCorporateDeal,
  BestFwdRates,
  // views
  FwdRatesView,
  FwdBestRatesHistory,
  FwdBestMarketRate,
  FwdQuotation,
  FwdLastQuotation,
  FwdBestDealers,
  FwdBlotter,
  FwdUserBlotter,
  FwdDynamicRate,
  FwdRank,
  FwdMarketRate
}
