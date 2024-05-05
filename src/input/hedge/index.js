const { inputObjectType } = require('nexus')

const TableFieldsInput = inputObjectType({
  name: 'TableFieldsInput',
  definition(t) {
    t.nonNull.boolean('isDeposit')
    t.nonNull.boolean('isLoan')
    t.nonNull.boolean('isSpot')
  },
})

const HedgeValue = inputObjectType({
  name: 'HedgeValue',
  definition(t) {
    t.nonNull.field('data', { type: TableFieldsInput })
    t.nonNull.int('transactionId')
    t.nonNull.boolean('type')
  },
})

module.exports = {
  HedgeValue,
  TableFieldsInput,
}
