const { prisma } = require('../prisma/index')
const pubsub = require('../pubsub/index')

module.exports = {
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
}
