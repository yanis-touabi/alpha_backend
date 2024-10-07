const { inputObjectType } = require('nexus')

/**
 * @typedef {Object} InputMmkRate
 * @property {float} rate - The rate associated with the Mmk Rate.
 * @property {int} sessionId - The ID of the associated Session.
 * @property {int} currencyId - The ID of the associated Currency.
 * @property {int} tenorId - The ID of the associated Tenor.
 */
const InputMmkRate = inputObjectType({
  name: 'InputMmkRate',
  definition(t) {
    t.float('rate')
    t.int('sessionId')
    t.int('currencyId')
    t.int('tenorId')
  },
})

module.exports = {
  InputMmkRate,
}
