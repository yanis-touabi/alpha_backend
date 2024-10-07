const { objectType } = require('nexus')

/**
 * Represents a Direct Swap object in GraphQL.
 * @typedef {object} DirectSwap
 * @property {int} id - The ID of the DirectSwap.
 * @property {float} amount - The amount of the swap.
 * @property {int} fwdRateRecipientId - The ID of the recipient's Forward Rate.
 * @property {int} fwdRateSenderId - The ID of the sender's Forward Rate.
 * @property {int} transactionId - The ID of the associated Transaction.
 * @property {boolean} type - The type of the transaction (true for sell, false for buy).
 * @property {Date} date - The date of the swap.
 * @property {UserTeam} fwdRateRecipient - The UserTeam associated with the recipient.
 * @property {fwdRate} fwdRateSender - The FwdRate associated with the sender.
 * @property {transaction} transaction - The Transaction associated with this DirectSwap.
 */

const DirectSwap = objectType({
  name: 'DirectSwap',
  definition(t) {
    t.int('id')
    t.float('amount')
    t.int('fwdRateRecipientId')
    t.int('fwdRateSenderId')
    t.int('transactionId')
    t.boolean('type')
    t.field('date', { type: 'DateTime' })

    t.field('fwdRateRecipient', {
      type: 'UserTeamDetails',
      resolve: (parent, _, context) => {
        return context.prisma.userTeamDetails.findUnique({
          where: { id: parent.fwdRateRecipientId },
        })
      },
    })

    t.field('fwdRateSender', {
      type: 'FwdRate',
      resolve: (parent, _, context) => {
        return context.prisma.FwdRateView.findUnique({
          where: { id: parent.fwdRateSenderId },
        })
      },
    })

    t.field('transaction', {
      type: 'SpotTransaction',
      resolve: (parent, _, context) => {
        return context.prisma.Transaction.findUnique({
          where: { id: parent.transactionId },
        })
      },
    })
  },
})

/**
 * Represents a Negotiate Swap object in GraphQL.
 * @typedef {object} NegotiateSwap
 * @property {int} id - The ID of the NegotiateSwap.
 * @property {float} amount - The amount of the swap.
 * @property {int} fwdAsk - The forward ask rate.
 * @property {int} fwdBid - The forward bid rate.
 * @property {int} fwdRecipientId - The ID of the recipient's Forward Rate.
 * @property {int} fwdSenderId - The ID of the sender's Forward Rate.
 * @property {int} transactionId - The ID of the associated Transaction.
 * @property {boolean} isFinished - Indicates whether the negotiate swap is finished or not.
 * @property {int} currencyId - The ID of the Session Currency.
 * @property {int} tenorId - The ID of the tenor.
 * @property {boolean} type - The type of the transaction (true for sell, false for buy).
 * @property {currency} Currency - The Currency associated with this swap.
 * @property {UserTeam} fwdRecipient - The UserTeam associated with the recipient.
 * @property {fwdRate} fwdSender - The FwdRate associated with the sender.
 * @property {transaction} transaction - The Transaction associated with this NegotiateSwap.
 * @property {tenor} tenor - The Tenor associated with this swap.
 */

