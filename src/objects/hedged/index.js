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
    t.int('mmkUserRateDepositId')
    t.int('mmkUserRateLoanId')
    t.int('transactionId')
    t.int('bestMarketId')
    t.field('date', { type: 'DateTime' })

    // t.field("mmkTransaction", {
    //   type: "MmkTransaction",
    //   resolve: (parent, _, context) => {
    //     return context.prisma.MmkTransaction.findUnique({
    //       where: {
    //         id: parent.mmkRateId,
    //       },
    //     });
    //   },
    // });

    t.field('transaction', {
      type: "SpotTransaction",
      resolve: (parent, _, context) => {
        return context.prisma.Transaction.findUnique({
          where: { id: parent.transactionId },
        })
      },
    })
  },
})

module.exports = {
  Hedged,
}
