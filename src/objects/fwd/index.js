const { objectType } = require('nexus')

// ****************************** FWD TABLES ******************************
// ******************************   START    ******************************

/**
 * Represents Fwd User Score in GraphQL.
 * @typedef {object} FwdUserScore
 * @property {int} id - The unique identifier for the Fwd User Score.
 * @property {float} avgAsk - The average ask value associated with the user score.
 * @property {float} avgBid - The average bid value associated with the user score.
 * @property {float} staticPnl - The static profit and loss associated with the user score.
 * @property {float} askCount - The count of ask transactions associated with the user score.
 * @property {float} bidCount - The count of bid transactions associated with the user score.
 * @property {UserTeam} userTeam - The associated User Session.
 * @property {Currency} currency - The associated Currency.
 * @property {Tenor} Tenor - The associated Tenor.
 */
const FwdUserScore = objectType({
  name: 'FwdUserScore',
  definition(t) {
    t.nonNull.int('id')
    t.float('avgAsk')
    t.float('avgBid')
    t.int('sessionCurrencyId')
    t.int('currencyId')
    t.float('staticPnl')
    t.float('askCount')
    t.float('bidCount')
    t.field('userTeam', {
      type: 'UserTeamDetails',
      resolve: (parent, _, context) => {
        return context.prisma.userTeamDetails.findUnique({
          where: { id: parent.userTeamId || undefined },
        })
      },
    })
    t.field('sessionCurrency', {
      type: 'SessionCurrency',
      resolve: (parent, _, context) => {
        return context.prisma.sessionCurrency.findUnique({
          where: { id: parent.sessionCurrencyId || undefined },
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
 * Represents a Forward Rate in GraphQL.
 * @typedef {object} FwdRate
 * @property {int} id - The unique identifier for the Forward Rate.
 * @property {float} buy - The spot buy rate.
 * @property {float} sell - The spot sell rate.
 * @property {int} spotCurrencyId - The ID of the spot currency.
 * @property {float} vDeposit - The deposit value.
 * @property {float} vLoan - The loan value.
 * @property {float} cvDeposit - The deposit currency value.
 * @property {float} cvLoan - The loan currency value.
 * @property {int} currencyIdValue - The currency ID value.
 * @property {int} currencyIdCv - The currency ID CV.
 * @property {int} tenorId - The tenor ID.
 * @property {int} userTeamId - The ID of the user session.
 * @property {DateTime} date - The date associated with the Forward Rate.
 * @property {DirectForward[]} directForward - The associated Direct Forwards.
 * @property {BestFwdRate[]} bestFwdRate - The associated Best Forward Rate.
 * @property {DirectSwap[]} directSwap - The associated Direct Swaps where the Forward Rate is the recipient.
 * @property {DirectSwap[]} directSwapSender - The associated Direct Swaps where the Forward Rate is the sender.
 * @property {NegotiateSwap[]} negotiateSwap - The associated Negotiate Swaps where the Forward Rate is the recipient.
 * @property {NegotiateSwap[]} negotiateSwapSender - The associated Negotiate Swaps where the Forward Rate is the sender.
 */
const FwdRate = objectType({
  name: 'FwdRate',
  definition(t) {
    t.nonNull.int('id')
    t.float('ask')
    t.float('bid')
    t.float('buy')
    t.float('sell')
    t.float('vDeposit')
    t.float('vLoan')
    t.float('cvDeposit')
    t.float('cvLoan')
    t.int('sessionCurrencyId')
    t.int('tenorId')
    t.int('userTeamId')
    t.field('date', { type: 'DateTime', defaultValue: 'now()' })
    t.list.field('directForward', {
      type: 'DirectForward',
      resolve: (parent, _, context) => {
        return context.prisma.directForward.findMany({
          where: { fwdRateId: parent.id || undefined },
        })
      },
    })
    t.list.field('bestFwdRate', {
      type: 'BestFwdRate',
      resolve: (parent, _, context) => {
        return context.prisma.bestFwdRate.findMany({
          where: { fwdRateId: parent.id || undefined },
        })
      },
    })
  },
})

/**
 * Represents Forward Transaction in GraphQL.
 * @typedef {object} FwdTransaction
 * @property {int} id - The ID of the Forward Transaction.
 * @property {boolean} type - The type of the Forward Transaction.
 * @property {DateTime} time - The time associated with the Forward Transaction.
 * @property {int} bestFwdRateAskId - The ID of the best ask Forward Rate associated with the transaction.
 * @property {int} bestFwdRateBidId - The ID of the best bid Forward Rate associated with the transaction.
 */
const FwdTransaction = objectType({
  name: 'FwdTransaction',
  definition(t) {
    t.int('id')
    t.boolean('type')
    t.field('time', { type: 'DateTime' })
    t.int('bestFwdRateAskId')
    t.int('bestFwdRateBidId')
    t.field('bestFwdRateAsk', {
      type: 'FwdRate',
      resolve: (parent, _, context) => {
        return context.prisma.fwdRate.findUnique({
          where: { id: parent.bestFwdRateAskId || undefined },
        })
      },
    })
    t.field('bestFwdRateBid', {
      type: 'FwdRate',
      resolve: (parent, _, context) => {
        return context.prisma.fwdRate.findUnique({
          where: { id: parent.bestFwdRateBidId || undefined },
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
    t.field('negotiate', {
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
 * @property {int} FwdRateId - The ID of the associated Forward Rate.
 * @property {int} recipientId - The ID of the recipient.
 * @property {currency} Currency - The Session Currency associated with this direct forward.
 * @property {transaction} Transaction - The Transaction associated with this direct forward.
 * @property {fwdRate} FwdRate - The Forward Rate associated with this direct forward.
 * @property {userTeam} UserTeam - The User Session associated with this direct forward.
 */
const DirectForward = objectType({
  name: 'DirectForward',
  definition(t) {
    t.int('id')
    t.int('transactionId')
    t.int('fwdRateId')
    t.int('recipientId')
    t.list.float('pnlStatic')

    t.field('transaction', {
      type: 'FwdTransaction',
      resolve: (parent, _, context) => {
        return context.prisma.fwdTransaction.findUnique({
          where: { id: parent.transactionId },
        })
      },
    })

    t.field('fwdRate', {
      type: 'FwdRateView',
      resolve: (parent, _, context) => {
        return context.prisma.fwdRateView.findUnique({
          where: { id: parent.FwdRateId },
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
 * @property {userTeam} recipient - The User Session associated with the recipient.
 * @property {userTeam} sender - The User Session associated with the sender.
 * @property {transaction} transaction - The Transaction associated with this negotiation.
 * @property {tenor} tenor - The Tenor associated with this negotiation.
 */
const NegotiateForward = objectType({
  name: 'NegotiateForward',
  definition(t) {
    t.int('id')
    t.float('amount')
    t.float('buy')
    t.float('sell')
    t.list.float('pnlStatic')
    // t.float('ask', {
    //   resolve: async (parent, _, context) => {
    //     const tenor = await context.prisma.Tenor.findUnique({
    //       where: { id: parent.tenorId },
    //     })
    //     console.log(tenor)
    //     return forward_formula({
    //       spot: parent.sell,
    //       base: parent.vDeposit,
    //       quote: parent.cvloan,
    //       days: tenor.tenor,
    //     })
    //   },
    // })
    // t.float('bid', {
    //   resolve: async (parent, _, context) => {
    //     const tenor = await context.prisma.Tenor.findUnique({
    //       where: { id: parent.tenorId },
    //     })
    //     return forward_formula({
    //       spot: parent.buy,
    //       base: parent.vLoan,
    //       quote: parent.cvDeposit,
    //       days: tenor.tenor,
    //     })
    //   },
    // })
    t.float('vDeposit')
    t.float('vLoan')
    t.float('cvDeposit')
    t.float('cvLoan')
    t.int('notify')
    t.boolean('finished')
    t.int('recipientId')
    t.int('recipientTeamId')
    t.string('recipientTeamName')
    t.int('senderId')
    t.int('senderTeamId')
    t.string('senderTeamName')
    t.int('sessionCurrencyId')
    t.int('transactionId')
    t.int('tenorId')
    t.field('date', { type: 'DateTime' })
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
        return context.prisma.UserTeam.findUnique({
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
    t.field('sessionCurrency', {
      type: 'SessionCurrency',
      resolve: (parent, _, context) => {
        return context.prisma.sessionCurrency.findUnique({
          where: { id: parent.sessionCurrencyId },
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
    t.nonNull.int('id')
    t.float('amount')
    t.boolean('finished', { defaultValue: false })
    t.int('tenorId')
    t.int('sessionId')
    t.int('sessionCurrencyId')
    t.int('transactionId', { unique: true })
    t.list.float('pnlStatic')

    t.field('tenor', {
      type: 'Tenor',
      resolve: (parent, _, context) => {
        return context.prisma.tenor.findUnique({
          where: { id: parent.tenorId || undefined },
        })
      },
    })
    t.field('session', {
      type: 'Session',
      resolve: (parent, _, context) => {
        return context.prisma.session.findUnique({
          where: { id: parent.sessionId || undefined },
        })
      },
    })
    t.field('sessionCurrency', {
      type: 'SessionCurrency',
      resolve: (parent, _, context) => {
        return context.prisma.sessionCurrency.findUnique({
          where: { id: parent.sessionCurrencyId || undefined },
        })
      },
    })
    t.field('transaction', {
      type: 'FwdTransaction',
      resolve: (parent, _, context) => {
        return context.prisma.fwdTransaction.findUnique({
          where: { id: parent.transactionId || undefined },
        })
      },
    })
    t.list.field('forwardCorporateDeal', {
      type: 'ForwardCorporateDeal',
      resolve: (parent, _, context) => {
        return context.prisma.forwardCorporateDeal.findMany({
          where: { corporateId: parent.id },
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
    t.float('spot')
    t.float('deposit')
    t.float('loan')
    t.int('dealerId')
    t.int('corporateId')

    t.field('forwardCorporate', {
      type: 'ForwardCorporate', // Assuming you have a Corporate object type defined
      resolve: (parent, _, context) => {
        return context.prisma.forwardCorporate.findUnique({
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
 * Represents a Best Forward Rate in the system.
 * @typedef {object} BestFwdRate
 * @property {number} id - The unique identifier for the Best Forward Rate.
 * @property {boolean} type - The type of the Forward Rate.
 * @property {number} fwdRateId - The ID of the associated Forward Rate.
 * @property {FwdRate} fwdRate - The Forward Rate associated with this Best Forward Rate.
 * @property {FwdTransaction[]} fwdTransactionAsk - List of Forward Transactions for asking.
 * @property {FwdTransaction[]} fwdTransactionBid - List of Forward Transactions for bidding.
 */
const BestFwdRate = objectType({
  name: 'BestFwdRate',
  definition(t) {
    t.nonNull.int('id')
    t.boolean('type')
    t.int('fwdRateId')
    t.field('fwdRate', {
      type: 'FwdRate',
      resolve: (parent, _, context) => {
        return context.prisma.fwdRate.findUnique({
          where: { id: parent.fwdRateId || undefined },
        })
      },
    })
    t.list.field('fwdTransactionAsk', {
      type: 'FwdTransaction',
      resolve: (parent, _, context) => {
        return context.prisma.fwdTransaction.findMany({
          where: {
            fwdRateId: parent.fwdRateId || undefined,
            type: true,
          },
        })
      },
    })
    t.list.field('fwdTransactionBid', {
      type: 'FwdTransaction',
      resolve: (parent, _, context) => {
        return context.prisma.fwdTransaction.findMany({
          where: {
            fwdRateId: parent.fwdRateId || undefined,
            type: false,
          },
        })
      },
    })
  },
})

// ****************************** View TABLES ******************************
// ******************************   START    ******************************

/**
 * Represents Forward Rate View in GraphQL.
 * @typedef {object} FwdRateView
 * @property {int} id - The ID of the Forward Rate.
 * @property {float} bid - The bid rate.
 * @property {float} ask - The ask rate.
 * @property {int} currencyId - The ID of the associated Session Currency.
 * @property {int} userTeamId - The ID of the associated User Session.
 * @property {int} tenorId - The ID of the associated Tenor.
 * @property {Date} date - The date associated with the Forward Rate.
 * @property {currency} Currency - The Session Currency associated with these rate.
 * @property {userTeam} UserTeam - The User Session associated with these rate.
 * @property {tenor} Tenor - The Tenor associated with these rate.
 */
const FwdRateView = objectType({
  name: 'FwdRateView',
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
    t.int('userTeamId')
    t.int('sessionCurrencyId')
    t.int('currencyId')
    t.int('baseCurrencyId')
    t.string('currencyName')
    t.string('baseCurrencyName')
    t.field('date', { type: 'DateTime' })
    t.int('sessionId')
    t.int('tenorId')
    t.int('tenor')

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
 * Represents Forward Best Rate History in GraphQL.
 * @typedef {object} FwdBestRateHistory
 * @property {int} id - The ID of the Forward Best Rate History.
 * @property {int} fwdRateId - The ID of the associated Forward Rate.
 * @property {float} bid - The bid rate.
 * @property {float} ask - The ask rate.
 * @property {int} tenorId - The ID of the associated Tenor.
 * @property {int} currencyId - The ID of the associated Currency.
 * @property {int} userTeamId - The ID of the associated User Session.
 * @property {string} type - The type of the Forward Best Rate History.
 * @property {int} sessionId - The ID of the associated Session.
 */
const FwdBestRateHistory = objectType({
  name: 'FwdBestRateHistory',
  definition(t) {
    t.int('id')
    t.int('fwdRateId')
    t.float('bid')
    t.float('ask')
    t.int('tenorId')
    t.int('sessionCurrencyId')
    t.int('currencyId')
    t.int('baseCurrencyId')
    t.string('currencyName')
    t.string('baseCurrencyName')
    t.int('userTeamId')
    t.boolean('type')
    t.int('sessionId')

    t.field('fwdRate', {
      type: 'FwdRate',
      resolve: (parent, _, context) => {
        return context.prisma.fwdRate.findUnique({
          where: { id: parent.fwdRateId },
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
 * Represents Forward Forward Market Rate in GraphQL.
 * @typedef {object} FwdMarketRate
 * @property {int} id - The ID of the Forward Market Rate Quotation.
 * @property {float} bid - The bid rate associated with the Forward Market Rate.
 * @property {float} ask - The ask rate associated with the Forward Market Rate.
 * @property {int} currencyId - The ID of the associated Currency.
 * @property {int} userTeamId - The ID of the associated User Session.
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
    t.float('cvDeposit')
    t.float('vDeposit')
    t.float('cvLoan')
    t.float('vLoan')
    t.boolean('type')
    t.float('buy')
    t.float('sell')
    t.int('sessionCurrencyId')
    t.int('currencyId')
    t.int('baseCurrencyId')
    t.string('currencyName')
    t.string('baseCurrencyName')
    t.int('userTeamId')
    t.int('teamId')
    t.string('teamName')
    t.int('userId')
    t.string('email')
    t.boolean('baned')
    t.field('created', { type: 'DateTime' })
    t.field('lastLogin', { type: 'DateTime' })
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
 * @property {int} userTeamId - The ID of the associated User Session.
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
    t.float('vDeposit')
    t.float('vLoan')
    t.float('cvDeposit')
    t.float('cvLoan')
    t.float('buy')
    t.float('sell')
    t.int('sessionCurrencyId')
    t.int('currencyId')
    t.int('baseCurrencyId')
    t.string('currencyName')
    t.string('baseCurrencyName')
    t.int('userTeamId')
    t.int('userId')
    t.string('email')
    t.boolean('baned')
    t.field('created', { type: 'DateTime' })
    t.field('lastLogin', { type: 'DateTime' })
    t.string('fullname')
    t.int('sessionId')
    t.int('tenorId')
    t.int('tenor')
  },
})

/**
 * Represents Forward Best Market Rate in GraphQL.
 * @typedef {object} FwdBestMarketRate
 * @property {int} id - The ID of the Forward Best Market Rate.
 * @property {int} fwdRateId - The ID of the associated Forward Rate.
 * @property {float} bid - The bid rate.
 * @property {float} ask - The ask rate.
 * @property {string} type - The type of the Forward Best Market Rate.
 * @property {int} userTeamId - The ID of the associated User Session.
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
    t.int('id')
    t.int('bestFwdId')
    t.float('bid')
    t.float('ask')
    t.boolean('type')
    t.int('userId')
    t.string('email')
    t.boolean('baned')
    t.field('created', { type: 'DateTime' })
    t.field('lastLogin', { type: 'DateTime' })
    t.int('userTeamId')
    t.int('teamId')
    t.string('teamName')
    t.int('sessionCurrencyId')
    t.int('currencyId')
    t.int('baseCurrencyId')
    t.string('currencyName')
    t.string('baseCurrencyName')
    t.int('tenorId')
    t.int('sessionId')
    t.string('fullname')
    t.int('market')
    t.field('fwdRate', {
      type: 'FwdRate',
      resolve: (parent, _, context) => {
        return context.prisma.fwdRate.findUnique({
          where: { id: parent.fwdRateId },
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
 * @property {int} currencyId - The ID of the associated Currency.
 * @property {int} userTeamId - The ID of the associated User Session.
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
    t.float('vDeposit')
    t.float('vLoan')
    t.float('cvDeposit')
    t.float('cvLoan')
    t.float('buy')
    t.float('sell')
    t.int('sessionCurrencyId')
    t.int('currencyId')
    t.int('baseCurrencyId')
    t.string('currencyName')
    t.string('baseCurrencyName')
    t.int('userTeamId')
    t.int('userId')
    t.string('email')
    t.boolean('baned')
    t.field('created', { type: 'DateTime' })
    t.field('lastLogin', { type: 'DateTime' })
    t.string('fullname')
    t.int('sessionId')
    t.int('tenorId')
    t.string('tenor')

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
    t.float('spot')
    t.float('deposit')
    t.float('loan')
    t.float('price')
    t.int('dealerId')
    t.int('teamId')
    t.string('teamName')
    t.int('sessionId')
    t.field('time', { type: 'DateTime' })
    t.string('type')
    t.int('tenorId')
    t.int('sessionCurrencyId')
    t.int('currencyId')
    t.int('baseCurrencyId')
    t.string('currencyName')
    t.string('baseCurrencyName')

    t.field('transaction', {
      type: 'FwdTransaction',
      resolve: (parent, _, context) => {
        return context.prisma.fwdTransaction.findUnique({
          where: { id: parent.transactionId },
        })
      },
    })

    t.field('dealer', {
      type: 'UserTeamDetails',
      resolve: (parent, _, context) => {
        return context.prisma.userTeamDetails.findUnique({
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
 * Represents Forward Blotter in GraphQL.
 * @typedef {object} FwdBlotter
 * @property {int} id - The ID of the Forward Blotter.
 * @property {string} action - The action associated with the Forward Blotter.
 * @property {float} bid - The bid rate.
 * @property {float} ask - The ask rate.
 * @property {float} amount - The amount associated with the Forward Blotter.
 * @property {int} recipientId - The ID of the recipient.
 * @property {string} fullnameRecipient - The full name of the recipient.
 * @property {int} senderId - The ID of the sender.
 * @property {string} fullnameSender - The full name of the sender.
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
    t.nonNull.int('id')
    t.boolean('action')
    t.float('cvDeposit')
    t.float('cvLoan')
    t.float('vDeposit')
    t.float('vLoan')
    t.float('buy')
    t.float('sell')
    t.float('bid')
    t.float('ask')
    t.float('amount')
    t.float('price')
    t.int('recipientId')
    t.int('recipientTeamId')
    t.string('recipientTeamName')
    t.string('fullnameRecipient')
    t.int('senderId')
    t.int('senderTeamId')
    t.string('senderTeamName')
    t.string('fullnameSender')
    t.int('tenorId')
    t.int('tenor')
    t.boolean('finished')
    t.string('market')
    t.int('sessionCurrencyId')
    t.int('currencyId')
    t.int('baseCurrencyId')
    t.string('currencyName')
    t.string('baseCurrencyName')
    t.field('time', { type: 'DateTime' })
    t.int('sessionId')
    t.boolean('isHedged')
    t.boolean('isDeposit')
    t.float('deposit')
    t.boolean('isLoan')
    t.float('loan')
    t.boolean('isSpot')
    t.float('spot')
    t.int('hedgedId')
    t.list.float('pnlStatic')

    t.field('recipient', {
      type: 'UserTeamDetails',
      resolve: (parent, _, context) => {
        return context.prisma.userTeamDetails.findUnique({
          where: { id: parent.recipient },
        })
      },
    })

    t.field('sender', {
      type: 'UserTeamDetails',
      resolve: (parent, _, context) => {
        return context.prisma.userTeamDetails.findUnique({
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
    t.int('sessionCurrencyId')
    t.int('currencyId')
    t.int('baseCurrencyId')
    t.string('currencyName')
    t.string('baseCurrencyName')
    t.int('tenorId')

    t.field('userTeam', {
      type: 'UserTeamDetails',
      resolve: (parent, _, context) => {
        return context.prisma.userTeamDetails.findUnique({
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
 * Represents a view containing full dynamic information for a Forward User in the system.
 * @typedef {object} FwdFullUserDynamicView
 * @property {int} usId - The unique identifier for the Forward User.
 * @property {float} amount - The amount associated with the Forward User.
 * @property {float} avgBid - The average bid value associated with the Forward User.
 * @property {float} avgAsk - The average ask value associated with the Forward User.
 * @property {int} sessionId - The ID of the associated session.
 * @property {int} currencyId - The ID of the associated currency.
 * @property {int} tenorId - The ID of the associated tenor.
 */
const FwdFullUserDynamicView = objectType({
  name: 'FwdFullUserDynamicView',
  definition(t) {
    t.nonNull.int('usId')
    t.float('amount')
    t.float('avgBid')
    t.float('avgAsk')
    t.nonNull.int('sessionId')
    t.int('sessionCurrencyId')
    t.int('currencyId')
    t.int('baseCurrencyId')
    t.string('currencyName')
    t.string('baseCurrencyName')
    t.nonNull.int('tenorId')
  },
})

/**
 * Represents Forward Central Rate in GraphQL.
 * @typedef {object} FwdCentralRate
 * @property {float} bid - The bid rate.
 * @property {float} ask - The ask rate.
 * @property {int} sessionId - The ID of the associated Session.
 * @property {int} currencyId - The ID of the associated Currency.
 * @property {int} tenorId - The ID of the associated Tenor.
 */
const FwdCentralRate = objectType({
  name: 'FwdCentralRate',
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

    t.field('userTeam', {
      type: 'UserTeamDetails',
      resolve: (parent, _, context) => {
        return context.prisma.userTeamDetails.findUnique({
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
 * @property {int} userTeamId - The ID of the associated User Session.
 * @property {float} dynamicPnl - The dynamic PnL associated with the Forward Rank.
 * @property {float} staticPnl - The static PnL associated with the Forward Rank.
 * @property {int} sessionId - The ID of the associated Session.
 * @property {float} position - The position associated with the Forward Rank.
 */
const FwdRank = objectType({
  name: 'FwdRank',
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
        return context.prisma.userTeamDetails.findFirst({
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
 * Represents Forward Position in GraphQL.
 * @typedef {object} FwdPosition
 * @property {int} id - The ID of the Forward Position.
 * @property {int} userTeamId - The ID of the associated User Session.
 * @property {int} sessionId - The ID of the associated Session.
 * @property {int} sessionCurrencyId - The ID of the associated Session Currency.
 * @property {int} currencyId - The ID of the associated Currency.
 * @property {int} baseCurrencyId - The ID of the associated Base Currency.
 * @property {string} currencyName - The name of the associated Currency.
 * @property {string} baseCurrencyName - The name of the associated Base Currency.
 * @property {int} tenorId - The ID of the associated Tenor.
 * @property {int} teamId - The ID of the associated User Team.
 * @property {string} teamName - The name of the associated User Team.
 * @property {float} staticPnl - The static PnL associated with the Forward Position.
 * @property {float} dynamicPnl - The dynamic PnL associated with the Forward Position.
 * @property {float} position - The position associated with the Forward Position.
 * @property {float} avgAsk - The average ask associated with the Forward Position.
 * @property {float} avgBid - The average bid associated with the Forward Position.
 * @property {Tenor} tenor - The associated Tenor.
 */
const FwdPosition = objectType({
  name: 'FwdPosition',
  definition(t) {
    t.nonNull.int('id')
    t.int('userTeamId')
    t.int('sessionId')
    t.int('sessionCurrencyId')
    t.int('currencyId')
    t.int('baseCurrencyId')
    t.string('currencyName')
    t.string('baseCurrencyName')
    t.int('tenorId')
    t.int('teamId')
    t.string('teamName')
    t.float('staticPnl')
    t.float('dynamicPnl')
    t.float('position')
    t.float('avgAsk')
    t.float('avgBid')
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
 * Represents Session Forward Rate in GraphQL.
 * @typedef {object} SessionFwdRate
 * @property {int} id - The ID of the Session Forward Rate.
 * @property {float} rate - The rate associated with the Session Forward Rate.
 * @property {float} vRate - The vRate associated with the Session Forward Rate.
 * @property {float} cvRate - The cvRate associated with the Session Forward Rate.
 * @property {int} state - The state associated with the Session Forward Rate.
 * @property {int} sessionId - The ID of the associated Session.
 * @property {int} sessionCurrencyId - The ID of the associated Session Currency.
 * @property {int} tenorId - The ID of the associated Tenor.
 * @property {DateTime} date - The timestamp associated with the Session Forward Rate.
 * @property {Currency} currency - The associated Currency.
 * @property {SessionCurrency} sessionCurrency - The associated Session Currency.
 * @property {Tenor} tenor - The associated Tenor.
 */
const SessionFwdRate = objectType({
  name: 'SessionFwdRate',
  definition(t) {
    t.nonNull.int('id')
    t.float('rate')
    t.float('vRate')
    t.float('cvRate')
    t.int('state')
    t.int('sessionId')
    t.int('sessionCurrencyId')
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
  },
})
/**
 * Represents Fair Value in GraphQL.
 * @typedef {object} FairValue
 * @property {int} id - The ID of the Fair Value entry.
 * @property {int} sessionId - The ID of the session associated with the Fair Value.
 * @property {float} ask - The ask value associated with the Fair Value.
 * @property {float} sell - The sell value associated with the Fair Value.
 * @property {float} buy - The buy value associated with the Fair Value.
 * @property {float} bid - The bid value associated with the Fair Value.
 * @property {int} tenorId - The ID of the tenor associated with the Fair Value.
 * @property {int} currencyId - The ID of the currency associated with the Fair Value.
 * @property {float} defaultDeposit - The default deposit associated with the Fair Value.
 * @property {float} counterLoan - The counter loan associated with the Fair Value.
 * @property {float} counterDeposit - The counter deposit associated with the Fair Value.
 * @property {float} defaultLoan - The default loan associated with the Fair Value.
 * @property {int} defDepoId - The ID of the default deposit associated with the Fair Value.
 * @property {int} cvLoanId - The ID of the counter loan associated with the Fair Value.
 * @property {int} cvDepoId - The ID of the counter deposit associated with the Fair Value.
 * @property {int} defLoanId - The ID of the default loan associated with the Fair Value.
 * @property {int} spotAskId - The ID of the spot ask associated with the Fair Value.
 * @property {int} spotBidId - The ID of the spot bid associated with the Fair Value.
 */
const FairValue = objectType({
  name: 'FairValue',
  definition(t) {
    t.nonNull.int('id')
    t.nonNull.int('sessionId')
    t.float('ask')
    t.float('sell')
    t.float('buy')
    t.float('bid')
    t.nonNull.int('tenorId')
    t.nonNull.int('currencyId')
    t.nonNull.int('baseCurrencyId')
    t.nonNull.int('sessionCurrencyId')
    t.float('vDeposit')
    t.float('cvLoan')
    t.float('cvDeposit')
    t.float('vLoan')
    t.int('vDepositId')
    t.int('cvLoanId')
    t.int('cvDepositId')
    t.int('vLoanId')
    t.int('spotAskId')
    t.int('spotBidId')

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
  },
})

/**
 * Represents Real Forward Rate in GraphQL.
 * @typedef {object} RealForwardRate
 * @property {int} id - The ID of the Real Forward Rate.
 * @property {int} mmkUserRateValueId - The ID of the related mmkUserRateValue.
 * @property {int} mmkUserRateCvId - The ID of the related mmkUserRateCv.
 * @property {int} rateId - The ID of the related rate.
 * @property {int} userTeamId - The ID of the associated User Session.
 */
const RealForwardRate = objectType({
  name: 'RealForwardRate',
  definition(t) {
    t.nonNull.int('id')
    t.nonNull.int('mmkUserRateValueId')
    t.nonNull.int('mmkUserRateCvId')
    t.nonNull.int('rateId')
    t.nonNull.int('userTeamId')
  },
})

/**
 * Represents a view of the best market rate for forward currency.
 * @typedef {object} FwdRealBestMarket
 * @property {int} id - The ID of the best market rate.
 * @property {float} bid - The bid rate.
 * @property {float} ask - The ask rate.
 * @property {int} currencyId - The ID of the currency.
 * @property {int} userTeamId - The ID of the user session.
 * @property {int} userId - The ID of the user.
 * @property {string} email - The email of the user.
 * @property {boolean} baned - Indicates if the user is banned.
 * @property {DateTime} created - The date and time when the record was created.
 * @property {DateTime} lastLogin - The date and time of the last login.
 * @property {string} currencyName - The name of the currency.
 * @property {string} fullname - The full name of the user.
 * @property {int} sessionId - The ID of the session.
 * @property {int} tenorId - The ID of the tenor.
 * @property {boolean} type - The type of the market.
 */
const FwdRealBestMarket = objectType({
  name: 'FwdRealBestMarket',
  definition(t) {
    t.nonNull.int('id')
    t.float('bid')
    t.float('ask')
    t.nonNull.int('currencyId')
    t.int('sessionCurrencyId')
    t.int('baseCurrencyId')
    t.string('currencyName')
    t.string('baseCurrencyName')
    t.nonNull.int('userTeamId')
    t.nonNull.int('userId')
    t.string('email')
    t.boolean('baned')
    t.field('created', { type: 'DateTime' })
    t.field('lastLogin', { type: 'DateTime' })
    t.string('fullname')
    t.nonNull.int('sessionId')
    t.nonNull.int('tenorId')
    t.boolean('type')
  },
})

/**
 * Represents a Fwd User Score View in GraphQL.
 * @typedef {object} FwdUserScoreView
 * @property {int} id - The unique identifier for the Fwd User Score View.
 * @property {float} avgAsk - The average ask value associated with the user score.
 * @property {float} avgBid - The average bid value associated with the user score.
 * @property {float} staticPnl - The static profit and loss associated with the user score.
 * @property {float} askCount - The count of ask transactions associated with the user score.
 * @property {float} bidCount - The count of bid transactions associated with the user score.
 * @property {int} amount - The amount of the user score.
 * @property {int} currencyId - The ID of the currency.
 * @property {int} userTeamId - The ID of the user session.
 * @property {int} tenorId - The ID of the tenor.
 * @property {int} teamId - The ID of the team.
 * @property {string} teamName - The name of the team.
 * @property {int} baseCurrencyId - The ID of the base currency.
 * @property {int} defaultCurrencyId - The ID of the default currency.
 * @property {Currency} currency - The associated Currency.
 * @property {UserTeamDetails} userTeam - The associated User Session.
 * @property {Tenor} tenor - The associated Tenor.
 */
const FwdUserScoreView = objectType({
  name: 'FwdUserScoreView',
  definition(t) {
    t.int('id')
    t.float('avgAsk')
    t.float('avgBid')
    t.float('staticPnl')
    t.float('askCount')
    t.float('bidCount')
    t.int('amount')
    t.int('sessionCurrencyId')
    t.int('currencyId')
    t.int('userTeamId')
    t.int('tenorId')
    t.int('teamId')
    t.string('teamName')
    t.int('baseCurrencyId')
    t.int('defaultCurrencyId')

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
 * Represents a Fwd Hedged in GraphQL.
 * @typedef {object} FwdHedged
 * @property {int} id - The unique identifier for the Fwd Hedged.
 * @property {boolean} action - The action of the hedged.
 * @property {float} sell - The sell rate of the hedged.
 * @property {float} buy - The buy rate of the hedged.
 * @property {float} vLoan - The virtual loan of the hedged.
 * @property {int} vDepositId - The ID of the virtual deposit associated with the hedged.
 * @property {float} cvLoan - The cash value loan of the hedged.
 * @property {float} cvDeposit - The cash value deposit of the hedged.
 * @property {float} ask - The ask rate of the hedged.
 * @property {float} bid - The bid rate of the hedged.
 * @property {float} amount - The amount of the hedged.
 * @property {int} recipientId - The ID of the recipient of the hedged.
 * @property {int} recipientTeamId - The ID of the recipient team of the hedged.
 * @property {string} recipientTeamName - The name of the recipient team of the hedged.
 * @property {string} fullnameRecipient - The full name of the recipient of the hedged.
 * @property {int} senderId - The ID of the sender of the hedged.
 * @property {int} senderTeamId - The ID of the sender team of the hedged.
 * @property {string} senderTeamName - The name of the sender team of the hedged.
 * @property {string} fullnameSender - The full name of the sender of the hedged.
 * @property {int} tenorId - The ID of the tenor of the hedged.
 * @property {int} tenor - The tenor of the hedged.
 * @property {boolean} finished - Indicates if the hedged is finished.
 * @property {string} market - The market of the hedged.
 * @property {int} sessionCurrencyId - The ID of the session currency of the hedged.
 * @property {int} baseCurrencyId - The ID of the base currency of the hedged.
 * @property {string} baseCurrencyName - The name of the base currency of the hedged.
 * @property {int} currencyId - The ID of the currency of the hedged.
 * @property {string} currencyName - The name of the currency of the hedged.
 * @property {boolean} isHedged - Indicates if the hedged is hedged.
 * @property {boolean} isDeposit - Indicates if the hedged is a deposit.
 * @property {float} deposit - The deposit amount of the hedged.
 * @property {boolean} isLoan - Indicates if the hedged is a loan.
 * @property {float} loan - The loan amount of the hedged.
 * @property {boolean} isSpot - Indicates if the hedged is a spot.
 * @property {float} spot - The spot amount of the hedged.
 * @property {int} hedgedId - The ID of the hedged.
 * @property {DateTime} time - The date and time when the hedged was created.
 * @property {int} sessionId - The ID of the session of the hedged.
 */
const FwdHedged = objectType({
  name: 'FwdHedged',
  definition(t) {
    t.nonNull.int('id')
    t.boolean('action')
    t.float('sell')
    t.float('buy')
    t.float('vLoan')
    t.int('vDepositId')
    t.float('cvLoan')
    t.float('cvDeposit')
    t.float('ask')
    t.float('bid')
    t.float('amount')
    t.int('recipientId')
    t.int('recipientTeamId')
    t.string('recipientTeamName')
    t.string('fullnameRecipient')
    t.int('senderId')
    t.int('senderTeamId')
    t.string('senderTeamName')
    t.string('fullnameSender')
    t.int('tenorId')
    t.int('tenor')
    t.boolean('finished')
    t.string('market')
    t.int('sessionCurrencyId')
    t.int('baseCurrencyId')
    t.string('baseCurrencyName')
    t.int('currencyId')
    t.string('currencyName')
    t.boolean('isHedged')
    t.boolean('isDeposit')
    t.float('deposit')
    t.boolean('isLoan')
    t.float('loan')
    t.boolean('isSpot')
    t.float('spot')
    t.int('hedgedId')
    t.field('time', { type: 'DateTime' })
    t.int('sessionId')
    t.list.float('pnlStatic')
  },
})

/**
 * Represents General Forward Quotation in GraphQL.
 * @typedef {object} GeneralFwdQuotation
 * @property {int} id - The ID of the General Forward Quotation.
 * @property {float} buy - The buy price of the General Forward Quotation.
 * @property {float} sell - The sell price of the General Forward Quotation.
 * @property {float} vDeposit - The deposit value of the General Forward Quotation.
 * @property {float} vLoan - The loan value of the General Forward Quotation.
 * @property {float} cvDeposit - The deposit value coefficient of the General Forward Quotation.
 * @property {float} cvLoan - The loan value coefficient of the General Forward Quotation.
 * @property {int} userTeamId - The ID of the related User Team.
 * @property {int} tenorId - The ID of the related Tenor.
 * @property {int} teamId - The ID of the related Team.
 * @property {string} name - The name of the General Forward Quotation.
 * @property {int} sessionCurrencyId - The ID of the related Session Currency.
 * @property {int} currencyId - The ID of the related Currency.
 * @property {int} baseCurrencyId - The ID of the related Base Currency.
 * @property {string} currencyName - The name of the related Currency.
 * @property {string} baseCurrencyName - The name of the related Base Currency.
 * @property {int} userId - The ID of the related User.
 * @property {string} fullname - The full name of the related User.
 * @property {string} email - The email of the related User.
 * @property {boolean} baned - The banned status of the related User.
 * @property {DateTime} lastLogin - The last login time of the related User.
 * @property {DateTime} created - The created time of the related User.
 * @property {int} sessionId - The ID of the related Session.
 * @property {DateTime} date - The date of the General Forward Quotation.
 */
const GeneralFwdQuotation = objectType({
  name: 'GeneralFwdQuotation',
  definition(t) {
    t.nonNull.int('id')
    t.float('buy')
    t.float('sell')
    t.float('vDeposit')
    t.float('vLoan')
    t.float('cvDeposit')
    t.float('cvLoan')
    t.int('userTeamId')
    t.int('tenorId')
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
  // tables
  FwdRate,
  FwdTransaction,
  DirectForward,
  NegotiateForward,
  ForwardCorporate,
  ForwardCorporateDeal,
  BestFwdRate,
  FwdUserScore,
  // views
  FwdPosition,
  FwdRateView,
  FwdBestRateHistory,
  FwdBestMarketRate,
  FwdQuotation,
  FwdLastQuotation,
  FwdBestDealers,
  FwdBlotter,
  FwdUserBlotter,
  FwdDynamicRate,
  FwdRank,
  FwdMarketRate,
  FairValue,
  RealForwardRate,
  FwdFullUserDynamicView,
  FwdCentralRate,
  FwdRealBestMarket,
  SessionFwdRate,
  FwdUserScoreView,
  FwdHedged,
  GeneralFwdQuotation,
}
