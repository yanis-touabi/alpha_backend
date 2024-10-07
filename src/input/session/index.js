const { inputObjectType } = require('nexus')
const { DateTime } = require('../../utils/types')
const { extendType, unionType } = require('nexus')

/**
 * The input for creating a Session.
 *
 * @typedef {Object} SessionCreateInput
 *
 * @property {string} name - The name of the Session.
 * @property {string} code - The code associated with the Session.
 * @property {int} numComp - The int of companies associated with the Session.
 * @property {int} startedPos - The starting position of the Session.
 * @property {int} limit - The limit of the Session.
 * @property {int} direct - The direct value associated with the Session.
 * @property {DateTime} [starting] - The starting timestamp of the Session. Defaults to the current time.
 * @property {int} interval - The interval of the Session.
 * @property {int} defaultCurrencyId - The ID of the default Currency associated with the Session.
 * @property {int} positionLimit - The position limit of the Session.
 * @property {ConfigCreateInput} config - The configuration of the Session.
 * @property {SpreadCreateInput} spread - The spread associated with the Session.
 * @property {SessionRateCreateInput} sessionRate - The session rate associated with the Session.
 * @property {SessionMmkRateCreateInput} sessionMmkRate - The session Mmk rate associated with the Session.
 * @property {MarketCreateInput[]} markets - The list of markets associated with the Session.
 */
const SessionCreateInput = inputObjectType({
  name: 'SessionCreateInput',
  definition(t) {
    t.string('name')
    t.string('code')
    t.int('numComp')
    t.float('startedPos')
    t.float('limit')
    t.float('direct')
    t.field('starting', { type: 'DateTime', default: DateTime.value })
    t.int('interval')
    t.int('defaultCurrencyId')
    t.int('positionLimit')
    t.field('config', {
      type: 'ConfigCreateInput',
    })
    t.field('spread', {
      type: 'SpreadCreateInput',
    })
    t.field('sessionRate', {
      type: 'SessionRateCreateInput',
    })
    t.field('sessionMmkRate', {
      type: 'SessionMmkRateCreateInput',
    })
    t.field('markets', {
      type: 'MarketCreateInput',
    })
  },
})

/**
 * Input type for creating or updating a Session's config.
 * @typedef {Object} ConfigInput
 * @property {boolean} pause - Whether the Session is paused.
 * @property {boolean} closed - Whether the Session is closed.
 * @property {boolean} playWithLimit - Whether the Session is in play with limit mode.
 */
const ConfigInput = inputObjectType({
  name: 'ConfigInput',
  definition(t) {
    t.boolean('pause')
    t.boolean('closed')
    t.boolean('playWithLimit')
  },
})

/**
 * Input type for creating a Session's config.
 * @typedef {Object} ConfigCreateInput
 * @property {ConfigInput} create - The config object.
 */
const ConfigCreateInput = inputObjectType({
  name: 'ConfigCreateInput',
  definition(t) {
    t.field('create', { type: 'ConfigInput' })
  },
})

/**
 * Input type for creating a Spread.
 * @typedef {Object} SpreadInput
 * @property {number} value - The value of the spread.
 */
const SpreadInput = inputObjectType({
  name: 'SpreadInput',
  definition(t) {
    t.int('value')
  },
})

/**
 * Input type for creating a Spread.
 * @typedef {Object} SpreadCreateInput
 * @property {SpreadInput} create - The spread object.
 */
const SpreadCreateInput = inputObjectType({
  name: 'SpreadCreateInput',
  definition(t) {
    t.field('create', { type: 'SpreadInput' })
  },
})

/**
 * Input type for creating a Session Rate.
 * @typedef {Object} SessionRateInput
 * @property {int} baseCurrencyId - The ID of the base currency.
 * @property {int} currencyId - The ID of the currency.
 * @property {float} rate - The rate of the currency.
 */
const SessionRateInput = inputObjectType({
  name: 'SessionRateInput',
  definition(t) {
    t.int('baseCurrencyId')
    t.int('currencyId')
    t.float('rate')
  },
})

/**
 * Input type for creating a Currency Rate.
 * @typedef {Object} CurrencyRateInput
 * @property {int} currencyId - The ID of the currency.
 * @property {number} spotRate - The spot rate of the currency.
 * @property {number} mmkRate - The MMK rate of the currency.
 */
const CurrencyRateInput = inputObjectType({
  name: 'CurrencyRateInput',
  definition(t) {
    t.int('currencyId')
    t.float('spotRate')
    t.float('mmkRate')
  },
})

/**
 * Input type for creating a Session Rate.
 * @typedef {Object} SessionRateCreateInput
 * @property {SessionRateInput[]} create - An array of Session Rate objects.
 */
