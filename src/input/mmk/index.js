const { inputObjectType } = require('nexus')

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
