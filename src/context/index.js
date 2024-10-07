// index.js
const { prisma, sqlite } = require('./prisma/index')
const pubsub = require('./pubsub/index')
const dayjs = require('./days/index')
const spotRate = require('./bestMarket/spot/index')
const mmkRate = require('./bestMarket/mmk/index')
const fwdRate = require('./bestMarket/fwd/index')
const socketToken = require('./socketToken/index')

const xprisma = prisma.$extends({
  query: {
    ...spotRate,
    ...mmkRate,
    ...fwdRate,
    ...socketToken,
  },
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