const SessionRateCreateInput = inputObjectType({
  name: 'SessionRateCreateInput',
  definition(t) {
    t.list.field('create', { type: 'SessionRateInput' })
  },
})

/**
 * Input type for creating a Session Currency.
 * @typedef {Object} SessionCurrencyInput
 * @property {int} currencyId - The ID of the currency.
 */
const SessionCurrencyInput = inputObjectType({
  name: 'SessionCurrencyInput',
  definition(t) {
    t.int('currencyId')
  },
})

/**
 * Input type for creating a Session Currency.
 * @typedef {Object} SessionCurrencyCreateInput
 * @property {SessionCurrencyInput[]} create - An array of Session Currency objects.
 */
const SessionCurrencyCreateInput = inputObjectType({
  name: 'SessionCurrencyCreateInput',
  definition(t) {
    t.list.field('create', { type: 'SessionCurrencyInput' })
  },
})

/**
 * Input type for creating a Session Mmk Rate.
 * @typedef {Object} SessionMmkRateInput
 * @property {int} tenorId - The ID of the tenor.
 * @property {int} currencyId - The ID of the currency.
 * @property {number} rate - The rate of the MMK.
 */
const SessionMmkRateInput = inputObjectType({
  name: 'SessionMmkRateInput',
  definition(t) {
    t.int('tenorId')
    t.int('currencyId')
    t.float('rate')
  },
})

/**
 * Input type for creating a Session Mmk Rate.
 * @typedef {Object} SessionMmkRateCreateInput
 * @property {SessionMmkRateInput[]} create - An array of Session Mmk Rate objects.
 */
const SessionMmkRateCreateInput = inputObjectType({
  name: 'SessionMmkRateCreateInput',
  definition(t) {
    t.list.field('create', { type: 'SessionMmkRateInput' })
  },
})

/**
 * Input type for creating a Market.
 * @typedef {Object} MarketInput
 * @property {int} marketId - The ID of the market.
 */
const MarketInput = inputObjectType({
  name: 'MarketInput',
  definition(t) {
    t.int('marketId')
  },
})

/**
 * Input type for creating a Market.
 * @typedef {Object} MarketCreateInput
 * @property {MarketInput[]} create - An array of Market objects.
 */
const MarketCreateInput = inputObjectType({
  name: 'MarketCreateInput',
  definition(t) {
    t.list.field('create', { type: 'MarketInput' })
  },
})

// const SessionCurrencyInput = inputObjectType({
//     name: 'SessionCurrencyInput',
//     definition(t) {
//         t.int("currencyId")
//     },
// })

// const CurrencyInput = inputObjectType({
//     name: 'CurrencyInput',
//     definition(t) {
//         t.int("currencyId")
//     },
// })

// const Create = inputObjectType({
//     name: 'Create',
//     definition(t) {
//         t.field("create", { type: "SessionCurrencyRateInput" })
//     },
// })
// const sessionCurrenciesInput = inputObjectType({
//     name: 'sessionCurrenciesInput',
//     definition(t) {
//         t.int("currencyId")
//     },
// })

// const SessionCurrencyRateInput = inputObjectType({
//     name: 'SessionCurrencyRateInput',
//     definition(t) {
//         t.int("currencyId")
//         t.float("rate")
//     },
// })

// const SessionCreatConfigInput = inputObjectType({
//     name: 'SessionCreatConfigInput',
//     definition(t) {
//         t.boolean('pause')
//         t.boolean('closed')
//     },
// })

const SessionItems = inputObjectType({
  name: 'SessionItems',
  definition(t) {
    t.int('id')
    t.float('value')
  },
})

// const SpreadCreateInput = inputObjectType({
//     name: 'SpreadCreateInput',
//     definition(t) {
//         t.int('value')
//     },
// })

/**
 * The input for closing a Session.
 *
 * @typedef {Object} CloseSessionRate
 * @property {SpotCloseSessionRate[]} spotCloseSesisonRate - The list of Spot Close Session Rate
 * @property {MmkCloseSessionRate[]} mmkCloseSessionRate - The list of MMK Close Session Rate
 */
const CloseSessionRate = inputObjectType({
  name: 'CloseSessionRate',
  definition(t) {
    t.list.field('spotCloseSesisonRate', { type: 'SpotCloseSessionRate' })
    t.list.field('mmkCloseSessionRate', { type: 'MmkCloseSessionRate' })
  },
})

/**
 * The input for closing a Spot Session.
 *
 * @typedef {Object} SpotCloseSessionRate
 * @property {int} sessionCurrencyId - The ID of the associated Session Currency
 * @property {float} rate - The rate associated with the Spot Close Session Rate
 */
