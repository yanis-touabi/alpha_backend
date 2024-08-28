const { PrismaClient } = require('@prisma/client')
const { PrismaClient: PrismaClientSqlite } = require('../prisma_sqlite/client')

const { RedisPubSub } = require('graphql-redis-subscriptions')
const Redis = require('ioredis')
const dayjs = require('dayjs')
var utc = require('dayjs/plugin/utc')
var timezone = require('dayjs/plugin/timezone')
dayjs.extend(utc)
dayjs.extend(timezone)
dayjs.tz.setDefault('Africa/Algiers')

const options = {
  host: '127.0.0.1',
  port: '6379',
  retryStrategy: (times) => {
    // reconnect after
    return Math.min(times * 50, 2000)
  },
}

const pubsub = new RedisPubSub({
  publisher: new Redis(options),
  subscriber: new Redis(options),
})

const sqlite = new PrismaClientSqlite()
const prisma = new PrismaClient()

const xprisma = prisma.$extends({
  query: {
    spotRate: {
      async create({ model, operation, args, query }) {
        const userTeam = await prisma.userTeamDetails.findUnique({
          where: { id: args.data.userTeamId },
        })

        const lastMaxBidId = await prisma.spotBestMarketRate.findFirst({
          where: {
            type: true,
            sessionCurrencyId: args.data.sessionCurrencyId,
            sessionId: userTeam.sessionId,
          },
          select: {
            sell: true,
            id: true,
          },
          orderBy: {
            id: 'desc',
          },
        })

        const lastMinAskId = await prisma.spotBestMarketRate.findFirst({
          where: {
            type: false,
            sessionCurrencyId: args.data.sessionCurrencyId,
            sessionId: userTeam.sessionId,
          },
          select: {
            buy: true,
            id: true,
          },
          orderBy: {
            id: 'asc',
          },
        })

        const result = await query(args)
        args = args.data

        let bestFwdRateBid = null
        let bestFwdRateAsk = null

        const lastMaxQotationBid = await prisma.spotActiveMarketRate.findFirst({
          where: {
            sessionCurrencyId: args.sessionCurrencyId,
            sessionId: userTeam.sessionId,
          },
          select: {
            id: true,
            sell: true,
          },
          orderBy: {
            sell: 'desc', // Order by 'bid' column in descending order
          },
        })

        if (!lastMaxBidId) {
          // Insert a new row into BestFwdRate for max bid
          bestFwdRateBid = await prisma.bestSpotRate.create({
            data: {
              type: true,
              spotRateId: lastMaxQotationBid.id,
            },
          })
        } else if (lastMaxQotationBid.id != lastMaxBidId.id) {
          bestFwdRateBid = await prisma.bestSpotRate.create({
            data: {
              type: true,
              spotRateId: lastMaxQotationBid.id,
            },
          })
        }

        const lastMinQotationAsk = await prisma.spotActiveMarketRate.findFirst({
          where: {
            sessionCurrencyId: args.sessionCurrencyId,
            sessionId: userTeam.sessionId,
          },
          select: {
            id: true,
            buy: true,
          },
          orderBy: {
            buy: 'asc', // Order by 'bid' column in descending order
          },
        })

        if (!lastMinAskId) {
          // Insert a new row into BestFwdRate for max bid
          bestFwdRateAsk = await prisma.bestSpotRate.create({
            data: {
              type: false,
              spotRateId: lastMinQotationAsk.id,
            },
          })
        } else if (lastMinQotationAsk.id != lastMinAskId.id) {
          bestFwdRateAsk = await prisma.bestSpotRate.create({
            data: {
              type: false,
              spotRateId: lastMinQotationAsk.id,
            },
          })
        }

        const subscriptions = []

        if (bestFwdRateBid) {
          // Publish a message to the "BEST_FWD_RATES_ADDED" channel
          const value = await prisma.spotTeamBestMarketRate.findFirst({
            where: {
              id: bestFwdRateBid.spotRateId,
              type: true,
            },
          })
          subscriptions.push(value)
        }

        if (bestFwdRateAsk) {
          const value = await prisma.spotTeamBestMarketRate.findFirst({
            where: {
              id: bestFwdRateAsk.spotRateId,
              type: false,
            },
          })
          subscriptions.push(value)
        }
        if (subscriptions.length > 0) {
          pubsub.publish('SPOT_BEST_MARKET', { data: subscriptions })

          pubsub.publish('ADMIN_BEST_MARKET', {
            data: subscriptions.map((v) => ({ ...v, market: 1 })),
          })

          const fairValue = await prisma.fairValue.findMany({
            where: {
              sessionId: userTeam.sessionId,
              sessionCurrencyId: args.sessionCurrencyId,
            },
          })

          pubsub.publish('FAIR_VALUE', { data: fairValue })

          // // update the position, cause the best market impact the dynamic position4
          // let fwdPositionByTeam = await prisma.fwdPositionByTeam.findMany({
          //   where: {
          //     sessionCurrencyId: subscriptions[0].sessionCurrencyId,
          //     sessionId: subscriptions[0].sessionId,
          //   },
          // })

          // pubsub.publish('FWD_POSITION', {
          //   data: fwdPositionByTeam,
          // })
        }
        return result
      },
    },
    fwdRate: {
      async create({ model, operation, args, query }) {
        const userTeam = await prisma.userTeamDetails.findUnique({
          where: { id: args.data.userTeamId },
        })

        const lastMaxBidId = await prisma.fwdBestMarketRate.findFirst({
          where: {
            type: true,
            sessionId: userTeam.sessionId,
            sessionCurrencyId: args.data.sessionCurrencyId,
            tenorId: args.data.tenorId,
          },
          select: {
            bid: true,
            id: true,
          },
          orderBy: {
            id: 'desc',
          },
        })

        const lastMinAskId = await prisma.fwdBestMarketRate.findFirst({
          where: {
            sessionId: userTeam.sessionId,
            sessionCurrencyId: args.data.sessionCurrencyId,
            tenorId: args.data.tenorId,
            type: false,
          },
          select: {
            ask: true,
            id: true,
          },
          orderBy: {
            id: 'asc',
          },
        })

        const result = await query(args)

        args = args.data

        let bestFwdRateBid = null
        let bestFwdRateAsk = null

        const lastMaxQotationBid = await prisma.fwdActiveMarketRate.findFirst({
          where: {
            sessionId: userTeam.sessionId,
            sessionCurrencyId: args.sessionCurrencyId,
            tenorId: args.tenorId,
          },
          select: {
            id: true,
            bid: true,
          },
          orderBy: {
            bid: 'desc', // Order by 'bid' column in descending order
          },
        })

        if (!lastMaxBidId) {
          // Insert a new row into BestFwdRate for max bid
          bestFwdRateBid = await prisma.bestFwdRate.create({
            data: {
              type: true,
              fwdRateId: lastMaxQotationBid.id,
            },
          })
        } else if (lastMaxQotationBid.id != lastMaxBidId.id) {
          bestFwdRateBid = await prisma.bestFwdRate.create({
            data: {
              type: true,
              fwdRateId: lastMaxQotationBid.id,
            },
          })
        }

        const lastMinQotationAsk = await prisma.fwdActiveMarketRate.findFirst({
          where: {
            sessionId: userTeam.sessionId,
            sessionCurrencyId: args.sessionCurrencyId,
            tenorId: args.tenorId,
          },
          select: {
            id: true,
            ask: true,
          },
          orderBy: {
            ask: 'asc', // Order by 'ask' column in ascending order
          },
        })

        if (!lastMinAskId) {
          // Insert a new row into BestFwdRate for max bid
          bestFwdRateAsk = await prisma.bestFwdRate.create({
            data: {
              type: false,
              fwdRateId: lastMinQotationAsk.id,
            },
          })
        } else if (lastMinQotationAsk.id != lastMinAskId.id) {
          bestFwdRateAsk = await prisma.bestFwdRate.create({
            data: {
              type: false,
              fwdRateId: lastMinQotationAsk.id,
            },
          })
        }

        /** BEST FORWARD RATE */

        const subscriptions = []

        if (bestFwdRateBid) {
          let bestFwdRate = await prisma.fwdBestMarketRate.findUnique({
            where: {
              id_bestFwdId: {
                id: bestFwdRateBid.fwdRateId,
                bestFwdId: bestFwdRateBid.id,
              },
            },
          })
          if (bestFwdRate) subscriptions.push(bestFwdRate)
        }

        if (bestFwdRateAsk) {
          let bestFwdRate = await prisma.fwdBestMarketRate.findUnique({
            where: {
              id_bestFwdId: {
                id: bestFwdRateAsk.fwdRateId,
                bestFwdId: bestFwdRateAsk.id,
              },
            },
          })
          if (bestFwdRate) subscriptions.push(bestFwdRate)
        }

        if (subscriptions.length > 0) {
          pubsub.publish('FWD_BEST_MARKET', { data: subscriptions })

          pubsub.publish('ADMIN_BEST_MARKET', {
            data: subscriptions,
            marketId: 2,
          })
        }

        return result
      },
    },
    socketToken: {
      async create({ model, operation, args, query }) {
        const value = await query(args)
        const items = await prisma.spotBestMarketRate.findMany({
          where: {
            sessionId: value.sessionId,
          },
        })
        const values = await prisma.spotRealBestMarket.findMany({
          where: {
            sessionId: value.sessionId,
          },
        })
        const data = []
        values.map((item, i) => {
          let v = items.find(
            (val, i) =>
              val.sessionId == item.sessionId &&
              val.currencyId == item.currencyId &&
              val.type == item.type,
          )
          if (v) {
            if (item.type) {
              if (v.sell < item.sell) {
                data.push({
                  spotRateId: item.id,
                  type: true,
                })
              }
            } else {
              if (v.buy > item.buy) {
                data.push({
                  spotRateId: item.id,
                  type: false,
                })
              }
            }
          } else {
            data.push({
              spotRateId: item.id,
              type: item.type,
            })
          }
        })
        if (data.length > 0) {
          await prisma.bestSpotRate.createMany({
            data: data,
          })
        }
      },
      async delete({ model, operation, args, query }) {
        const value = await query(args)
        const items = await prisma.spotBestMarketRate.findMany({
          where: {
            sessionId: value.sessionId,
          },
        })
        const values = await prisma.spotRealBestMarket.findMany({
          where: {
            sessionId: value.sessionId,
          },
        })
        const data = []
        values.map((item, i) => {
          let v = items.find(
            (val, i) =>
              val.sessionId == item.sessionId &&
              val.currencyId == item.currencyId &&
              val.type == item.type,
          )
          if (v) {
            if (item.type) {
              if (v.sell < item.sell) {
                data.push({
                  spotRateId: item.id,
                  type: true,
                })
              }
            } else {
              if (v.buy > item.buy) {
                data.push({
                  spotRateId: item.id,
                  type: false,
                })
              }
            }
          } else {
            data.push({
              spotRateId: item.id,
              type: item.type,
            })
          }
        })
        if (data.length > 0) {
          await prisma.bestSpotRate.createMany({
            data: data,
          })
        }
      },
      async deleteMany({ model, operation, args, query }) {
        const value = await prisma.socketToken.findMany({
          distinct: ['sessionId'],
          where: args.where,
          select: {
            sessionId: true,
          },
        })
        await query(args)
        const items = await prisma.spotBestMarketRate.findMany({
          where: {
            sessionId: {
              in: value.map((v) => v.sessionId),
            },
          },
        })
        const values = await prisma.spotRealBestMarket.findMany({
          where: {
            sessionId: {
              in: value.map((v) => v.sessionId),
            },
          },
        })
        const data = []
        values.map((item, i) => {
          let v = items.find(
            (val, i) =>
              val.sessionId == item.sessionId &&
              val.currencyId == item.currencyId &&
              val.type == item.type,
          )
          if (v) {
            if (item.type) {
              if (v.sell < item.sell) {
                data.push({
                  spotRateId: item.id,
                  type: true,
                })
              }
            } else {
              if (v.buy > item.buy) {
                data.push({
                  spotRateId: item.id,
                  type: false,
                })
              }
            }
          } else {
            data.push({
              spotRateId: item.id,
              type: item.type,
            })
          }
        })
        if (data.length > 0) {
          await prisma.bestSpotRate.createMany({
            data: data,
          })
        }
      },
    },
    mmkRate: {
      async create({ model, operation, args, query }) {
        const result = await query(args)

        args = args.data

        const userTeam = await prisma.userTeamDetails.findUnique({
          where: { id: args.userTeamId },
        })
        let bestFwdRateBid = null
        let bestFwdRateAsk = null

        const lastMaxQotationBid = await prisma.mmkActiveMarketRate.findFirst({
          where: {
            sessionId: userTeam.sessionId,
            currencyId: args.currencyId,
            tenorId: args.tenorId,
          },
          select: {
            id: true,
            deposit: true,
          },
          orderBy: {
            deposit: 'desc', // Order by 'bid' column in descending order
          },
        })

        const lastMaxBidId = await prisma.mmkBestMarketRate.findFirst({
          where: {
            type: true,
            sessionId: userTeam.sessionId,
            currencyId: args.currencyId,
            tenorId: args.tenorId,
          },
          select: {
            id: true,
          },
          orderBy: {
            id: 'desc',
          },
        })

        if (!lastMaxBidId) {
          // Insert a new row into BestFwdRate for max bid
          bestFwdRateBid = await prisma.bestMmkRate.create({
            data: {
              type: true,
              mmkRateId: result.id,
            },
          })
        } else if (lastMaxQotationBid.id != lastMaxBidId.fwdRateId) {
          bestFwdRateBid = await prisma.bestMmkRate.create({
            data: {
              type: true,
              mmkRateId: lastMaxQotationBid.id,
            },
          })
        }

        const lastMinQotationAsk = await prisma.mmkActiveMarketRate.findFirst({
          where: {
            sessionId: userTeam.sessionId,
            currencyId: args.currencyId,
            tenorId: args.tenorId,
          },
          select: {
            id: true,
            loan: true,
          },
          orderBy: {
            loan: 'asc', // Order by 'ask' column in ascending order
          },
        })

        const lastMinAskId = await prisma.mmkBestRateHistory.findFirst({
          where: {
            sessionId: userTeam.sessionId,
            currencyId: args.currencyId,
            tenorId: args.tenorId,
            type: false,
          },
          select: {
            id: true,
          },
          orderBy: {
            id: 'desc',
          },
        })

        if (!lastMinAskId) {
          // Insert a new row into BestFwdRate for max bid
          bestFwdRateAsk = await prisma.bestMmkRate.create({
            data: {
              type: false,
              mmkRateId: result.id,
            },
          })
        } else if (lastMinQotationAsk?.id != lastMinAskId.id) {
          bestFwdRateAsk = await prisma.bestMmkRate.create({
            data: {
              type: false,
              mmkRateId: lastMinQotationAsk.id,
            },
          })
        }
        const subscriptions = []
        if (bestFwdRateBid) {
          // Publish a message to the "BEST_FWD_RATES_ADDED" channel
          const value = await prisma.mmkBestMarketRate.findFirst({
            where: {
              id: bestFwdRateBid.mmkRateId,
              type: true,
            },
          })
          subscriptions.push(value)
        }

        if (bestFwdRateAsk) {
          const value = await prisma.mmkBestMarketRate.findFirst({
            where: {
              id: bestFwdRateAsk.mmkRateId,
              type: false,
            },
          })
          subscriptions.push(value)
        }
        if (subscriptions.length > 0) {
          pubsub.publish('MMK_BEST_MARKET', { data: subscriptions })

          pubsub.publish('ADMIN_BEST_MARKET', {
            data: subscriptions.map((v) => ({ ...v, market: 3 })),
          })

          // update the position, cause the best market impact the dynamic position4
          let mmkPositionByTeam = await prisma.mmkPositionByTeam.findMany({
            where: {
              currencyId: subscriptions[0].currencyId,
              tenorId: subscriptions[0].tenorId,
              sessionId: subscriptions[0].sessionId,
              OR: [
                {
                  teamId: subscriptions[0].teamId ? subscriptions[0].teamId : 0,
                },
                {
                  teamId: subscriptions[1].teamId ? subscriptions[1].teamId : 0,
                },
              ],
            },
          })

          pubsub.publish('MMK_POSITION', {
            data: mmkPositionByTeam,
          })

          const fairValue = await prisma.fairValue.findFirst({
            where: {
              tenorId: args.tenorId,
              sessionId: userTeam.sessionId,
              currencyId: args.currencyId,
            },
          })

          pubsub.publish('FAIR_VALUE', { data: [fairValue] })
        }

        /** BEST FORWARD RATE */

        // console.log({
        //   loadBestMmkRate: bestFwdRateBid,
        //   sessionId: userTeam.sessionId,
        //   currencyId: args.currencyId,
        //   id: args.userTeamId,
        //   tenorId: args.tenorId,
        // })
        // console.log({
        //   loadBestMmkRate: bestFwdRateAsk,
        //   sessionId: userTeam.sessionId,
        //   currencyId: args.currencyId,
        //   id: args.userTeamId,
        //   tenorId: args.tenorId,
        // })
        // if (bestFwdRateBid) {
        //   prisma.mmkBestMarketRate.findFirst({
        //     where: {
        //       bestMmkId: bestFwdRateBid.mmkRateId,
        //     },
        //   }).then((e) =>
        //     pubsub.publish('BEST_MMK_RATES', {
        //       loadBestMmkRate: e,
        //       sessionId: userTeam.sessionId,
        //       currencyId: args.currencyId,
        //       id: args.userTeamId,
        //     }),
        //   )
        // }

        // if (bestFwdRateAsk) {
        //   prisma.mmkBestMarketRate.findFirst({
        //     where: {
        //       mmkRateId: bestFwdRateBid.mmkRateId,
        //     },
        //   }).then((e) =>
        //     pubsub.publish('BEST_MMK_RATES', {
        //       loadBestMmkRate: e,
        //       sessionId: userTeam.sessionId,
        //       currencyId: args.currencyId,
        //       id: args.userTeamId,
        //     }),
        //   )
        // }
        return result
      },
    },
  },
  // result: {
  //   bestMarketRate: {
  //     market: {
  //       needs: {},
  //       compute: () => 1
  //     },
  //   },
  //   bestFwdRateView: {
  //     market: {
  //       needs: {},
  //       compute: () => 2
  //     },
  //   },
  //   bestMmkRateView: {
  //     market: {
  //       needs: {},
  //       compute: () => 3
  //     },
  //   }
  // }
})
async function createContext(req) {
  return {
    ...req,
    time: dayjs.tz(),
    prisma: xprisma,
    pubsub: pubsub,
    sqlite: sqlite,
  }
}

module.exports = {
  createContext,
  pubsub,
  prisma,
}
