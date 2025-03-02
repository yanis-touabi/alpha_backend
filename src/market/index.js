const Spot = require('./spot')
const Forward = require('./forward')
const Hedged = require('./hedge')
const Swap = require('./swap')
const Mmk = require('./mmk')
const { GraphQLError } = require('graphql')
const { extendType, objectType, intArg, unionType, nonNull } = require('nexus')

const Query = extendType({
  type: 'Query',
  definition(t) {
    t.nonNull.list.nonNull.field('getMarket', {
      type: 'Market',
      resolve: (_, args, context) => {
        return context.prisma.market.findMany()
      },
    }),
      t.nonNull.list.nonNull.field('getTenors', {
        type: 'Tenor',
        resolve: (_, args, context) => {
          return context.prisma.tenor.findMany()
        },
      }),
      t.nonNull.list.nonNull.field('rateBySession', {
        type: 'MarketRateType',
        args: {
          id: intArg(),
          marketId: intArg(),
          tenorId: intArg(),
          sessionCurrencyId: intArg(),
          currencyId: intArg(),
        },
        resolve: async (_, args, context) => {
          if (![1, 2, 3].includes(args.marketId)) {
            return new GraphQLError('you must provide the marketId')
          }
          switch (args.marketId) {
            case 1: {
              const value = await context.prisma.spotTeamMarketRate.findMany({
                where: {
                  sessionId: args.id,
                  sessionCurrencyId: args.sessionCurrencyId,
                },
                orderBy: {
                  id: 'desc',
                },
              })

              // Use Promise.all to resolve all promises created in map
              const valueWithPosition = await Promise.all(
                value.map(async (v) => {
                  const userPosition =
                    await context.prisma.spotUserScoreView.findFirst({
                      where: {
                        userTeamId: v.userTeamId,
                        sessionCurrencyId: v.sessionCurrencyId,
                      },
                    })

                  return {
                    ...v,
                    position: userPosition?.amount || 0, // Default to 0 if no position is found
                  }
                }),
              )

              return valueWithPosition.map((v) => ({
                ...v,
                market: 1,
              }))
            }
            case 2: {
              const value = await context.prisma.fwdTeamMarketRate.findMany({
                where: {
                  sessionId: args.id,
                  sessionCurrencyId: args.sessionCurrencyId,
                  tenorId: args.tenorId,
                },
                orderBy: {
                  id: 'desc',
                },
              })

              const valueWithPosition = await Promise.all(
                value.map(async (v) => {
                  const userPosition =
                    await context.prisma.fwdUserScoreView.findFirst({
                      where: {
                        userTeamId: v.userTeamId,
                        sessionCurrencyId: v.sessionCurrencyId,
                        tenorId: v.tenorId,
                      },
                    })

                  return {
                    ...v,
                    position: userPosition?.amount || 0,
                  }
                }),
              )

              return valueWithPosition.map((v) => ({
                ...v,
                market: 2,
              }))
            }
            case 3: {
              const value = await context.prisma.mmkTeamMarketRate.findMany({
                where: {
                  sessionId: args.id,
                  currencyId: args.currencyId,
                  tenorId: args.tenorId,
                },
                orderBy: {
                  id: 'desc',
                },
              })

              // Use Promise.all to resolve all promises created in map
              const valueWithPosition = await Promise.all(
                value.map(async (v) => {
                  const userPosition =
                    await context.prisma.mmkUserScore.findFirst({
                      where: {
                        userTeamId: v.userTeamId,
                        currencyId: v.currencyId,
                        tenorId: v.tenorId,
                      },
                    })

                  return {
                    ...v,
                    position: userPosition?.amount || 0, // Default to 0 if no position is found
                  }
                }),
              )

              return valueWithPosition.map((v) => ({
                ...v,
                market: 3,
              }))
            }
          }
        },
      }),
      t.nonNull.list.nonNull.field('bestmarketBySession', {
        type: 'BestMarketType',
        args: {
          id: intArg(),
          tenorId: intArg(),
          marketId: nonNull(intArg()),
        },
        resolve: async (_, args, context) => {
          switch (args.marketId) {
            case 1: {
              const value =
                await context.prisma.spotTeamBestMarketRate.findMany({
                  where: {
                    sessionId: args.id,
                  },
                  orderBy: {
                    id: 'desc',
                  },
                })
              return value.map((v) => ({
                ...v,
                market: 1,
              }))
            }
            case 2: {
              const value = await context.prisma.fwdTeamBestMarketRate.findMany(
                {
                  where: {
                    sessionId: args.id,
                    tenorId: args.tenorId,
                  },
                  orderBy: {
                    id: 'desc',
                  },
                },
              )
              return value.map((v) => ({
                ...v,
                market: 2,
              }))
            }
          }
          const value = await context.prisma.mmkTeamBestMarketRate.findMany({
            where: {
              sessionId: args.id,
              tenorId: args.tenorId,
            },
            orderBy: {
              id: 'desc',
            },
          })
          return value.map((v) => ({
            ...v,
            market: 3,
          }))
        },
      }),
      t.nonNull.list.nonNull.field('allCalls', {
        type: 'BlotterType',
        args: {
          id: nonNull(intArg()),
          marketId: nonNull(intArg()),
        },
        resolve: async (_, args, context) => {
          switch (args.marketId) {
            case 1: {
              const value = await context.prisma.spotBlotter.findMany({
                where: {
                  market: 'CORPORATE',
                  sessionId: args.id,
                },
                orderBy: {
                  id: 'desc',
                },
              })
              return value.map((v) => ({
                ...v,
                marketType: 1,
              }))
            }
            case 2: {
              const value = await context.prisma.fwdBlotter.findMany({
                where: {
                  market: 'CORPORATE',
                  sessionId: args.id,
                },
                orderBy: {
                  id: 'desc',
                },
              })
              return value.map((v) => ({
                ...v,
                marketType: 2,
              }))
            }
          }
          const value = await context.prisma.mmkBlotter.findMany({
            where: {
              market: 'CORPORATE',
              sessionId: args.id,
            },
            orderBy: {
              id: 'desc',
            },
          })
          return value.map((v) => ({
            ...v,
            marketType: 3,
          }))
        },
      })
    t.nonNull.list.nonNull.field('allTransactions', {
      type: 'BlotterType',
      args: {
        id: nonNull(intArg()),
        marketId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        switch (args.marketId) {
          case 1: {
            const value = await context.prisma.spotBlotter.findMany({
              where: {
                sessionId: args.id,
              },
              orderBy: {
                id: 'desc',
              },
            })
            return value.map((v) => ({
              ...v,
              marketType: 1,
            }))
          }
          case 2: {
            const value = await context.prisma.fwdBlotter.findMany({
              where: {
                sessionId: args.id,
              },
              orderBy: {
                id: 'desc',
              },
            })
            return value.map((v) => ({
              ...v,
              marketType: 2,
            }))
          }
        }
        const value = await context.prisma.mmkBlotter.findMany({
          where: {
            sessionId: args.id,
          },
          orderBy: {
            id: 'desc',
          },
        })
        return value.map((v) => ({
          ...v,
          marketType: 3,
        }))
      },
    })

    t.nonNull.list.nonNull.field('allTraders', {
      type: 'TraderType',
      args: {
        id: nonNull(intArg()),
        marketId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        switch (args.marketId) {
          case 1: {
            const value =
              await context.prisma.userTeamPrivilegeDetails.findMany({
                where: {
                  sessionId: args.id,
                  marketId: 1,
                },
                orderBy: {
                  id: 'desc',
                },
              })
            return value.map((v) => ({
              ...v,
              type: 1,
            }))
          }
          case 2: {
            const value =
              await context.prisma.userTeamPrivilegeDetails.findMany({
                where: {
                  sessionId: args.id,
                  marketId: 2,
                },
                orderBy: {
                  id: 'desc',
                },
              })
            return value.map((v) => ({
              ...v,
              type: 2,
            }))
          }
        }
        const value = await context.prisma.userTeamPrivilegeDetails.findMany({
          where: {
            sessionId: args.id,
            marketId: 3,
          },
          orderBy: {
            id: 'desc',
          },
        })
        return value.map((v) => ({
          ...v,
          type: 3,
        }))
      },
    })

    t.nonNull.list.nonNull.field('sessionRateByMarketId', {
      type: 'SessionRates',
      args: {
        id: nonNull(intArg()),
        marketId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        switch (args.marketId) {
          case 1: {
            const value = await context.prisma.spotLastSessionRate.findMany({
              where: {
                sessionId: args.id,
              },
              orderBy: {
                id: 'desc',
              },
            })
            return value.map((v) => ({
              ...v,
              marketType: 1,
            }))
          }
          case 2: {
            const value = await context.prisma.fwdLastSessionRate.findMany({
              where: {
                sessionId: args.id,
              },
              orderBy: {
                id: 'desc',
              },
            })
            return value.map((v) => ({
              ...v,
              marketType: 2,
            }))
          }
        }
        const value = await context.prisma.mmkLastSessionRate.findMany({
          where: {
            sessionId: args.id,
          },
          orderBy: {
            id: 'desc',
          },
        })
        return value.map((v) => ({
          ...v,
          marketType: 3,
        }))
      },
    })
  },
})

module.exports = {
  Spot,
  Forward,
  Hedged,
  // Swap,
  Mmk,
  Query,
}
