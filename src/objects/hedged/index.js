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

/**
 * Represents the LoadHedge object in GraphQL.
 * @typedef {object} LoadHedge
 * @property {int} id - The ID of the LoadHedge entity.
 * @property {boolean} action - The action of the LoadHedge entity.
 * @property {float} bid - The bid of the LoadHedge entity.
 * @property {float} ask - The ask of the LoadHedge entity.
 * @property {float} amount - The amount of the LoadHedge entity.
 * @property {int} recipientId - The ID of the recipient associated with the LoadHedge entity.
 * @property {string} fullnameRecipient - The full name of the recipient associated with the LoadHedge entity.
 * @property {int} senderId - The ID of the sender associated with the LoadHedge entity.
 * @property {string} fullnameSender - The full name of the sender associated with the LoadHedge entity.
 * @property {int} tenorId - The ID of the tenor associated with the LoadHedge entity.
 * @property {string} tenor - The tenor associated with the LoadHedge entity.
 * @property {boolean} finished - Indicates whether the LoadHedge entity is finished.
 * @property {string} market - The market associated with the LoadHedge entity.
 * @property {int} currencyId - The ID of the currency associated with the LoadHedge entity.
 * @property {string} currency - The currency associated with the LoadHedge entity.
 * @property {Date} time - The date associated with the LoadHedge entity.
 * @property {int} sessionId - The ID of the session associated with the LoadHedge entity.
 */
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
      description: 'The recipient associated with the LoadHedge entity.',
      resolve: (parent, _, context) => {
        return context.prisma.userTeamDetails.findUnique({
          where: { id: parent.recipientId },
        })
      },
    })

    t.field('sender', {
      type: 'UserTeamDetails',
      description: 'The sender associated with the LoadHedge entity.',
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
