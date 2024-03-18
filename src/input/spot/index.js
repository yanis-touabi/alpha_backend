const { inputObjectType } = require('nexus')

const RateInput = inputObjectType({
  name: 'RateInput',
  definition(t) {
    t.float('buy')
    t.float('sell')
    t.int('currencyId')
  },
})

module.exports = { RateInput }
