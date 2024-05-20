const { stringArg, extendType, nonNull, intArg, floatArg } = require('nexus')
const { updateUsersGame } = require('../utils/types')

const Mutation = extendType({
  type: 'Mutation',
  definition(t) {
    t.nonNull.field('addSessionCurrency', {
      type: 'SessionRate',
      args: {
        cid: nonNull(intArg()),
        sid: nonNull(intArg()),
        value: nonNull(floatArg()),
      },
      resolve: async (_, args, context) => {
        const value = await context.prisma.sessionRate.create({
          data: {
            sessionId: args.sid,
            currencyId: args.cid,
            rate: args.value,
          },
        })
        await updateUsersGame({
          prisma: context.prisma,
          currencyId: args.cid,
          sessionId: args.sid,
          marketId: 1,
        })
        context.pubsub.publish('SPOT_RATE', {
          data: value,
        })
        return value
      },
    })
    t.nonNull.field('createCurrency', {
      type: 'Currency',
      args: {
        name: nonNull(stringArg()),
      },
      resolve: (_, args, context) => {
        return context.prisma.currency.create({
          data: {
            name: args.name.toUpperCase(),
          },
        })
      },
    })
  },
})

const Query = extendType({
  type: 'Query',
  definition(t) {
    t.nonNull.list.nonNull.field('getCurrency', {
      type: 'Currency',
      resolve: (_, args, context) => {
        return context.prisma.currency.findMany()
      },
    })
    t.nonNull.list.nonNull.field('getFxsessionCurrencies', {
      type: 'FxSessionCurrency',
      args: {
        id: intArg(),
      },
      resolve: (_, args, context) => {
        return context.prisma.fxSessionCurrency.findMany({
          where: {
            sessionId: args.id,
          },
        })
      },
    })
    t.nonNull.list.nonNull.field('getMmksessionCurrencies', {
      type: 'MmkSessionCurrency',
      args: {
        id: intArg(),
      },
      resolve: (_, args, context) => {
        return context.prisma.mmkSessionCurrency.findMany({
          where: {
            sessionId: args.id,
          },
        })
      },
    })
    t.nonNull.list.nonNull.field('getCurrencyBySession', {
      type: 'Currency',
      args: {
        id: intArg(),
      },
      resolve: async (_, args, context) => {
        // console.log("ok")
        const data = await context.prisma.fxSessionCurrency.findMany({
          where: {
            sessionId: args.id,
          },
        })
        const items = data.map((v) => v.currencyId)
        return context.prisma.currency.findMany({
          where: {
            NOT: {
              id: {
                in: items,
              },
            },
          },
        })
      },
    })
  },
})

module.exports = { Mutation, Query }
