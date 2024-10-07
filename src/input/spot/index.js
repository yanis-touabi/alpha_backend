const { inputObjectType } = require('nexus')

/**
 * RateInput is an input type that defines the buy and sell rates and the session
 * currency id associated with a spot rate.
 *
 * @typedef {Object} RateInput
 * @property {float} buy - The buy rate.
 * @property {float} sell - The sell rate.
 * @property {int} sessionCurrencyId - The id of the session currency associated with the spot rate.
 */
const RateInput = inputObjectType({
  name: 'RateInput',
  definition(t) {
    t.float('buy')
    t.float('sell')
    t.int('sessionCurrencyId')
  },
})

module.exports = { RateInput }
