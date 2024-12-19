const { objectType } = require('nexus')

// ******************************** MMK TABLES ********************************
// ********************************   START    ********************************

/**
 * Represents Mmk User Score in GraphQL.
 * @typedef {object} MmkUserScore
 * @property {number} id - The unique identifier for the Mmk User Score.
 * @property {number} avgLoan - The average loan value associated with the user score.
 * @property {number} avgDeposit - The average deposit value associated with the user score.
 * @property {number} staticPnl - The static profit and loss associated with the user score.
 * @property {number} loanCount - The count of loans associated with the user score.
 * @property {number} depositCount - The count of deposits associated with the user score.
 * @property {UserTeam} userTeamId - The associated User Session.
 * @property {Currency} currency - The associated Currency.
 * @property {Tenor} Tenor - The associated Tenor.
 */
const MmkUserScore = objectType({
  name: 'MmkUserScore',
  definition(t) {
    t.nonNull.int('id')
    t.float('avgLoan')
    t.float('avgDeposit')
    t.float('staticPnl')
    t.float('loanCount')
    t.float('depositCount')
    t.int('amount')
    t.int('userTeamId')
    t.int('currencyId')
    t.int('tenorId')
    t.field('userTeam', {
      type: 'UserTeamDetails',
      resolve: (parent, _, context) => {
        return context.prisma.userTeamDetails.findUnique({
          where: { id: parent.userTeamId || undefined },
        })
      },
    })
    t.field('currency', {
      type: 'Currency',
      resolve: (parent, _, context) => {
        return context.prisma.currency.findUnique({
          where: { id: parent.currencyId || undefined },
        })
      },
    })
    t.field('tenor', {
      type: 'Tenor',
      resolve: (parent, _, context) => {
        return context.prisma.tenor.findUnique({
          where: { id: parent.tenorId || undefined },
        })
      },
    })
  },
})

/**
 * Represents Session Mmk Rate in GraphQL.
 * @typedef {object} SessionMmkRate
 * @property {int} id - The ID of the Session Mmk Rate.
 * @property {float} rate - The rate associated with the Session Mmk Rate.
 * @property {int} state - The state of the Session Mmk Rate (0 for Close, 1 for Open).
 * @property {int} sessionId - The ID of the associated Session.
 * @property {int} currencyId - The ID of the associated Currency.
 * @property {int} tenorId - The ID of the associated Tenor.
 * @property {DateTime} date - The date associated with the Session Mmk Rate.
 * @property {Session} session - The Session associated with the Session Mmk Rate.
 * @property {Currency} currency - The Currency associated with the Session Mmk Rate.
 * @property {Tenor} tenor - The Tenor associated with the Session Mmk Rate.
 */
const SessionMmkRate = objectType({
  name: 'SessionMmkRate',
  definition(t) {
    t.nonNull.int('id')
    t.float('rate')
    t.int('state')
    t.int('sessionId')
    t.int('currencyId')
    t.int('tenorId')
    t.field('date', { type: 'DateTime' })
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
    t.nonNull.field('tenor', {
      type: 'Tenor',
      resolve: (parent, _, context) => {
        return context.prisma.tenor.findUnique({
          where: {
            id: parent.tenorId,
          },
        })
      },
    })
    t.nonNull.field('mmkSessionCurrency', {
      type: 'MmkSessionCurrency',
      resolve: (parent, _, context) => {
        return context.prisma.mmkSessionCurrency.findUnique({
          where: {
            sessionId_currencyId: {
              sessionId: parent.sessionId,
              currencyId: parent.currencyId,
            },
          },
        })
      },
    })
    t.list.field('mmkTransaction', {
      type: 'MmkTransaction',
      resolve: (parent, _, context) => {
        return context.prisma.mmkTransaction.findMany({
          where: { sessionMmkRateId: parent.id },
        })
      },
    })
  },
})

/**
 * Represents Mmk Transaction in GraphQL.
 * @typedef {object} MmkTransaction
 * @property {int} id - The ID of the Mmk Transaction.
 * @property {boolean} type - The type of the Mmk Transaction (1 for deposit, 0 for loan).
 * @property {DateTime} time - The timestamp of the Mmk Transaction.
 * @property {float} dynamicRate - The dynamic rate associated with the Mmk Transaction.
 * @property {int} sessionMmkRateId - The ID of the associated Session Mmk Rate.
 * @property {int} bestMmkRateLoanId - The ID of the associated Best Mmk Rate for loan.
 * @property {int} bestMmkRateDepositId - The ID of the associated Best Mmk Rate for deposit.
 * @property {MmkCorporate[]} MmkCorporate - The Mmk Corporate associated with the Mmk Transaction.
 * @property {DirectMmk[]} MmkDirectTransaction - The Direct Mmks associated with the Mmk Transaction.
 * @property {NegotiateMmk[]} NegotiateMmk - The Negotiate Mmks associated with the Mmk Transaction.
 * @property {SessionMmkRate} SessionMmkRate - The Session Mmk Rate associated with the Mmk Transaction.
 * @property {BestMmkRate} bestMmkDepositRate - The Best Mmk Rate associated with the Mmk Transaction for deposit.
 * @property {BestMmkRate} bestMmkLoanRate - The Best Mmk Rate associated with the Mmk Transaction for loan.
 */
const MmkTransaction = objectType({
  name: 'MmkTransaction',
  definition(t) {
    t.int('id')
    t.boolean('type')
    t.field('time', { type: 'DateTime' })
    t.float('dynamicRate')
    t.int('sessionMmkRateId')
    t.int('bestMmkRateLoanId')
    t.int('bestMmkRateDepositId')

    t.field('mmkCorporate', {
      type: 'MmkCorporate',
      resolve: (parent, _, context) => {
        return context.prisma.mmkCorporate.findMany({
          where: { mmkTransactionId: parent.id },
        })
      },
    })

    t.field('mmkDirectTransaction', {
      type: 'DirectMmk',
      resolve: (parent, _, context) => {
        return context.prisma.directMmk.findMany({
          where: { mmkTransactionId: parent.id },
        })
      },
    })

    t.field('negotiateMmk', {
      type: 'NegotiateMmk',
      resolve: (parent, _, context) => {
        return context.prisma.negotiateMmk.findMany({
          where: { mmkTransactionId: parent.id },
        })
      },
    })

    t.field('sessionMmkRate', {
      type: 'SessionMmkRate',
      resolve: (parent, _, context) => {
        return context.prisma.sessionMmkRate.findUnique({
          where: { id: parent.sessionMmkRateId },
        })
      },
    })

    t.field('bestMmkDepositRate', {
      type: 'BestMmkRate',
      resolve: (parent, _, context) => {
        return context.prisma.bestMmkRate.findUnique({
          where: { id: parent.bestMmkRateDepositId },
        })
      },
    })

    t.field('bestMmkLoanRate', {
      type: 'BestMmkRate',
      resolve: (parent, _, context) => {
        return context.prisma.bestMmkRate.findUnique({
          where: { id: parent.bestMmkRateLoanId },
        })
      },
    })
  },
})

