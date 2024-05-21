const { inputObjectType } = require('nexus')
const { DateTime } = require('../../utils/types')
const { extendType, unionType } = require('nexus')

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

const ConfigInput = inputObjectType({
  name: 'ConfigInput',
  definition(t) {
    t.boolean('pause')
    t.boolean('closed')
    t.boolean('playWithLimit')
  },
})

const ConfigCreateInput = inputObjectType({
  name: 'ConfigCreateInput',
  definition(t) {
    t.field('create', { type: 'ConfigInput' })
  },
})

const SpreadInput = inputObjectType({
  name: 'SpreadInput',
  definition(t) {
    t.int('value')
  },
})

const SpreadCreateInput = inputObjectType({
  name: 'SpreadCreateInput',
  definition(t) {
    t.field('create', { type: 'SpreadInput' })
  },
})

const SessionRateInput = inputObjectType({
  name: 'SessionRateInput',
  definition(t) {
    t.int('baseCurrencyId')
    t.int('currencyId')
    t.float('rate')
  },
})

const CurrencyRateInput = inputObjectType({
  name: 'CurrencyRateInput',
  definition(t) {
    t.int('currencyId')
    t.float('spotRate')
    t.float('mmkRate')
  },
})

const SessionRateCreateInput = inputObjectType({
  name: 'SessionRateCreateInput',
  definition(t) {
    t.list.field('create', { type: 'SessionRateInput' })
  },
})

const SessionCurrencyInput = inputObjectType({
  name: 'SessionCurrencyInput',
  definition(t) {
    t.int('currencyId')
  },
})

const SessionCurrencyCreateInput = inputObjectType({
  name: 'SessionCurrencyCreateInput',
  definition(t) {
    t.list.field('create', { type: 'SessionCurrencyInput' })
  },
})

const SessionMmkRateInput = inputObjectType({
  name: 'SessionMmkRateInput',
  definition(t) {
    t.int('tenorId')
    t.int('currencyId')
    t.float('rate')
  },
})

const SessionMmkRateCreateInput = inputObjectType({
  name: 'SessionMmkRateCreateInput',
  definition(t) {
    t.list.field('create', { type: 'SessionMmkRateInput' })
  },
})

const MarketInput = inputObjectType({
  name: 'MarketInput',
  definition(t) {
    t.int('marketId')
  },
})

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

const CloseSessionRate = inputObjectType({
  name: 'CloseSessionRate',
  definition(t) {
    t.list.field('spotCloseSesisonRate', { type: 'SpotCloseSessionRate' })
    t.list.field('mmkCloseSessionRate', { type: 'MmkCloseSessionRate' })
  },
})

const SpotCloseSessionRate = inputObjectType({
  name: 'SpotCloseSessionRate',
  definition(t) {
    t.int('sessionCurrencyId')
    t.float('rate')
  },
})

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
