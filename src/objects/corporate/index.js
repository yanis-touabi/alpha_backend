const { objectType } = require('nexus')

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
      type: "SpotTransaction", // Assuming you have a Transaction object type defined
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
 * Represents ForwardCorporateBestDealer in GraphQL.
 * @typedef {object} ForwardCorporateBestDealer
 * @property {int} id - The ID of the ForwardCorporateBestDealer.
 * @property {float} amount - The amount associated with the dealer's best offer.
 * @property {boolean} finished - Indicates if the corporate deal is finished.
 * @property {int} tenorId - The ID of the tenor associated with the deal.
 * @property {int} transactionId - The ID of the transaction associated with the deal.
 * @property {int} dealerId - The ID of the dealer who provided the best offer.
 * @property {float} price - The price offered by the dealer.
 * @property {int} corporateId - The ID of the corporate entity involved in the deal.
 */
const ForwardCorporateBestDealer = objectType({
  name: 'ForwardCorporateBestDealer',
  definition(t) {
    t.int('id')
    t.float('amount')
    t.boolean('finished')
    t.int('tenorId')
    t.int('transactionId')
    t.int('dealerId')
    t.float('price')
    t.int('corporateId')
  },
})

/**
 * Represents ForwardCorporateCurrentBestDeal in GraphQL.
 * @typedef {object} ForwardCorporateCurrentBestDeal
 * @property {int} id - The ID of the ForwardCorporateCurrentBestDeal.
 * @property {float} amount - The amount associated with the current best deal.
 * @property {boolean} finished - Indicates if the current best deal is finished.
 * @property {int} tenorId - The ID of the tenor associated with the current best deal.
 * @property {int} transactionId - The ID of the transaction associated with the current best deal.
 * @property {int} dealerId - The ID of the dealer who provided the best offer.
 * @property {float} price - The price offered by the dealer.
 * @property {int} corporateId - The ID of the corporate entity involved in the deal.
 */
const ForwardCorporateCurrentBestDeal = objectType({
  name: 'ForwardCorporateCurrentBestDeal',
  definition(t) {
    t.int('id')
    t.float('amount')
    t.boolean('finished')
    t.int('tenorId')
    t.int('transactionId')
    t.int('dealerId')
    t.float('price')
    t.int('corporateId')
  },
})

module.exports = {
  ForwardCorporate,
  ForwardCorporateDeal,
  ForwardCorporateBestDealer,
  ForwardCorporateCurrentBestDeal,
}