/**
 * Represents Mmk Rate in GraphQL.
 * @typedef {object} MmkRate
 * @property {int} id - The ID of the Mmk Rate.
 * @property {float} deposit - The deposit rate associated with the Mmk Rate.
 * @property {float} loan - The loan rate associated with the Mmk Rate.
 * @property {int} tenorId - The ID of the associated Tenor.
 * @property {int} currencyId - The ID of the associated Currency.
 * @property {int} userTeamId - The ID of the associated User Session.
 * @property {DateTime} date - The date associated with the Mmk Rate.
 * @property {Tenor} tenor - The Tenor associated with the Mmk Rate.
 * @property {Currency} currency - The Currency associated with the Mmk Rate.
 * @property {UserTeam} userTeamId - The User Session associated with the Mmk Rate.
 * @property {FwdRate[]} FwdRate - The Fwd Rate associated with the Mmk Rate (Value).
 * @property {FwdRate[]} FwdRateCv - The Fwd Rate associated with the Mmk Rate (Counter value).
 * @property {BestMmkRate[]} BestMmkRate - The Best Mmk Rate associated with the Mmk Rate.
 * @property {DirectMmk[]} MmkDirectTransaction - The Direct Mmk Transactions associated with the Mmk Rate.
 */
const MmkRate = objectType({
  name: 'MmkRate',
  definition(t) {
    t.int('id')
    t.float('deposit')
    t.float('loan')
    t.int('tenorId')
    t.int('currencyId')
    t.int('userTeamId')
    t.field('date', { type: 'DateTime' })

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

    t.field('userTeam', {
      type: 'UserTeamDetails',
      resolve: (parent, _, context) => {
        return context.prisma.userTeamDetails.findUnique({
          where: { id: parent.userTeamId },
        })
      },
    })

    t.list.field('fwdRate', {
      type: 'FwdRate',
      resolve: (parent, _, context) => {
        return context.prisma.FwdRate.findMany({
          where: { currencyIdValue: parent.currencyId },
        })
      },
    })

    t.list.field('fwdRateCv', {
      type: 'FwdRate',
      resolve: (parent, _, context) => {
        return context.prisma.FwdRate.findMany({
          where: { currencyIdCv: parent.currencyId },
        })
      },
    })

    t.list.field('bestMmkRate', {
      type: 'BestMmkRate',
      resolve: (parent, _, context) => {
        return context.prisma.bestMmkRate.findMany({
          where: { mmkRateId: parent.id },
        })
      },
    })

    t.list.field('mmkDirectTransaction', {
      type: 'DirectMmk',
      resolve: (parent, _, context) => {
        return context.prisma.directMmk.findMany({
          where: { mmkRateId: parent.id },
        })
      },
    })
  },
})

/**
 * Represents Direct Mmk in GraphQL.
 * @typedef {object} DirectMmk
 * @property {int} id - The ID of the Direct Mmk.
 * @property {int} transactionId - The ID of the associated Mmk Transaction.
 * @property {int} mmkRateId - The ID of the associated Mmk Rate.
 * @property {int} recipientId - The ID of the associated Recipient (User Session).
 * @property {MmkRate} mmkUserRate - The Mmk Rate associated with the Direct Mmk.
 * @property {UserTeam} recipient - The Recipient (User Session) associated with the Direct Mmk.
 * @property {MmkTransaction} mtransaction - The Mmk Transaction associated with the Direct Mmk.
 */
const DirectMmk = objectType({
  name: 'DirectMmk',
  definition(t) {
    t.int('id')
    t.int('transactionId')
    t.int('mmkRateId')
    t.int('recipientId')

    t.field('mmkRate', {
      type: 'MmkRate',
      resolve: (parent, _, context) => {
        return context.prisma.mmkRate.findUnique({
          where: { id: parent.mmkRateId },
        })
      },
    })

    t.field('recipient', {
      type: 'UserTeamDetails',
      resolve: (parent, _, context) => {
        return context.prisma.userTeamDetails.findUnique({
          where: { id: parent.recipientId },
        })
      },
    })

    t.field('mmkTransaction', {
      type: 'MmkTransaction',
      resolve: (parent, _, context) => {
        return context.prisma.mmkTransaction.findUnique({
          where: { id: parent.transactionId },
        })
      },
    })
  },
})

/**
 * Represents Negotiate Mmk in GraphQL.
 * @typedef {object} NegotiateMmk
 * @property {int} id - The ID of the Negotiate Mmk.
 * @property {float} amount - The amount associated with the Negotiate Mmk.
 * @property {float} loan - The loan associated with the Negotiate Mmk.
 * @property {float} deposit - The deposit associated with the Negotiate Mmk.
 * @property {int} notify - The notify status associated with the Negotiate Mmk.
 * @property {boolean} finished - The finished status associated with the Negotiate Mmk.
 * @property {int} recipientId - The ID of the associated Recipient (User Session).
 * @property {int} senderId - The ID of the associated Sender (User Session).
 * @property {int} transactionId - The ID of the associated Mmk Transaction.
 * @property {int} tenorId - The ID of the associated Tenor.
 * @property {UserTeam} recipient - The Recipient (User Session) associated with the Negotiate Mmk.
 * @property {UserTeam} sender - The Sender (User Session) associated with the Negotiate Mmk.
 * @property {MmkTransaction} Mmktransaction - The Mmk Transaction associated with the Negotiate Mmk.
 * @property {Tenor} tenor - The Tenor associated with the Negotiate Mmk.
 */