const SpotCloseSessionRate = inputObjectType({
  name: 'SpotCloseSessionRate',
  definition(t) {
    t.int('sessionCurrencyId')
    t.float('rate')
  },
})

/**
 * The input for closing a MMK Session.
 *
 * @typedef {Object} MmkCloseSessionRate
 * @property {int} currencyId - The ID of the associated Currency
 * @property {float} value_1 - The value for the MMK Close Session Rate
 * @property {float} value_360 - The value for the MMK Close Session Rate
 */
const MmkCloseSessionRate = inputObjectType({
  name: 'MmkCloseSessionRate',
  definition(t) {
    t.int('currencyId')
    t.float('value_1')
    t.float('value_360')
  },
})

// ******************************* BEGIN NEWS INPUT ************************************

const NewsCreateInput = inputObjectType({
  name: 'NewsCreateInput',
  definition(t) {
    t.string('detail')
    t.field('date', { type: 'DateTime' })
  },
})

// ******************************* END NEWS INPUT ************************************

// ******************************* BEGIN GRAPH INPUT ************************************

/**
 * The input for creating a Graph.
 *
 * @typedef {Object} GraphCreateInput
 * @property {int} sessionId - The ID of the associated Session.
 * @property {string} title - The title of the Graph.
 * @property {Upload} url - The URL of the Graph.
 * @property {boolean} [generate=false] - Whether the graph should be generated.
 */
const GraphCreateInput = inputObjectType({
  name: 'GraphCreateInput',
  definition(t) {
    t.int('sessionId')
    t.string('title')
    t.field('url', { type: 'Upload' })
    t.boolean('generate', { default: false })
  },
})

// ******************************* END GRAPH INPUT **************************************

// ******************************* BEGIN MARKET AND SUBSCRIPTION INPUT ************************************

const BestMarketType = unionType({
  name: 'BestMarketType',
  definition(t) {
    t.members('SpotBestMarketRate', 'FwdBestMarketRate', 'MmkBestMarketRate')
  },
  resolveType: (v) => {
    switch (v.market) {
      case 1:
        return 'SpotBestMarketRate'
      case 2:
        return 'FwdBestMarketRate'
    }
    return 'MmkBestMarketRate'
  },
})

const MarketRateType = unionType({
  name: 'MarketRateType',
  definition(t) {
    t.members('SpotMarketRate', 'FwdMarketRate', 'MmkMarketRate')
  },
  resolveType: (v) => {
    switch (v.market) {
      case 1:
        return 'SpotMarketRate'
      case 2:
        return 'FwdMarketRate'
    }
    return 'MmkMarketRate'
  },
})

const BlotterType = unionType({
  name: 'BlotterType',
  definition(t) {
    t.members('SpotBlotter', 'FwdBlotter', 'MmkBlotter')
  },
  resolveType: (v) => {
    switch (v.marketType) {
      case 1:
        return 'SpotBlotter'
      case 2:
        return 'FwdBlotter'
    }
    return 'MmkBlotter'
  },
})

const BestDealers = unionType({
  name: 'BestDealers',
  definition(t) {
    t.members('SpotBestDealers', 'FwdBestDealers', 'MmkBestDealers')
  },
  resolveType: (v) => {
    switch (v.marketType) {
      case 1:
        return 'SpotBestDealers'
      case 2:
        return 'FwdBestDealers'
    }
    return 'MmkBestDealers'
  },
})

const SessionRates = unionType({
  name: 'SessionRates',
  definition(t) {
    t.members('SessionRate', 'SessionFwdRate', 'SessionMmkRate')
  },
  resolveType: (v) => {
    switch (v.marketType) {
      case 1:
        return 'SessionRate'
      case 2:
        return 'SessionFwdRate'
    }
    return 'SessionMmkRate'
  },
})

const TraderType = unionType({
  name: 'TraderType',
  definition(t) {
    t.members('SpotTrader', 'MmkTrader', 'FwdTrader')
  },
  resolveType: (v) => {
    switch (v.type) {
      case 1:
        return 'SpotTrader'
      case 2:
        return 'FwdTrader'
    }
    return 'MmkTrader'
  },
})

// BEGIN CHANGES

// const SessionCurrencyType = unionType({
//   name: 'SessionCurrencyType',
//   definition(t) {
//     t.members('SpotCurrency', 'MmkCurrency', 'FwdCurrency')
//   },
//   resolveType: (v) => {
//     switch (v.type) {
//       case 1:
//         return 'SpotCurrency'
//       case 2:
//         return 'FwdCurrency'
//     }
//     return 'MmkCurrency'
//   },
// })