const NegotiateSwap = objectType({
  name: 'NegotiateSwap',
  definition(t) {
    t.int('id')
    t.float('amount')
    t.float('fwdAsk')
    t.float('fwdBid')
    t.int('fwdRecipientId')
    t.int('fwdSenderId')
    t.int('transactionId')
    t.boolean('isFinished')
    t.int('currencyId')
    t.int('tenorId')
    t.boolean('type')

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

    t.field('fwdRecipient', {
      type: 'UserTeamDetails',
      resolve: (parent, _, context) => {
        return context.prisma.userTeamDetails.findUnique({
          where: { id: parent.fwdRecipientId },
        })
      },
    })

    t.field('fwdSender', {
      type: 'FwdRate',
      resolve: (parent, _, context) => {
        return context.prisma.FwdRateView.findUnique({
          where: { id: parent.fwdSenderId },
        })
      },
    })

    t.field('transaction', {
      type: 'SpotTransaction',
      resolve: (parent, _, context) => {
        return context.prisma.Transaction.findUnique({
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
 * Represents a Corporate Swap object in GraphQL.
 * @typedef {object} CorporateSwap
 * @property {int} id - The ID of the CorporateSwap.
 * @property {float} amount - The amount of the CorporateSwap.
 * @property {int} spotBestMarketRateId - The ID of the best market rate for the spot exchange.
 * @property {int} mmkRateId - The ID of the MMK rate.
 * @property {int} transactionId - The ID of the associated Transaction.
 * @property {boolean} isFinished - Indicates whether the corpotate swap is finished.
 * @property {rate} spotBestMarketRate - The best market rate for the spot exchange.
 * @property {mmkTransaction} mmkRate - The MMK rate associated with the swap.
 * @property {transaction} transaction - The Transaction associated with this CorporateSwap.
 */
const CorporateSwap = objectType({
  name: 'CorporateSwap',
  definition(t) {
    t.int('id')
    t.float('amount')
    t.int('spotBestMarketRateId')
    t.int('mmkRateId')
    t.int('transactionId')
    t.boolean('isFinished')

    t.field('spotBestMarketRate', {
      type: 'SpotRate',
      resolve: (parent, _, context) => {
        return context.prisma.Rate.findUnique({
          where: { id: parent.spotBestMarketRateId },
        })
      },
    })

    t.field('mmkRate', {
      type: 'MmkTransaction',
      resolve: (parent, _, context) => {
        return context.prisma.MmkTransaction.findUnique({
          where: { id: parent.mmkRateId },
        })
      },
    })

    t.field('transaction', {
      type: 'SpotTransaction',
      resolve: (parent, _, context) => {
        return context.prisma.Transaction.findUnique({
          where: { id: parent.transactionId },
        })
      },
    })
  },
})

/**
 * Represents a SwapCorporateDeal object in GraphQL.
 * @typedef {object} SwapCorporateDeal
 * @property {int} id - The ID of the SwapCorporateDeal.
 * @property {float} amount_dealer - The amount associated with the dealer.
 * @property {int} dealerId - The ID of the dealer.
 * @property {int} corporateId - The ID of the associated CorporateSwap.
 * @property {CorporateSwap} corporate - The CorporateSwap associated with this deal.
 * @property {UserTeam} dealer - The UserTeam associated with the dealer.
 */
const SwapCorporateDeal = objectType({
  name: 'SwapCorporateDeal',
  definition(t) {
    t.int('id')
    t.float('amount_dealer')
    t.int('dealerId')
    t.int('corporateId')

    t.field('corporate', {
      type: 'CorporateSwap',
      resolve: (parent, _, context) => {
        return context.prisma.CorporateSwap.findUnique({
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
 * Represents a BlotterSwap object in GraphQL.
 * @typedef {object} BlotterSwap
 * @property {int} transactionId - The ID of the associated transaction.
 * @property {boolean} transactionType - The type of the transaction.
 * @property {float} bid - The bid amount.
 * @property {float} ask - The ask amount.
 * @property {int} fwdRateRecipientId - The ID of the recipient's Forward Rate.
 * @property {int} fwdRateSenderId - The ID of the sender's Forward Rate.
 * @property {int} tenorId - The ID of the tenor.
 * @property {boolean} finished - Indicates whether the swap is finished.
 * @property {string} method - The method of the swap.
 */
const BlotterSwap = objectType({
  name: 'BlotterSwap',
  definition(t) {
    t.int('transactionId')
    t.boolean('transactionType')
    t.float('bid')
    t.float('ask')
    t.int('fwdRateRecipientId')
    t.int('fwdRateSenderId')
    t.int('tenorId')
    t.boolean('finished')
    t.string('method')
  },
})

/**
 * Represents a SwapCorporateCurrentBestDealer object in GraphQL.
 * @typedef {object} SwapCorporateCurrentBestDealer
 * @property {int} id - The ID of the SwapCorporateCurrentBestDealer.
 * @property {float} amount - The amount associated with the dealer.
 * @property {boolean} isFinished - Indicates whether the swap is finished.
 * @property {int} tenorId - The ID of the tenor.
 * @property {int} transactionId - The ID of the associated Transaction.
 * @property {int} dealerId - The ID of the dealer.
 * @property {float} amount_dealer - The amount associated with the dealer.
 * @property {int} corporateId - The ID of the associated CorporateSwap.
 */
const SwapCorporateCurrentBestDealer = objectType({
  name: 'SwapCorporateCurrentBestDealer',
  definition(t) {
    t.int('id')
    t.float('amount')
    t.boolean('isFinished')
    t.int('tenorId')
    t.int('transactionId')
    t.int('dealerId')
    t.float('amount_dealer')
    t.int('corporateId')
  },
})

/**
 * Represents a SwapCorporateBestDealer object in GraphQL.
 * @typedef {object} SwapCorporateBestDealer
 * @property {number} id - The ID of the SwapCorporateBestDealer.
 * @property {number} amount - The amount associated with the dealer.
 * @property {boolean} isFinished - Indicates whether the swap is finished.
 * @property {number} tenorId - The ID of the tenor.
 * @property {number} transactionId - The ID of the associated Transaction.
 * @property {number} dealerId - The ID of the dealer.
 * @property {number} amount_dealer - The amount associated with the dealer.
 * @property {number} corporateId - The ID of the associated CorporateSwap.
 */
const SwapCorporateBestDealer = objectType({
  name: 'SwapCorporateBestDealer',
  definition(t) {
    t.int('id')
    t.float('amount')
    t.boolean('isFinished')
    t.int('tenorId')
    t.int('transactionId')
    t.int('dealerId')
    t.float('ampunt_dealer')
    t.int('corporateId')
  },
})

module.exports = {
  DirectSwap,
  NegotiateSwap,
  CorporateSwap,
  SwapCorporateDeal,
  BlotterSwap,
  SwapCorporateCurrentBestDealer,
  SwapCorporateBestDealer,
}