const NegotiateMmk = objectType({
  name: 'NegotiateMmk',
  definition(t) {
    t.int('id')
    t.float('amount')
    t.float('loan')
    t.int('teamId')
    t.int('name')
    t.float('deposit')
    t.int('notify')
    t.boolean('finished')
    t.int('recipientId')
    t.int('recipientTeamId')
    t.string('recipientTeamName')
    t.int('senderId')
    t.int('senderTeamId')
    t.string('senderTeamName')
    t.int('transactionId')
    t.int('tenorId')

    t.field('recipient', {
      type: 'UserTeamDetails',
      resolve: (parent, _, context) => {
        return context.prisma.userTeamDetails.findUnique({
          where: { id: parent.recipientId },
        })
      },
    })

    t.field('sender', {
      type: 'UserTeamDetails',
      resolve: (parent, _, context) => {
        return context.prisma.userTeamDetails.findUnique({
          where: { id: parent.senderId },
        })
      },
    })

    t.field('transaction', {
      type: 'MmkTransaction',
      resolve: (parent, _, context) => {
        return context.prisma.mmkTransaction.findUnique({
          where: { id: parent.transactionId },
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
 * Represents MmkCorporate in GraphQL.
 * @typedef {object} MmkCorporate
 * @property {int} id - The ID of the MmkCorporate.
 * @property {int} amount - The amount associated with the mmk corporate entity.
 * @property {boolean} finished - Indicates if the corporate transaction is finished.
 * @property {int} tenorId - The ID of the tenor associated with this mmk corporate entity.
 * @property {int} transactionId - The ID of the transaction associated with this mmk corporate entity.
 * @property {Tenor} tenor - The Tenor associated with this mmk corporate entity.
 * @property {Transaction} transaction - The Transaction associated with this mmk corporate entity.
 */
const MmkCorporate = objectType({
  name: 'MmkCorporate',
  definition(t) {
    t.int('id')
    t.int('amount')
    t.boolean('finished')
    t.int('tenorId')
    t.int('transactionId')

    t.field('tenor', {
      type: 'Tenor', // Assuming you have a Tenor object type defined
      resolve: (parent, _, context) => {
        return context.prisma.Tenor.findUnique({
          where: { id: parent.tenorId },
        })
      },
    })

    t.field('mmkTransaction', {
      type: 'MmkTransaction', // Assuming you have a Transaction object type defined
      resolve: (parent, _, context) => {
        return context.prisma.mmkTransaction.findUnique({
          where: { id: parent.transactionId },
        })
      },
    })

    t.list.field('mmkCorporateDeal', {
      type: 'MmkCorporateDeal',
      resolve: (parent, _, context) => {
        return context.prisma.mmkCorporateDeal.findMany({
          where: { corporateId: parent.id },
        })
      },
    })
  },
})

/**
 * Represents MmkCorporateDeal in GraphQL.
 * @typedef {object} MmkCorporateDeal
 * @property {int} id - The ID of the MmkCorporateDeal.
 * @property {float} price - The price associated with the deal.
 * @property {int} dealerId - The ID of the dealer involved in the deal.
 * @property {int} corporateId - The ID of the corporate entity involved in the deal.
 * @property {MmkCorporate} corporate - The MmkCorporate associated with the deal.
 * @property {UserTeam} dealer - The UserTeam representing the dealer involved in the deal.
 */
const MmkCorporateDeal = objectType({
  name: 'MmkCorporateDeal',
  definition(t) {
    t.int('id')
    t.float('price')
    t.int('dealerId')
    t.int('corporateId')

    t.field('mmkcorporate', {
      type: 'MmkCorporate', // Assuming you have a Corporate object type defined
      resolve: (parent, _, context) => {
        return context.prisma.mmkCorporate.findUnique({
          where: { id: parent.corporateId },
        })
      },
    })

    t.field('dealer', {
      type: 'UserTeamDetails', // Assuming you have a UserTeam object type defined
      resolve: (parent, _, context) => {
        return context.prisma.userTeamDetails.findUnique({
          where: { id: parent.dealerId },
        })
      },
    })
  },
})

/**
 * Represents Best Mmk Rate in GraphQL.
 * @typedef {object} BestMmkRate
 * @property {int} id - The ID of the Best Mmk Rate.
 * @property {boolean} type - The type of the Best Mmk Rate (true for deposit, false for loan).
 * @property {int} mmkRateId - The ID of the associated Mmk Rate.
 * @property {MmkRate} MmkUserRate - The Mmk Rate associated with the Best Mmk Rate.
 * @property {MmkTransaction[]} MmkTransactionD - The Mmk Transactions associated with the Best Mmk Rate for deposit.
 * @property {MmkTransaction[]} MmkTransactionL - The Mmk Transactions associated with the Best Mmk Rate for loan.
 */
const BestMmkRate = objectType({
  name: 'BestMmkRate',
  definition(t) {
    t.int('id')
    t.boolean('type')
    t.int('mmkRateId')

    t.field('mmkUserRate', {
      type: 'MmkRate',
      resolve: (parent, _, context) => {
        return context.prisma.mmkRate.findUnique({
          where: { id: parent.mmkRateId },
        })
      },
    })

    t.list.field('mmkTransactionD', {
      type: 'MmkTransaction',
      resolve: (parent, _, context) => {
        return context.prisma.mmkTransaction.findMany({
          where: { bestMmkRateDepositId: parent.id },
        })
      },
    })

    t.list.field('mmkTransactionL', {
      type: 'MmkTransaction',
      resolve: (parent, _, context) => {
        return context.prisma.mmkTransaction.findMany({
          where: { bestMmkRateLoanId: parent.id },
        })
      },
    })
  },
})

// ******************************** MMK VIEWS ********************************
// ********************************   Start   ********************************

/**
 * Represents Mmk Best Market Rate in GraphQL.
 * @typedef {object} MmkBestMarketRate
 * @property {int} id - The ID of the Mmk Best Market Rate.
 * @property {int} bestMmkRateHistoryId - The ID of the associated Best Mmk Rate History.
 * @property {int} mmkRateId - The ID of the associated Mmk Rate.
 * @property {int} sessionId - The ID of the associated Session.
 * @property {float} deposit - The deposit associated with the Mmk Best Market Rate.
 * @property {float} loan - The loan associated with the Mmk Best Market Rate.
 * @property {int} tenorId - The ID of the associated Tenor.
 * @property {int} currencyId - The ID of the associated Currency.
 * @property {int} userTeamId - The ID of the associated User Session.
 * @property {boolean} type - The type associated with the Mmk Best Market Rate.
 * @property {string} currency - The currency associated with the Mmk Best Market Rate.
 * @property {string} fullname - The fullname associated with the Mmk Best Market Rate.
 * @property {int} tenor - The tenor associated with the Mmk Best Market Rate.
 */
const MmkBestMarketRate = objectType({
  name: 'MmkBestMarketRate',
  definition(t) {
    t.int('id')
    t.int('bestMmkRateHistoryId')
    t.int('mmkRateId')
    t.int('sessionId')
    t.float('deposit')
    t.float('loan')
    t.int('tenorId')
    t.int('teamId')
    t.string('name')
    t.int('userId')
    t.int('currencyId')
    t.int('userTeamId')
    t.boolean('type')
    t.string('currencyName')
    t.string('fullname')
    t.int('market')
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
          where: {
            id: parent.currencyId,
          },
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
 * Represents Mmk Last Quotation in GraphQL.
 * @typedef {object} MmkLastQuotation
 * @property {int} id - The ID of the Mmk Last Quotation.
 * @property {float} deposit - The deposit rate associated with the Mmk Last Quotation.
 * @property {float} loan - The loan rate associated with the Mmk Last Quotation.
 * @property {int} currencyId - The ID of the associated Currency.
 * @property {int} userTeamId - The ID of the associated User Session.
 * @property {int} userId - The ID of the associated User.
 * @property {string} email - The email associated with the User.
 * @property {boolean} baned - The baned status associated with the User.
 * @property {DateTime} created - The creation timestamp associated with the Mmk Last Quotation.
 * @property {DateTime} lastLogin - The last login timestamp associated with the User.
 * @property {string} currencyName - The name of the associated Currency.
 * @property {string} fullname - The full name associated with the User.
 * @property {int} sessionId - The ID of the associated Session.
 * @property {int} tenorId - The ID of the associated Tenor.
 * @property {int} tenor - The Tenor associated with the Mmk Last Quotation.
 */
const MmkLastQuotation = objectType({
  name: 'MmkLastQuotation',
  definition(t) {
    t.int('id')
    t.float('deposit')
    t.float('loan')
    t.int('currencyId')
    t.int('userTeamId')
    t.int('teamId')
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

    t.field('userTeam', {
      type: 'UserTeamDetails',
      resolve: (parent, _, context) => {
        return context.prisma.userTeamDetails.findUnique({
          where: {
            id: parent.userTeamId,
          },
        })
      },
    })

    t.field('tenor', {
      type: 'Tenor',
      resolve: (parent, _, context) => {
        return context.prisma.tenor.findUnique({
          where: {
            id: parent.tenorId,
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
  },
})

/**
 * Represents Mmk Market Rate in GraphQL.
 * @typedef {object} MmkMarketRate
 * @property {int} id - The ID of the Mmk Market Rate.
 * @property {float} deposit - The deposit rate associated with the Mmk Market Rate.
 * @property {float} loan - The loan rate associated with the Mmk Market Rate.
 * @property {int} currencyId - The ID of the associated Currency.
 * @property {int} userTeamId - The ID of the associated User Session.
 * @property {int} userId - The ID of the associated User.
 * @property {string} email - The email associated with the User.
 * @property {boolean} baned - The baned status associated with the User.
 * @property {DateTime} created - The creation timestamp associated with the Mmk Market Rate.
 * @property {DateTime} lastLogin - The last login timestamp associated with the User.
 * @property {string} currencyName - The name of the associated Currency.
 * @property {string} fullname - The full name associated with the User.
 * @property {int} sessionId - The ID of the associated Session.
 * @property {int} tenorId - The ID of the associated Tenor.
 * @property {int} tenor - The Tenor associated with the Mmk Market Rate.
 */
const MmkMarketRate = objectType({
  name: 'MmkMarketRate',
  definition(t) {
    t.nonNull.int('id')
    t.float('deposit')
    t.float('loan')
    t.int('currencyId')
    t.int('userTeamId')
    t.int('teamId')
    t.string('name')
    t.int('userId')
    t.string('email')
    t.boolean('type')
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
 * Represents Mmk First Quotation in GraphQL.
 * @typedef {object} MmkFirstQuotation
 * @property {int} id - The ID of the Mmk First Quotation.
 * @property {float} deposit - The deposit associated with the Mmk First Quotation.
 * @property {float} loan - The loan associated with the Mmk First Quotation.
 * @property {int} currencyId - The ID of the associated Currency.
 * @property {int} userTeamId - The ID of the associated User Session.
 * @property {int} userId - The ID of the associated User.
 * @property {string} email - The email associated with the User.
 * @property {boolean} baned - The baned status associated with the User.
 * @property {DateTime} created - The created timestamp associated with the User.
 * @property {DateTime} lastLogin - The last login timestamp associated with the User.
 * @property {string} currencyName - The currency name associated with the Mmk First Quotation.
 * @property {string} fullname - The fullname associated with the Mmk First Quotation.
 * @property {int} tenorId - The ID of the associated Tenor.
 * @property {int} tenor - The tenor associated with the Mmk First Quotation.
 * @property {int} sessionId - The ID of the associated Session.
 * @property {Currency} Currency - The Currency associated with the Mmk First Quotation.
 * @property {UserTeam} UserTeam - The User Session associated with the Mmk First Quotation.
 * @property {User} User - The User associated with the Mmk First Quotation.
 * @property {Tenor} Tenor - The Tenor associated with the Mmk First Quotation.
 */
const MmkQuotation = objectType({
  name: 'MmkFirstQuotation',
  definition(t) {
    t.int('id')
    t.float('deposit')
    t.float('loan')
    t.int('currencyId')
    t.int('userTeamId')
    t.int('teamId')
    t.int('userId')
    t.string('email')
    t.boolean('baned')
    t.field('created', { type: 'DateTime' })
    t.field('lastLogin', { type: 'DateTime' })
    t.string('currencyName')
    t.string('fullname')
    t.int('tenorId')
    t.int('tenor')
    t.int('sessionId')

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

    t.field('user', {
      type: 'User',
      resolve: (parent, _, context) => {
        return context.prisma.User.findUnique({
          where: { id: parent.userId },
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
 * Represents Mmk Transaction Rate in GraphQL.
 * @typedef {object} MmkTransactionRate
 * @property {int} id - The ID of the Mmk Transaction Rate.
 * @property {float} dynamicRate - The dynamic rate associated with the Mmk Transaction Rate.
 * @property {float} loan - The loan associated with the Mmk Transaction Rate.
 * @property {float} deposit - The deposit associated with the Mmk Transaction Rate.
 * @property {DateTime} time - The timestamp associated with the Mmk Transaction Rate.
 * @property {int} bestMmkRateLoanId - The ID of the associated Best Mmk Rate for loan.
 * @property {int} bestMmkRateDepositId - The ID of the associated Best Mmk Rate for deposit.
 * @property {int} sessionMmkRateId - The ID of the associated Session Mmk Rate.
 * @property {int} tenorId - The ID of the associated Tenor.
 * @property {int} tenor - The tenor associated with the Mmk Transaction Rate.
 */
const MmkTransactionRate = objectType({
  name: 'MmkTransactionRate',
  definition(t) {
    t.int('id')
    t.float('dynamicRate')
    t.float('loan')
    t.float('deposit')
    t.field('time', { type: 'DateTime' })
    t.int('bestMmkRateLoanId')
    t.int('bestMmkRateDepositId')
    t.int('sessionMmkRateId')
    t.int('tenorId')
    t.int('tenor')

    t.field('bestMmkRateLoan', {
      type: 'BestMmkRate',
      resolve: (parent, _, context) => {
        return context.prisma.bestMmkRate.findUnique({
          where: { id: parent.bestMmkRateLoanId },
        })
      },
    })

    t.field('bestMmkRateDeposit', {
      type: 'BestMmkRate',
      resolve: (parent, _, context) => {
        return context.prisma.bestMmkRate.findUnique({
          where: { id: parent.bestMmkRateDepositId },
        })
      },
    })

    t.field('sessionMmkRate', {
      type: 'SessionMmkRate',
      resolve: (parent, _, context) => {
        return context.prisma.sessionMmkRate.findUnique({
          where: { id: parent.sessionMmkRateId },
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
 * Represents Mmk Best Dealers in GraphQL.
 * @typedef {object} MmkBestDealers
 * @property {int} id - The ID of the Mmk Best Dealers.
 * @property {float} amount - The amount associated with the Mmk Best Dealers.
 * @property {boolean} finished - The finished status associated with the Mmk Best Dealers.
 * @property {int} transactionId - The ID of the associated Mmk Transaction.
 * @property {int} tenorId - The ID of the associated Tenor.
 * @property {int} dealerId - The ID of the associated Dealer.
 * @property {float} price - The price associated with the Mmk Best Dealers.
 * @property {int} corporateId - The ID of the associated Corporate.
 * @property {float} dynamicRate - The dynamic rate associated with the Mmk Best Dealers.
 * @property {DateTime} time - The timestamp associated with the Mmk Best Dealers.
 * @property {int} sessionMmkRateId - The ID of the associated Session Mmk Rate.
 * @property {boolean} type - The type associated with the Mmk Best Dealers.
 * @property {int} tenor - The tenor associated with the Mmk Best Dealers.
 */

const MmkBestDealers = objectType({
  name: 'MmkBestDealers',
  definition(t) {
    t.int('id')
    t.int('amount')
    t.boolean('finished')
    t.float('price')
    t.boolean('type')
    t.int('dealerId')
    t.int('teamId')
    t.string('name')
    t.int('sessionId')
    t.int('currencyId')
    t.int('transactionId')
    t.int('sessionRateId')
    t.int('tenorId')
    t.field('time', { type: 'DateTime' })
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
 * Represents Mmk Blotter in GraphQL.
 * @typedef {object} MmkBlotter
 * @property {int} id - The ID of the Mmk Blotter.
 * @property {string} market - The market associated with the Mmk Blotter.
 * @property {boolean} action - The action associated with the Mmk Blotter.
 * @property {int} senderId - The ID of the associated Sender.
 * @property {int} recipientId - The ID of the associated Recipient.
 * @property {string} fullnameRecipient - The full name of the Recipient.
 * @property {string} fullnameSender - The full name of the Sender.
 * @property {DateTime} time - The timestamp associated with the Mmk Blotter.
 * @property {float} loan - The loan associated with the Mmk Blotter.
 * @property {float} deposit - The deposit associated with the Mmk Blotter.
 * @property {float} dynamicRate - The dynamic rate associated with the Mmk Blotter.
 * @property {string} currency - The currency associated with the Mmk Blotter.
 * @property {int} sessionId - The ID of the associated Session.
 * @property {float} amount - The amount associated with the Mmk Blotter.
 * @property {float} price - The price associated with the Mmk Blotter.
 * @property {int} currencyId - The ID of the associated Currency.
 * @property {int} tenorId - The ID of the associated Tenor.
 * @property {int} tenor - The tenor associated with the Mmk Blotter.
 * @property {boolean} finished - The finished status associated with the Mmk Blotter.
 */
const MmkBlotter = objectType({
  name: 'MmkBlotter',
  definition(t) {
    t.nonNull.int('id')
    t.string('market')
    t.boolean('action')
    t.int('senderId')
    t.int('senderTeamId')
    t.string('senderTeamName')
    t.int('recipientId')
    t.int('recipientTeamId')
    t.string('recipientTeamName')
    t.string('fullnameRecipient')
    t.string('fullnameSender')
    t.field('time', { type: 'DateTime' })
    t.float('loan')
    t.float('deposit')
    t.float('dynamicRate')
    t.string('currency')
    t.int('sessionId')
    t.float('amount')
    t.float('price')
    t.int('currencyId')
    t.int('tenorId')
    t.int('tenor')
    t.boolean('finished')
  },
})

/**
 * Represents Mmk User Blotter in GraphQL.
 * @typedef {object} MmkUserBlotter
 * @property {int} id - The ID of the Mmk User Blotter.
 * @property {int} usId - The ID of the associated User Session.
 * @property {string} market - The market associated with the Mmk User Blotter.
 * @property {int} senderId - The ID of the associated Sender.
 * @property {int} recipientId - The ID of the associated Recipient.
 * @property {float} price - The price associated with the Mmk User Blotter.
 * @property {boolean} action - The action associated with the Mmk User Blotter.
 * @property {float} dynamicRate - The dynamic rate associated with the Mmk User Blotter.
 * @property {float} amount - The amount associated with the Mmk User Blotter.
 * @property {int} sessionId - The ID of the associated Session.
 * @property {int} currencyId - The ID of the associated Currency.
 * @property {int} tenorId - The ID of the associated Tenor.
 */
const MmkUserBlotter = objectType({
  name: 'MmkUserBlotter',
  definition(t) {
    t.int('id')
    t.int('usId')
    t.string('market')
    t.int('senderId')
    t.int('recipientId')
    t.float('price')
    t.boolean('action')
    t.float('dynamicRate')
    t.float('amount')
    t.int('sessionId')
    t.int('currencyId')
    t.int('tenorId')

    t.field('sender', {
      type: 'UserTeamDetails',
      resolve: (parent, _, context) => {
        return context.prisma.userTeamDetails.findUnique({
          where: { id: parent.senderId },
        })
      },
    })

    t.field('recipient', {
      type: 'UserTeamDetails',
      resolve: (parent, _, context) => {
        return context.prisma.userTeamDetails.findUnique({
          where: { id: parent.recipientId },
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
 * Represents Mmk Full User Dynamic View in GraphQL.
 * @typedef {object} MmkFullUserDynamicView
 * @property {int} usId - The ID of the User Session.
 * @property {float} amount - The total amount associated with the User.
 * @property {float} avgLoan - The average loan amount associated with the User.
 * @property {float} avgDeposit - The average deposit amount associated with the User.
 * @property {int} sessionId - The ID of the associated Session.
 * @property {int} currencyId - The ID of the associated Currency.
 * @property {int} tenorId - The ID of the associated Tenor.
 */
const MmkFullUserDynamicView = objectType({
  name: 'MmkFullUserDynamicView',
  definition(t) {
    t.int('usId')
    t.float('amount')
    t.float('avgLoan')
    t.float('avgDeposit')
    t.int('sessionId')
    t.int('currencyId')
    t.int('tenorId')
    t.int('teamId')
    t.string('name')

    t.field('userTeam', {
      type: 'UserTeamDetails',
      resolve: (parent, _, context) => {
        return context.prisma.userTeamDetails.findUnique({
          where: { id: parent.usId },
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
 * Represents Mmk Last Session Rate in GraphQL.
 * @typedef {object} MmkLastSessionRate
 * @property {int} id - The ID of the Mmk Last Session Rate.
 * @property {float} rate - The rate associated with the Mmk Last Session Rate.
 * @property {int} state - The state associated with the Mmk Last Session Rate.
 * @property {int} sessionId - The ID of the associated Session.
 * @property {int} currencyId - The ID of the associated Currency.
 * @property {int} tenorId - The ID of the associated Tenor.
 * @property {DateTime} date - The timestamp associated with the Mmk Last Session Rate.
 */
const MmkLastSessionRate = objectType({
  name: 'MmkLastSessionRate',
  definition(t) {
    t.int('id')
    t.float('rate')
    t.int('state')
    t.int('sessionId')
    t.int('currencyId')
    t.int('tenorId')
    t.field('date', { type: 'DateTime' })

    t.field('session', {
      type: 'Session',
      resolve: (parent, _, context) => {
        return context.prisma.session.findUnique({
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
 * Represents Mmk Central Rate in GraphQL.
 * @typedef {object} MmkCentralRate
 * @property {float} loan - The loan associated with the Mmk Central Rate.
 * @property {float} deposit - The deposit associated with the Mmk Central Rate.
 * @property {int} sessionId - The ID of the associated Session.
 * @property {int} currencyId - The ID of the associated Currency.
 * @property {int} tenorId - The ID of the associated Tenor.
 * @property {int} state - The state associated with the Mmk Central Rate.
 */
const MmkCentralRate = objectType({
  name: 'MmkCentralRate',
  definition(t) {
    t.float('loan')
    t.float('deposit')
    t.int('sessionId')
    t.int('currencyId')
    t.int('tenorId')
    t.int('state')

    t.field('session', {
      type: 'Session',
      resolve: (parent, _, context) => {
        return context.prisma.session.findUnique({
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
 * Represents Mmk Dynamic Rate in GraphQL.
 * @typedef {object} MmkDynamicRate
 * @property {int} usId - The ID of the User Session.
 * @property {float} dynamicPnl - The dynamic PNL associated with the User.
 * @property {int} sessionId - The ID of the associated Session.
 * @property {int} currencyId - The ID of the associated Currency.
 * @property {int} tenorId - The ID of the associated Tenor.
 * @property {float} amount - The total amount associated with the User.
 */
const MmkDynamicRate = objectType({
  name: 'MmkDynamicRate',
  definition(t) {
    t.int('usId')
    t.float('dynamicPnl')
    t.int('sessionId')
    t.int('currencyId')
    t.int('tenorId')
    t.float('amount')

    t.field('userTeam', {
      type: 'UserTeamDetails',
      resolve: (parent, _, context) => {
        return context.prisma.userTeamDetails.findUnique({
          where: { id: parent.usId },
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
 * Represents Mmk Rank in GraphQL.
 * @typedef {object} MmkRank
 * @property {int} rank - The rank associated with the Mmk Rank.
 * @property {int} userTeamId - The ID of the associated User Session.
 * @property {float} dynamicPnl - The dynamic PNL associated with the Mmk Rank.
 * @property {float} staticPnl - The static PNL associated with the Mmk Rank.
 * @property {int} sessionId - The ID of the associated Session.
 * @property {float} position - The position associated with the Mmk Rank.
 */
const MmkRank = objectType({
  name: 'MmkRank',
  definition(t) {
    t.nonNull.int('rank')
    t.int('userTeamId')
    t.float('dynamicPnl')
    t.float('staticPnl')
    t.int('sessionId')
    t.float('position')
    t.int('teamId')
    t.field('team', {
      type: 'Team',
      resolve: (parent, _, context) => {
        return context.prisma.team.findFirst({
          where: { id: parent.teamId },
        })
      },
    })
    t.field('userTeam', {
      type: 'UserTeamDetails',
      resolve: (parent, _, context) => {
        const result = context.prisma.userTeamDetails.findFirst({
          where: { id: parent.userTeamId },
        })

        return result ? result : null
      },
    })

    t.field('session', {
      type: 'Session',
      resolve: (parent, _, context) => {
        return context.prisma.session.findUnique({
          where: { id: parent.sessionId },
        })
      },
    })
  },
})

/**
 * Represents a position in the MMK game.
 * @typedef {object} MmkPosition
 * @property {int} id - The ID of the position.
 * @property {int} userTeamId - The ID of the associated User Session.
 * @property {int} sessionId - The ID of the associated Session.
 * @property {int} currencyId - The ID of the currency.
 * @property {int} teamId - The ID of the team.
 * @property {string} name - The name of the position.
 * @property {int} tenorId - The ID of the tenor.
 * @property {Tenor} tenor - The tenor associated with the position.
 * @property {float} staticPnl - The static PNL associated with the position.
 * @property {float} dynamicPnl - The dynamic PNL associated with the position.
 * @property {float} position - The position associated with the position.
 * @property {float} realStaticPnl - The real static PNL associated with the position.
 * @property {float} realDynamicPnl - The real dynamic PNL associated with the position.
 * @property {float} realPosition - The real position associated with the position.
 * @property {float} avgLoan - The average loan associated with the position.
 * @property {float} avgDeposit - The average deposit associated with the position.
 */
const MmkPosition = objectType({
  name: 'MmkPosition',
  definition(t) {
    t.nonNull.int('id')
    t.int('userTeamId')
    t.int('sessionId')
    t.int('currencyId')
    t.int('teamId')
    t.string('name')
    t.int('tenorId')
    t.field('tenor', {
      type: 'Tenor',
      resolve: (parent, _, context) => {
        return context.prisma.tenor.findUnique({
          where: { id: parent.tenorId },
        })
      },
    })
    t.float('staticPnl')
    t.float('dynamicPnl')
    t.float('position')
    t.float('realStaticPnl')
    t.float('realDynamicPnl')
    t.float('realPosition')
    t.float('avgLoan')
    t.float('avgDeposit')
  },
})
/**
 * Represents a view of the best market rate for MMK currency.
 * @typedef {object} MmkRealBestMarket
 * @property {int} id - The ID of the best market rate.
 * @property {float} deposit - The deposit rate.
 * @property {float} loan - The loan rate.
 * @property {int} currencyId - The ID of the currency.
 * @property {int} userTeamId - The ID of the user session.
 * @property {int} userId - The ID of the user.
 * @property {string} email - The email of the user.
 * @property {boolean} baned - Indicates if the user is banned.
 * @property {DateTime} created - The date and time when the record was created.
 * @property {DateTime} lastLogin - The date and time of the last login (nullable).
 * @property {string} currencyName - The name of the currency.
 * @property {string} fullname - The full name of the user.
 * @property {int} sessionId - The ID of the session.
 * @property {int} tenorId - The ID of the tenor.
 * @property {boolean} type - The type of the market.
 */
const MmkRealBestMarket = objectType({
  name: 'MmkRealBestMarket',
  definition(t) {
    t.nonNull.int('id')
    t.float('deposit')
    t.float('loan')
    t.nonNull.int('currencyId')
    t.nonNull.int('userTeamId')
    t.nonNull.int('userId')
    t.string('email')
    t.boolean('baned')
    t.field('created', { type: 'DateTime' })
    t.nonNull.field('lastLogin', { type: 'DateTime' })
    t.string('currencyName')
    t.string('fullname')
    t.nonNull.int('sessionId')
    t.nonNull.int('tenorId')
    t.boolean('type')
  },
})

/**
 * Represents the last quotation of a team in the market.
 * @typedef {object} MmkTeamLastQuotation
 * @property {int} id - The ID of the last quotation.
 * @property {float} deposit - The deposit rate.
 * @property {float} loan - The loan rate.
 * @property {int} currencyId - The ID of the currency.
 * @property {string} currencyName - The name of the currency.
 * @property {int} userTeamId - The ID of the user session.
 * @property {int} teamId - The ID of the team.
 * @property {string} name - The name of the team.
 * @property {int} sessionId - The ID of the session.
 * @property {int} tenorId - The ID of the tenor.
 * @property {int} tenor - The tenor.
 */
const MmkTeamLastQuotation = objectType({
  name: 'MmkTeamLastQuotation',
  definition(t) {
    t.nonNull.int('id')
    t.float('deposit')
    t.float('loan')
    t.int('currencyId')
    t.string('currencyName')
    t.int('userTeamId')
    t.int('teamId')
    t.string('name')
    t.int('sessionId')
    t.int('tenorId')
    t.int('tenor')
  },
})

/**
 * Represents the market rate of a team.
 * @typedef {object} MmkTeamMarketRate
 * @property {int} id - The ID of the market rate.
 * @property {float} deposit - The deposit rate.
 * @property {float} loan - The loan rate.
 * @property {int} currencyId - The ID of the currency.
 * @property {string} currencyName - The name of the currency.
 * @property {int} userTeamId - The ID of the user session.
 * @property {int} teamId - The ID of the team.
 * @property {string} name - The name of the team.
 * @property {int} sessionId - The ID of the session.
 * @property {int} tenorId - The ID of the tenor.
 * @property {int} tenor - The tenor.
 */
const MmkTeamMarketRate = objectType({
  name: 'MmkTeamMarketRate',
  definition(t) {
    t.nonNull.int('id')
    t.float('deposit')
    t.float('loan')
    t.int('currencyId')
    t.string('currencyName')
    t.int('userTeamId')
    t.int('teamId')
    t.string('name')
    t.int('sessionId')
    t.int('tenorId')
    t.int('tenor')
  },
})

/**
 * Represents a team negotiate mmk.
 * @typedef {object} TeamNegotiateMmk
 * @property {int} id - The ID of the team negotiate mmk.
 * @property {float} deposit - The deposit rate.
 * @property {float} loan - The loan rate.
 * @property {int} notify - The notify status.
 * @property {boolean} finished - The finished status.
 * @property {int} recipient - The ID of the recipient.
 * @property {int} recipientTeamId - The ID of the recipient team.
 * @property {string} recipientTeamName - The name of the recipient team.
 * @property {int} senderId - The ID of the sender.
 * @property {int} senderTeamId - The ID of the sender team.
 * @property {string} senderTeamName - The name of the sender team.
 * @property {int} transactionId - The ID of the transaction.
 * @property {int} tenorId - The ID of the tenor.
 * @property {int} tenor - The tenor.
 */
const TeamNegotiateMmk = objectType({
  name: 'TeamNegotiateMmk',
  definition(t) {
    t.nonNull.int('id')
    t.float('deposit')
    t.float('loan')
    t.int('notify')
    t.boolean('finished')
    t.int('recipient')
    t.int('recipientTeamId')
    t.string('recipientTeamName')
    t.int('senderId')
    t.int('senderTeamId')
    t.string('senderTeamName')
    t.int('transactionId')
    t.int('tenorId')
    t.int('tenor')
  },
})

/**
 * Represents a transaction in the mmk market.
 * @typedef {object} AdminMmkTransaction
 * @property {int} id - The ID of the transaction.
 * @property {int} transactionId - The ID of the transaction.
 * @property {float} amount - The amount of the transaction.
 * @property {float} price - The price of the transaction.
 * @property {int} adminId - The ID of the admin.
 * @property {int} userMmkRateId - The ID of the user mmk rate.
 * @property {DateTime} time - The time of the transaction.
 */
const AdminMmkTransaction = objectType({
  name: 'AdminMmkTransaction',
  definition(t) {
    t.nonNull.int('id')
    t.int('transactionId')
    t.float('amount')
    t.float('price')
    t.int('adminId')
    t.int('userMmkRateId')
    t.field('time', { type: 'DateTime' })

    t.nonNull.field('mmkTransaction', {
      type: 'MmkTransaction',
      resolve: (parent, _, context) => {
        return context.prisma.mmkTransaction.findUnique({
          where: { id: parent.transactionId },
        })
      },
    })

    t.nonNull.field('mmkUserRate', {
      type: 'MmkRate',
      resolve: (parent, _, context) => {
        return context.prisma.mmkRate.findUnique({
          where: { id: parent.mmkUserRateId },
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
 * Represents a general mmk quotation.
 * @typedef {object} GeneralMmkQuotation
 * @property {int} id - The ID of the quotation.
 * @property {float} deposit - The deposit rate.
 * @property {float} loan - The loan rate.
 * @property {int} tenorId - The ID of the tenor.
 * @property {int} userTeamId - The ID of the user team.
 * @property {int} teamId - The ID of the team.
 * @property {string} teamName - The name of the team.
 * @property {int} sessionId - The ID of the session.
 * @property {int} currencyId - The ID of the currency.
 * @property {string} name - The name of the currency.
 * @property {int} userId - The ID of the user.
 * @property {string} fullname - The full name of the user.
 * @property {string} email - The email of the user.
 * @property {boolean} baned - The baned status.
 * @property {DateTime} lastLogin - The last login time of the user.
 * @property {DateTime} created - The time of the quotation creation.
 * @property {DateTime} date - The time of the quotation.
 */
const GeneralMmkQuotation = objectType({
  name: 'GeneralMmkQuotation',
  definition(t) {
    t.nonNull.int('id')
    t.float('deposit')
    t.float('loan')
    t.int('tenorId')
    t.int('userTeamId')
    t.int('teamId')
    t.string('teamName')
    t.int('sessionId')
    t.int('currencyId')
    t.string('name')
    t.int('userId')
    t.string('fullname')
    t.string('email')
    t.boolean('baned')
    t.field('lastLogin', { type: 'DateTime' })
    t.field('created', { type: 'DateTime' })
    t.field('date', { type: 'DateTime' })
  },
})

/**
 * Represents a best rate history in the mmk market.
 * @typedef {object} MmkBestRateHistory
 * @property {int} id - The ID of the best rate history.
 * @property {int} mmkRateId - The ID of the mmk rate.
 * @property {float} deposit - The deposit rate.
 * @property {float} loan - The loan rate.
 * @property {int} tenorId - The ID of the tenor.
 * @property {int} currencyId - The ID of the currency.
 * @property {int} userTeamId - The ID of the user team.
 * @property {boolean} type - The type of the best rate history.
 * @property {int} sessionId - The ID of the session.
 * @property {int} teamId - The ID of the team.
 * @property {string} name - The name of the team.
 */
const MmkBestRateHistory = objectType({
  name: 'MmkBestRateHistory',
  definition(t) {
    t.int('id')
    t.int('mmkRateId')
    t.float('deposit')
    t.float('loan')
    t.int('tenorId')
    t.int('currencyId')
    t.int('userTeamId')
    t.boolean('type')
    t.int('sessionId')
    t.int('teamId')
    t.string('name')
    t.field('rate', {
      type: 'MmkRate',
      resolve: (parent, _, context) => {
        return context.prisma.mmkRate.findUnique({
          where: { id: parent.mmkRateId },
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
module.exports = {
  // tables
  SessionMmkRate,
  MmkTransaction,
  MmkRate,
  DirectMmk,
  NegotiateMmk,
  MmkCorporate,
  MmkCorporateDeal,
  BestMmkRate,
  MmkUserScore,
  // views
  MmkBestMarketRate,
  MmkQuotation,
  MmkLastQuotation,
  MmkTransactionRate,
  MmkBestDealers,
  MmkBlotter,
  MmkUserBlotter,
  MmkFullUserDynamicView,
  MmkLastSessionRate,
  MmkCentralRate,
  MmkDynamicRate,
  MmkRank,
  MmkPosition,
  MmkMarketRate,
  MmkRealBestMarket,
  AdminMmkTransaction,
  MmkTeamLastQuotation,
  TeamNegotiateMmk,
  GeneralMmkQuotation,
  MmkBestRateHistory,
}
