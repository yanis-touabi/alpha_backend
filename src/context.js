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
  host: process.env.REDIS_HOST || '127.0.0.1',
  port: process.env.REDIS_PORT ? process.env.REDIS_PORT : '6379',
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
    rate: {
      async create({ model, operation, args, query }) {
        const result = await query(args)

        args = args.data
        const userSession = await prisma.userSession.findUnique({
          where: { id: args.userSessionId },
        })
        let bestFwdRatesBid = null
        let bestFwdRatesAsk = null

        // ! change the type when inserting, true for ask, false for bid

        const lastMaxQotationBid = await prisma.activeMarketRate.findFirst({
          where: {
            currencyId: args.currencyId,
            sessionId: userSession.sessionId,
          },
          select: {
            id: true,
            sell: true,
          },
          orderBy: {
            sell: 'desc', // Order by 'bid' column in descending order
          },
        })
        const lastMaxBidId = await prisma.spotBestMarketRate.findFirst({
          where: {
            type: true,
            currencyId: args.currencyId,
            sessionId: userSession.sessionId,
          },
          select: {
            sell: true,
            id: true,
          },
          orderBy: {
            id: 'desc',
          },
        })

        if (!lastMaxBidId) {
          // Insert a new row into BestFwdRates for max bid
          bestFwdRatesBid = await prisma.bestSpotRates.create({
            data: {
              type: true,
              spotRateId: result.id,
            },
          })
        } else if (lastMaxQotationBid.id != lastMaxBidId.id) {
          bestFwdRatesBid = await prisma.bestSpotRates.create({
            data: {
              type: true,
              spotRateId: lastMaxQotationBid.id,
            },
          })
        }

        const lastMinQotationAsk = await prisma.activeMarketRate.findFirst({
          where: {
            currencyId: args.currencyId,
            sessionId: userSession.sessionId,
          },
          select: {
            id: true,
            buy: true,
          },
          orderBy: {
            buy: 'asc', // Order by 'bid' column in descending order
          },
        })

        const lastMinAskId = await prisma.spotBestMarketRate.findFirst({
          where: {
            type: false,
            currencyId: args.currencyId,
            sessionId: userSession.sessionId,
          },
          select: {
            buy: true,
            id: true,
          },
          orderBy: {
            id: 'asc',
          },
        })

        //console.log(lastMaxBidId, lastMaxQotationBid, lastMinAskId, lastMinQotationAsk, args.currencyId, userSession.sessionId)

        if (!lastMinAskId) {
          // Insert a new row into BestFwdRates for max bid
          bestFwdRatesAsk = await prisma.bestSpotRates.create({
            data: {
              type: false,
              spotRateId: result.id,
            },
          })
        } else if (lastMinQotationAsk.id != lastMinAskId.id) {
          bestFwdRatesAsk = await prisma.bestSpotRates.create({
            data: {
              type: false,
              spotRateId: lastMinQotationAsk.id,
            },
          })
        }

        /** BEST FORWARD RATE */

        if (bestFwdRatesBid) {
          // Publish a message to the "BEST_FWD_RATES_ADDED" channel
          // pubsub.publish("BEST_FWD_RATES", {
          //   bestFwdRates: {
          //     bestFwdRatesBid,
          //     sessionId: session.id,
          //   },
          // });
          pubsub.publish('bestmarket')
        }

        if (bestFwdRatesAsk) {
          // Publish a message to the "BEST_FWD_RATES_ADDED" channel
          // pubsub.publish("BEST_FWD_RATES", {
          //   bestFwdRates: {
          //     bestFwdRatesAsk,
          //     sessionId: session.id,
          //   },
          // });
          pubsub.publish('bestmarket')
        }
        return result
      },
    },
    fwdRates: {
      async create({ model, operation, args, query }) {
        const result = await query(args)
        args = args.data

        const userSession = await prisma.mmkRate.findFirst({
          where: { id: args.mmkUserRatesCvId },
          select: {
            userSession: {
              select: {
                sessionId: true,
              },
            },
            tenorId: true,
            currencyId: true,
          },
        })
        userSession.sessionId = userSession.userSession.sessionId
        args = userSession
        let bestFwdRatesBid = null
        let bestFwdRatesAsk = null

        // ! change the type when inserting, true for ask, false for bid

        const lastMaxQotationBid = await prisma.fwdLastQuotation.findFirst({
          where: {
            sessionId: userSession.sessionId,
            currencyId: args.currencyId,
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
        const lastMaxBidId = await prisma.fwdBestRatesHistory.findFirst({
          where: {
            type: false,
            sessionId: userSession.sessionId,
            currencyId: args.currencyId,
            tenorId: args.tenorId,
          },
          select: {
            fwdRatesId: true,
            id: true,
          },
          orderBy: {
            id: 'desc',
          },
        })

        if (!lastMaxBidId) {
          // Insert a new row into BestFwdRates for max bid
          bestFwdRatesBid = await prisma.bestFwdRates.create({
            data: {
              type: false,
              fwdRatesId: result.id,
            },
          })
        } else if (lastMaxQotationBid.id != lastMaxBidId.fwdRatesId) {
          bestFwdRatesBid = await prisma.bestFwdRates.create({
            data: {
              type: false,
              fwdRatesId: lastMaxQotationBid.id,
            },
          })
        }

        const lastMinQotationAsk = await prisma.fwdLastQuotation.findFirst({
          where: {
            sessionId: userSession.sessionId,
            currencyId: args.currencyId,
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

        const lastMinAskId = await prisma.fwdBestRatesHistory.findFirst({
          where: {
            sessionId: userSession.sessionId,
            currencyId: args.currencyId,
            tenorId: args.tenorId,
            type: true,
          },
          select: {
            fwdRatesId: true,
            id: true,
          },
          orderBy: {
            id: 'desc',
          },
        })

        if (!lastMinAskId) {
          // Insert a new row into BestFwdRates for max bid
          bestFwdRatesAsk = await prisma.bestFwdRates.create({
            data: {
              type: true,
              fwdRatesId: result.id,
            },
          })
        } else if (lastMinQotationAsk.id != lastMinAskId.fwdRatesId) {
          bestFwdRatesAsk = await prisma.bestFwdRates.create({
            data: {
              type: true,
              fwdRatesId: lastMinQotationAsk.id,
            },
          })
        }

        /** BEST FORWARD RATE */

        if (bestFwdRatesBid) {
          let bestFwdRates = await prisma.fwdBestMarketRate.findUnique({
            where: {
              bestFwdRatesHistoryId_fwdRatesId: {
                bestFwdRatesHistoryId: bestFwdRatesBid.id,
                fwdRatesId: bestFwdRatesBid.fwdRatesId,
              },
            },
          })
          // Publish a message to the "BEST_FWD_RATES_ADDED" channel
          pubsub.publish('BEST_FWD_RATES', {
            bestFwdRates: {
              bestFwdRates,
              sessionId: session.id,
            },
          })
        }

        if (bestFwdRatesAsk) {
          let bestFwdRates = await prisma.fwdBestMarketRate.findUnique({
            where: {
              bestFwdRatesHistoryId_fwdRatesId: {
                bestFwdRatesHistoryId: bestFwdRatesAsk.id,
                fwdRatesId: bestFwdRatesAsk.fwdRatesId,
              },
            },
          })
          // Publish a message to the "BEST_FWD_RATES_ADDED" channel
          pubsub.publish('BEST_FWD_RATES', {
            bestFwdRates: {
              bestFwdRates,
              sessionId: session.id,
            },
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
          await prisma.bestSpotRates.createMany({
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
          await prisma.bestSpotRates.createMany({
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
          await prisma.bestSpotRates.createMany({
            data: data,
          })
        }
      },
    },
    mmkRate: {
      async create({ model, operation, args, query }) {
        const result = await query(args)

        args = args.data

        const userSession = await prisma.userSession.findUnique({
          where: { id: args.userSessionId },
        })
        let bestFwdRatesBid = null
        let bestFwdRatesAsk = null

        // ! change the type when inserting, true for ask, false for bid

        const lastMaxQotationBid = await prisma.mmkLastQuotation.findFirst({
          where: {
            sessionId: userSession.sessionId,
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
            sessionId: userSession.sessionId,
            currencyId: args.currencyId,
            tenorId: args.tenorId,
          },
          select: {
            mmkRateId: true,
            id: true,
          },
          orderBy: {
            id: 'desc',
          },
        })

        if (!lastMaxBidId) {
          // Insert a new row into BestFwdRates for max bid
          bestFwdRatesBid = await prisma.bestMmkRates.create({
            data: {
              type: true,
              mmkRateId: result.id,
            },
          })
        } else if (lastMaxQotationBid.id != lastMaxBidId.fwdRatesId) {
          bestFwdRatesBid = await prisma.bestMmkRates.create({
            data: {
              type: true,
              mmkRateId: lastMaxQotationBid.id,
            },
          })
        }

        const lastMinQotationAsk = await prisma.mmkLastQuotation.findFirst({
          where: {
            sessionId: userSession.sessionId,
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

        const lastMinAskId = await prisma.mmkBestRatesHistory.findFirst({
          where: {
            sessionId: userSession.sessionId,
            currencyId: args.currencyId,
            tenorId: args.tenorId,
            type: false,
          },
          select: {
            mmkRateId: true,
            id: true,
          },
          orderBy: {
            id: 'desc',
          },
        })

        if (!lastMinAskId) {
          // Insert a new row into BestFwdRates for max bid
          bestFwdRatesAsk = await prisma.bestMmkRates.create({
            data: {
              type: false,
              mmkRateId: result.id,
            },
          })
        } else if (lastMinQotationAsk.id != lastMinAskId.fwdRatesId) {
          bestFwdRatesAsk = await prisma.bestMmkRates.create({
            data: {
              type: false,
              mmkRateId: lastMinQotationAsk.id,
            },
          })
        }

        /** BEST FORWARD RATE */

        // console.log({
        //   loadBestMmkRates: bestFwdRatesBid,
        //   sessionId: userSession.sessionId,
        //   currencyId: args.currencyId,
        //   id: args.userSessionId,
        //   tenorId: args.tenorId,
        // })
        // console.log({
        //   loadBestMmkRates: bestFwdRatesAsk,
        //   sessionId: userSession.sessionId,
        //   currencyId: args.currencyId,
        //   id: args.userSessionId,
        //   tenorId: args.tenorId,
        // })
        if (bestFwdRatesBid) {
          prisma.MmkBestMarketRate.findFirst({
            where: {
              mmkRateId: bestFwdRatesBid.mmkRateId,
            },
          }).then((e) =>
            pubsub.publish('BEST_MMK_RATES', {
              loadBestMmkRates: e,
              sessionId: userSession.sessionId,
              currencyId: args.currencyId,
              id: args.userSessionId,
            }),
          )
        }

        if (bestFwdRatesAsk) {
          prisma.MmkBestMarketRate.findFirst({
            where: {
              mmkRateId: bestFwdRatesBid.mmkRateId,
            },
          }).then((e) =>
            pubsub.publish('BEST_MMK_RATES', {
              loadBestMmkRates: e,
              sessionId: userSession.sessionId,
              currencyId: args.currencyId,
              id: args.userSessionId,
            }),
          )
        }
        return result
      },
    },
  },
  result: {
    bestMarketRate: {
      market: {
        needs: {},
        compute: () => 1
      },
    },
    bestFwdRatesView: {
      market: {
        needs: {},
        compute: () => 2
      },
    },
    bestMmkRatesView: {
      market: {
        needs: {},
        compute: () => 3
      },
    }
  }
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
}