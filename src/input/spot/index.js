const { inputObjectType } = require('nexus')

const RateInput = inputObjectType({
  name: 'RateInput',
  definition(t) {
    t.float('buy')
    t.float('sell')
    t.int('sessionCurrencyId')
  },
})

module.exports = { RateInput }
