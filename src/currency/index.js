const { stringArg, extendType, nonNull, intArg, floatArg } = require('nexus')

const Mutation = extendType({
  type: 'Mutation',
  definition(t) {
    t.nonNull.field('AddSessionCurrency', {
      type: 'SessionCurrency',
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
            rate: args.value
          },
        })
        await context.prisma.sessionCurrency.create({
          data: {
            sessionId: args.sid,
            currencyId: args.cid,
          },
        })
        context.prisma.userSession.findMany({
          where: {
            sessionId: args.sid
          },
          select: {
            id: true
          }
        }).then((data) => {
          let val = data.map(v => ({
            userSessionId: v.id,
            buy: args.value,
            sell: args.value,
            currencyId: args.cid
          }
          ))
          context.prisma.spotRate.createMany({
            data: val
          }).then((data) => {
            context.pubsub.publish('userRate', {
              currencyId: args.cid,
              sessionId: args.sid
            })
            context.pubsub.publish('updatemarket')
            context.pubsub.publish('bestmarket')
            context.pubsub.publish("admintraders");
            context.pubsub.publish("bestmarketsession");
          }).catch(e => {
            // console.log(e)
          })
        }).catch((err) => {
          // console.log(err)
        });
        return value
      },
    })
    t.nonNull.field('CreateCurrency', {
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
    t.nonNull.list.nonNull.field('GetCurrency', {
      type: 'Currency',
      resolve: (_, args, context) => {
        return context.prisma.currency.findMany()
      },
    })
    t.nonNull.list.nonNull.field('GetSessionCurrencies', {
      type: 'SessionCurrency',
      args: {
        id: intArg(),
      },
      resolve: (_, args, context) => {
        return context.prisma.sessionCurrency.findMany({
          where: {
            sessionId: args.id,
          },
        })
      },
    })
    t.nonNull.list.nonNull.field('GetCurrencyBySession', {
      type: 'Currency',
      args: {
        id: intArg(),
      },
      resolve: async (_, args, context) => {
        // console.log("ok")
        const data = await context.prisma.session.findUnique({
          where: {
            id: args.id,
          },
          select: {
            sessionCurrency: {
              select: {
                currencyId: true
              }
            },
            currency: {
              select: {
                id: true
              }
            }
          }
        })
        const items = data.sessionCurrency.map((v) => v.currencyId)
        items.push(data.currency.id)
        return context.prisma.currency.findMany({
          where: {
            NOT: {
              id: {
                in: items
              }
            }
          }
        })
      },
    })
  },
})

module.exports = { Mutation, Query }