// const SpotSessionCurrency = extendType({
//   type: 'SessionRate',
//   definition(t) {
//     t.int('type', { resolve: () => 1 })
//   },
// })
// const MmkSessionCurrency = extendType({
//   type: 'SessionMmkRate',
//   definition(t) {
//     t.int('type', { resolve: () => 3 })
//   },
// })

// const FwdSessionCurrency = extendType({
//   type: 'SessionRate',
//   definition(t) {
//     t.int('type', { resolve: () => 2 })
//   },
// })

// END CHANGES

const SpotBestMarketRate = extendType({
  type: 'SpotBestMarketRate',
  definition(t) {
    t.int('market', { resolve: () => 1 })
  },
})
const FwdBestMarketRate = extendType({
  type: 'SpotBestMarketRate',
  definition(t) {
    t.int('market', { resolve: () => 2 })
  },
})

const MmkBestMarketRate = extendType({
  type: 'MmkBestMarketRate',
  definition(t) {
    t.int('market', { resolve: () => 3 })
  },
})

const SpotMarketRate = extendType({
  type: 'SpotMarketRate',
  definition(t) {
    t.int('market', { resolve: () => 1 })
  },
})
const FwdMarketRate = extendType({
  type: 'FwdMarketRate',
  definition(t) {
    t.int('market', { resolve: () => 2 })
  },
})

const MmkMarketRate = extendType({
  type: 'MmkMarketRate',
  definition(t) {
    t.int('market', { resolve: () => 3 })
  },
})
const SpotBlotter = extendType({
  type: 'SpotBlotter',
  definition(t) {
    t.int('marketType', { resolve: () => 1 })
  },
})
const FwdBlotter = extendType({
  type: 'FwdBlotter',
  definition(t) {
    t.int('marketType', { resolve: () => 2 })
  },
})

const MmkBlotter = extendType({
  type: 'MmkBlotter',
  definition(t) {
    t.int('marketType', { resolve: () => 3 })
  },
})

const SpotBestDealers = extendType({
  type: 'SpotBestDealers',
  definition(t) {
    t.int('marketType', { resolve: () => 1 })
  },
})
const MmkBestDealers = extendType({
  type: 'MmkBestDealers',
  definition(t) {
    t.int('marketType', { resolve: () => 2 })
  },
})

const FwdBestDealers = extendType({
  type: 'FwdBestDealers',
  definition(t) {
    t.int('marketType', { resolve: () => 3 })
  },
})

const SessionRate = extendType({
  type: 'SessionRate',
  definition(t) {
    t.int('marketType', { resolve: () => 1 })
  },
})
const SessionFwdRate = extendType({
  type: 'SessionFwdRate',
  definition(t) {
    t.int('marketType', { resolve: () => 2 })
  },
})

const SessionMmkRate = extendType({
  type: 'SessionMmkRate',
  definition(t) {
    t.int('marketType', { resolve: () => 3 })
  },
})

// const SpotCorporate = extendType({
//     type: 'SpotCorporate',
//     definition(t) {
//         t.int("market", { resolve: () => 1 })
//     }
// })
// const ForwardCorporate = extendType({
//     type: 'ForwardCorporate',
//     definition(t) {
//         t.int("market", { resolve: () => 2 })
//     }
// })

// const MmkCorporate = extendType({
//     type: 'MmkCorporate',
//     definition(t) {
//         t.int("market", { resolve: () => 3 })
//     }
// })

// ******************************* BEGIN MARKET AND SUBSCRIPTION INPUT ************************************

module.exports = {
  CloseSessionRate,
  SpotCloseSessionRate,
  MmkCloseSessionRate,
  SessionCreateInput,
  SpreadCreateInput,
  SessionRateCreateInput,
  SessionCurrencyCreateInput,
  SessionMmkRateInput,
  SessionMmkRateCreateInput,
  ConfigInput,
  ConfigCreateInput,
  SpreadInput,
  SessionRateInput,
  MarketCreateInput,
  MarketInput,
  SessionCurrencyInput,
  SessionItems,
  NewsCreateInput,
  GraphCreateInput,
  BestMarketType,
  MarketRateType,
  BlotterType,
  BestDealers,
  TraderType,
  SpotBestMarketRate,
  FwdBestMarketRate,
  MmkBestMarketRate,
  SpotMarketRate,
  FwdMarketRate,
  MmkMarketRate,
  SpotBlotter,
  FwdBlotter,
  MmkBlotter,
  SpotBestDealers,
  FwdBestDealers,
  MmkBestDealers,
  CurrencyRateInput,
  SessionRates,
  SessionRate,
  SessionFwdRate,
  SessionMmkRate,
}
