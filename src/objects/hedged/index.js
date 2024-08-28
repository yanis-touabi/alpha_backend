const { objectType } = require('nexus')

/**
 * Represents the Hedged object in GraphQL.
 * @typedef {object} Hedged
 * @property {int} id - The ID of the Hedged entity.
 * @property {int} mmkUserRateDepositId - The ID of the best MMK deposit rate associated with the Hedged entity.
 * @property {int} mmkUserRateLoanId - The ID of the best MMK loan rate associated with the Hedged entity.
 * @property {int} transactionId - The ID of the transaction associated with the Hedged entity.
 * @property {int} bestMarketId - The ID of the best market associated with the Hedged entity.
 * @property {Date} date - The date associated with the Hedged entity.
 */
const Hedged = objectType({
  name: 'Hedged',
  definition(t) {
    t.int('id')
    t.int('mmkTransactionDepositId')
    t.int('mmkTransactionLoanId')
    t.int('transactionId')
    t.int('userTeamId')
    t.int('spotTransactionId')
    t.list.string('warnings')
    // save the pnl static here for the spot transaction
    t.list.float('pnlStatic')
    t.field('date', { type: 'DateTime' })
  },
})

const LoadHedge = objectType({
  name: 'LoadHedge',
  definition(t) {
    t.int('id')
    t.boolean('action')
    t.float('bid')
    t.float('ask')
    t.float('amount')
    t.int('recipientId')
    t.string('fullnameRecipient')
    t.int('senderId')
    t.string('fullnameSender')
    t.int('tenorId')
    t.string('tenor')
    t.boolean('finished')
    t.string('market')
    t.int('currencyId')
    t.string('currency')
    t.field('time', { type: 'DateTime' })
    t.int('sessionId')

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
  },
})

module.exports = {
  Hedged,
  LoadHedge,
}
