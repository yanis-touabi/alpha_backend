const { inputObjectType } = require('nexus')

/**
 * @typedef {Object} TableFieldsInput
 * @property {boolean} isDeposit
 * @property {boolean} isLoan
 * @property {boolean} isSpot
 */
const TableFieldsInput = inputObjectType({
  name: 'TableFieldsInput',
  definition(t) {
    t.nonNull.boolean('isDeposit')
    t.nonNull.boolean('isLoan')
    t.nonNull.boolean('isSpot')
  },
})

/**
 * @typedef {Object} HedgeValue
 * @property {TableFieldsInput} data
 * @property {int} transactionId
 * @property {boolean} type
 */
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
