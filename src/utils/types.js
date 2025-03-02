const dayjs = require('dayjs')

var utc = require('dayjs/plugin/utc')
//dayjs.extend(utc)
const fs = require('fs')

const { write, writeFile } = require('fs')
const { DateTimeResolver } = require('graphql-scalars')
const { GraphQLUpload } = require('graphql-upload-minimal')
const { asNexusMethod, list } = require('nexus')
const path = require('path')
const XLSX = require('xlsx')
const { getUserId } = require('../auth/jwt')
const { GraphQLError } = require('graphql')

const DateTime = asNexusMethod(DateTimeResolver, 'date')
const Upload = GraphQLUpload

const loadExcel = (url, starting) => {
  var workbook = XLSX.readFile('public/' + url)
  var sheet_name_list = workbook.SheetNames
  var xlData = XLSX.utils.sheet_to_json(workbook.Sheets[sheet_name_list[0]])
  const value = []

  let date = new Date(starting)
  let current = new Date()
  //, ...xlData, ...xlData, ...xlData, ...xlData, ...xlData, ...xlData, ...xlData, ...xlData, ...xlData, ...xlData, ...xlData, ...xlData, ...xlData, ...xlData, ...xlData
  ;[...xlData].reverse().map((v, i) => {
    let item = Object.values(v)
    date = new Date(date.setTime(date.getTime() + 3000))
    if (current.getTime() > date.getTime()) {
      value.push({ value: Math.random() * 2, date: date })
    }
  })
  return value.slice(0, 19)
}

const fileRenamer = (filename) => {
  const queHoraEs = Date.now()
  const regex = /[\s_-]/gi
  const fileTemp = filename.replace(regex, '.')
  let arrTemp = [fileTemp.split('.')]
  return `${arrTemp[0]
    .slice(0, arrTemp[0].length - 1)
    .join('_')}${queHoraEs}.${arrTemp[0].pop()}`
}

const loadGraphData = (data, id, starting, interval) => {
  const values = []
  const length = data.length
  const prev = Math.max(
    dayjs(starting).diff(dayjs(Object.values(data[0])[0]), 'd') - 4,
    0,
  )
  for (let i = 0; i < length; i++) {
    let item = Object.values(data[i])
    values.push({
      referenceId: id,
      dateIndex: dayjs(item[0] * 26 * 60 * 1000 * 24)
        .add(prev, 'd')
        .format(),
      value: item[1],
    })
  }
  return values
}

function generateGraph(id, filename, starting, interval) {
  let wb = XLSX.utils.book_new()
  wb.SheetNames.push(filename)

  let sheets = [['value']]
  let values = []
  let date = dayjs(starting).subtract(4, 'days')
  let limit = 60 * 24 * (interval + 4 + 1)
  for (let i = 0; i < limit; i++) {
    let value = Math.random() + 0.75
    sheets.push([value])
    values.push({
      referenceId: id,
      dateIndex: date.format(),
      value: value,
    })
    date = date.add(Math.floor(Math.random() * 3), 'm')
  }
  let ws = XLSX.utils.aoa_to_sheet(sheets)
  wb.Sheets[filename] = ws
  let data = XLSX.write(wb, { bookType: 'xlsx', type: 'buffer' })
  const pathName = path.join(process.cwd(), `../../public/${filename}`)
  //
  writeFile(pathName, data, function (err) {
    if (err) throw err
  })
  return values
}
function timeout(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

// Function to write log messages to a file
function writeToLogFile(message, file = 'logfile.log') {
  const logFilePath = path.join(`${file}`)

  // Create a timestamp for the log entry
  const timestamp = new Date().toISOString()

  // Create the log entry with timestamp and message
  const logEntry = `${timestamp} - ${message}\n`

  // Append the log entry to the log file
  fs.appendFile(logFilePath, logEntry, (err) => {
    if (err) {
      // console.error('Error writing to log file:', err);
    } else {
      // console.log('Log entry added to log file:', logEntry);
    }
  })
}

function combineAndUpdateLists(list1, list2) {
  const combinedList = list1.slice()

  list2.forEach((item2) => {
    const index = combinedList.findIndex((item1) => item1.id === item2.id)
    if (index !== -1) {
      if (item2.isFinal) {
        combinedList.splice(index, 1)
      } else {
        combinedList[index] = item2
      }
    } else {
      if (item2.isFinal) {
      } else {
        combinedList.push(item2)
      }
      // Add the item if it has a unique ID
    }
  })

  return combinedList
}

const updateRank = async (context, payload) => {
  const userId = getUserId(context)
  if (!userId) {
    return new GraphQLError('Unauthorized, please login again')
  }
  const { sessionId } = await context.prisma.userSession.findUnique({
    where: {
      id: userId,
    },
  })
  const usersScore = await context.prisma.userScore.findMany({
    where: {
      userSession: {
        sessionId: sessionId,
      },
    },
    include: {
      userSession: true,
      currency: true,
    },
  })
  let scoreData = {}
  usersScore.map(async (v, i) => {
    let score = v.position

    if (v.currency.name == payload.currency) {
      if (v.userTeamId == payload.senderId) {
        let value = payload.action ? payload.buy : payload.sell
        let item = payload.action
          ? v.avgBuy == 0
            ? value
            : v.avgBuy
          : v.avgSell == 0
          ? value
          : v.avgSell
        score += !payload.action
          ? (value - item) * payload.amount
          : (item - value) * payload.amount
        //
        //     position: score,
        //     id: v.id,
        //     avgBuy: ((item + value) / 2)   //v.Sell
        // })
        if (payload.action) {
          context.prisma.userScore
            .update({
              where: {
                id: v.id,
              },
              data: {
                position: score,
                avgBuy: (item + value) / 2,
              },
            })
            .then((e) => {
              //
            })
        } else {
          context.prisma.userScore
            .update({
              where: {
                id: v.id,
              },
              data: {
                position: score,
                avgSell: (item + value) / 2,
              },
            })
            .then((e) => {
              //
            })
        }
      } else if (v.userTeamId == payload.recipientId) {
        let value = payload.action ? payload.sell : payload.buy
        let item = payload.action
          ? v.avgSell == 0
            ? value
            : v.avgSell
          : v.avgBuy == 0
          ? value
          : v.avgBuy
        score += payload.action
          ? (value - item) * payload.amount
          : (item - value) * payload.amount
        //
        //     position: score,
        //     avgSell: ((item + value) / 2)   //v.Sell
        // })
        if (payload.action) {
          context.prisma.userScore
            .update({
              where: {
                id: v.id,
              },
              data: {
                position: score,
                avgSell: (item + value) / 2, //v.Sell
              },
            })
            .then((e) => {
              //
            })
        } else {
          context.prisma.userScore
            .update({
              where: {
                id: v.id,
              },
              data: {
                position: score,
                avgBuy: (item + value) / 2,
              },
            })
            .then((e) => {
              //
            })
        }
      }
    }
    if (scoreData[v.userTeamId]) {
      scoreData[v.userTeamId] += score
    } else {
      scoreData = {
        ...scoreData,
        [v.userTeamId]: 0,
      }
    }
  })
  let data = []
  for (const [key, value] of Object.entries(scoreData)) {
    data.push({
      id: key,
      value: value,
    })
  }
  data = data.sort((v, v1) => v.value - v1.value)
  for (let index = 0; index < data.length; index++) {
    if (data[index].id == userId) {
      return index + 1
    }
  }
}

function ExcelDateToJSDate(serial) {
  var utc_days = Math.floor(serial - 25569)
  var utc_value = utc_days * 86400
  var date_info = new Date(utc_value * 1000)

  var fractional_day = serial - Math.floor(serial) + 0.0000001

  var total_seconds = Math.floor(86400 * fractional_day)

  var seconds = total_seconds % 60

  total_seconds -= seconds

  var hours = Math.floor(total_seconds / (60 * 60))
  var minutes = Math.floor(total_seconds / 60) % 60

  return new Date(
    date_info.getFullYear(),
    date_info.getMonth(),
    date_info.getDate(),
    hours,
    minutes,
    seconds,
  )
}

// NEW UPDATE_SPOT_SCORE
const updateSpotScore = async ({
  prisma,
  usersId = [],
  recipientId,
  senderId,
  sessionCurrencyId,
  defaultCurrencyId,
  price = 0,
  amount = 0,
  market = 1,
}) => {
  const queries = []
  var recipient_pnl = 0
  var sender_pnl = 0
  var list_pnl = [recipient_pnl, sender_pnl]

  for (let i = 0; i < usersId.length; i++) {
    try {
      const user = usersId[i]
      if (!user) {
        console.warn(`User at index ${i} is undefined or null, skipping.`)
        continue
      }
      var sessionCurrency1 = null
      var sessionCurrency2 = null
      // var sessionCurrencyCross = null
      var spotRate1 = null
      var spotRate2 = null
      var data1 = null
      var data2 = null
      var shouldInsert = false

      // Validate sessionCurrencyId
      if (!sessionCurrencyId) {
        console.warn('sessionCurrencyId is undefined, skipping user:', user.id)
        continue
      }

      // Find sessionCurrency
      const sessionCurrency = await prisma.sessionCurrency.findUnique({
        where: {
          id: sessionCurrencyId,
        },
      })

      if (!sessionCurrency) {
        console.warn(
          `Session currency not found for ID: ${sessionCurrencyId}, skipping user: ${user.id}`,
        )
        continue
      }

      if (sessionCurrency.baseCurrencyId !== defaultCurrencyId) {
        // get the sessionCurrency for cross
        sessionCurrency1 = await prisma.sessionCurrency.findUnique({
          where: {
            sessionId_currencyId_baseCurrencyId: {
              sessionId: sessionCurrency.sessionId,
              baseCurrencyId: defaultCurrencyId,
              currencyId: sessionCurrency.currencyId,
            },
          },
        })

        sessionCurrency2 = await prisma.sessionCurrency.findUnique({
          where: {
            sessionId_currencyId_baseCurrencyId: {
              sessionId: sessionCurrency.sessionId,
              baseCurrencyId: defaultCurrencyId,
              currencyId: sessionCurrency.baseCurrencyId,
            },
          },
        })

        if (!sessionCurrency1 || !sessionCurrency2) {
          console.warn(
            `Cross session currencies not found for user: ${user.id}, skipping.`,
          )
          continue
        }

        spotRate1 = await prisma.spotTeamMarketRate.findFirst({
          where: {
            sessionCurrencyId: sessionCurrency1.id,
            userTeamId: user.id == senderId ? recipientId : senderId,
          },
        })

        spotRate2 = await prisma.spotTeamMarketRate.findFirst({
          where: {
            sessionCurrencyId: sessionCurrency2.id,
            userTeamId: user.id == senderId ? recipientId : senderId,
          },
        })

        shouldInsert = true
      }

      // Get the spotUserScore
      if (shouldInsert) {
        data1 = await prisma.spotUserScore.findUnique({
          where: {
            userTeamId_sessionCurrencyId: {
              userTeamId: user.id,
              sessionCurrencyId: sessionCurrency1?.id,
            },
          },
        })
        data2 = await prisma.spotUserScore.findUnique({
          where: {
            userTeamId_sessionCurrencyId: {
              userTeamId: user.id,
              sessionCurrencyId: sessionCurrency2?.id,
            },
          },
        })
      } else {
        data1 = await prisma.spotUserScore.findUnique({
          where: {
            userTeamId_sessionCurrencyId: {
              userTeamId: user.id,
              sessionCurrencyId: sessionCurrency?.id,
            },
          },
        })
      }

      if (!data1) {
        console.warn(`Data1 not found for user: ${user.id}, skipping.`)
        continue
      }

      if (shouldInsert && !data2) {
        console.warn(`Data2 not found for user: ${user.id}, skipping.`)
        continue
      }

      // PNL calculation and updating scores
      if (user.type) {
        let pnl = shouldInsert
          ? ((spotRate1?.sell ?? 0) - (data1?.avgBuy ?? 0)) * amount
          : ((price ?? 0) - (data1?.avgBuy ?? 0)) * amount
        if (pnl > 0) pnl = pnl * market
        if (user.id == recipientId) {
          list_pnl[0] += pnl
        } else {
          list_pnl[1] += pnl
        }
        queries.push(
          prisma.spotUserScore.update({
            where: {
              id: data1.id,
            },
            data: {
              sellCount: {
                increment: 1,
              },
              amount: data1.amount - amount,
              avgSell: shouldInsert
                ? ((data1?.avgSell ?? 0) * data1?.sellCount +
                    (spotRate1?.sell ?? 0)) /
                  (data1?.sellCount + 1)
                : ((data1?.avgSell ?? 0) * data1?.sellCount + (price ?? 0)) /
                  (data1?.sellCount + 1),
              staticPnl: (data1?.staticPnl ?? 0) + pnl,
            },
          }),
        )
        if (data2 && shouldInsert) {
          let pnl =
            ((data2?.avgSell ?? 0) - (spotRate2?.buy ?? 0)) *
            (amount * (price ?? 0))
          if (pnl > 0) pnl = pnl * market
          if (user.id == recipientId) {
            list_pnl[0] += pnl
          } else {
            list_pnl[1] += pnl
          }
          queries.push(
            prisma.spotUserScore.update({
              where: {
                id: data2.id,
              },
              data: {
                buyCount: {
                  increment: 1,
                },
                amount: data2.amount + amount * price,
                avgBuy:
                  ((data2?.avgBuy ?? 0) * (data2?.buyCount ?? 0) +
                    (spotRate2?.buy ?? 0)) /
                  (data2?.buyCount + 1),
                staticPnl: (data2?.staticPnl ?? 0) + pnl,
              },
            }),
          )
        }
      } else {
        let pnl = shouldInsert
          ? ((data1?.avgSell ?? 0) - (spotRate1?.buy ?? 0)) * amount
          : ((data1?.avgSell ?? 0) - price) * amount
        if (pnl > 0) pnl = pnl * market
        if (user.id == recipientId) {
          list_pnl[0] += pnl
        } else {
          list_pnl[1] += pnl
        }
        queries.push(
          prisma.spotUserScore.update({
            where: {
              id: data1.id,
            },
            data: {
              buyCount: {
                increment: 1,
              },
              amount: data1.amount + amount,
              avgBuy: shouldInsert
                ? ((data1?.avgBuy ?? 0) * (data1?.buyCount ?? 0) +
                    (spotRate1?.buy ?? 0)) /
                  (data1?.buyCount + 1)
                : ((data1?.avgBuy ?? 0) * (data1?.buyCount ?? 0) + price) /
                  (data1?.buyCount + 1),
              staticPnl: data1?.staticPnl + pnl,
            },
          }),
        )
        if (data2 && shouldInsert) {
          let pnl =
            ((spotRate2.sell ?? 0) - (data2.avgBuy ?? 0)) * (amount * price)
          if (pnl > 0) pnl = pnl * market
          if (user.id == recipientId) {
            list_pnl[0] += pnl
          } else {
            list_pnl[1] += pnl
          }
          queries.push(
            prisma.spotUserScore.update({
              where: {
                id: data2.id,
              },
              data: {
                sellCount: {
                  increment: 1,
                },
                amount: data2.amount - amount * price,
                avgSell:
                  ((data2?.avgSell ?? 0) * (data2?.sellCount ?? 0) +
                    (spotRate2?.sell ?? 0)) /
                  (data2?.sellCount + 1),
                staticPnl: data2?.staticPnl + pnl,
              },
            }),
          )
        }
      }
    } catch (error) {
      console.error(`Error processing user with ID :`, error)
      // Optionally, you could continue to the next iteration if one user fails
      continue
    }
  }

  try {
    // Run all queries in a transaction
    await prisma.$transaction(queries)
  } catch (error) {
    console.error('Error in executing database transaction:', error)
  }

  return list_pnl
}

const updateMmkScore = async ({
  prisma,
  usersId = [],
  currencyId,
  tenorId,
  price,
  amount,
  market,
}) => {
  try {
    const queries = []
    for (let i = 0; i < usersId.length; i++) {
      const user = usersId[i]
      const data = await prisma.mmkUserScore.findUnique({
        where: {
          userTeamId_currencyId_tenorId: {
            userTeamId: user.id,
            currencyId: currencyId,
            tenorId: tenorId,
          },
        },
      })
      if (!data) {
        console.warn(
          `No score data found for user ID: ${user.id}, currencyId: ${currencyId}, tenorId: ${tenorId}`,
        )
        continue
      }
      try {
        if (user.type) {
          let pnl = (price - data.avgLoan) * amount
          if (pnl > 0) pnl = pnl * market
          queries.push(
            prisma.mmkUserScore.update({
              where: {
                id: data.id,
              },
              data: {
                depositCount: {
                  increment: 1,
                },
                amount: data.amount - amount,
                avgDeposit:
                  (data.avgDeposit * data.depositCount + price) /
                  (data.depositCount + 1),
                staticPnl: data.staticPnl + pnl,
              },
            }),
          )
        } else {
          let pnl = (data.avgDeposit - price) * amount
          if (pnl > 0) pnl = pnl * market
          queries.push(
            prisma.mmkUserScore.update({
              where: {
                id: data.id,
              },
              data: {
                loanCount: {
                  increment: 1,
                },
                amount: data.amount + amount,
                avgLoan:
                  (data.avgLoan * data.loanCount + price) /
                  (data.loanCount + 1),
                staticPnl: data.staticPnl + pnl,
              },
            }),
          )
        }
      } catch (error) {
        console.error(`Error preparing update query for user ID`, error)
      }

      // Execute all queries as a transaction
      if (queries.length > 0) {
        try {
          await prisma.$transaction(queries)
        } catch (transactionError) {
          console.error('Transaction failed:', transactionError)
        }
      } else {
        console.warn('No queries to execute.')
      }
    }
  } catch (error) {
    console.error('Unexpected error in updateMmkScore:', error)
  }
}

const updateFwdScore = async ({
  prisma,
  usersId = [],
  recipientId,
  senderId,
  sessionCurrencyId,
  defaultCurrencyId,
  tenorId,
  price,
  amount,
  market,
}) => {
  const queries = []
  var recipient_pnl = 0
  var sender_pnl = 0
  var list_pnl = [recipient_pnl, sender_pnl]
  for (let i = 0; i < usersId.length; i++) {
    try {
      const user = usersId[i]
      if (!user) {
        console.warn(`User at index ${i} is undefined or null, skipping.`)
        continue
      }
      let sessionCurrency1 = null
      let sessionCurrency2 = null
      let fwdRate1 = null
      let fwdRate2 = null
      let data1 = null
      let data2 = null
      let shouldInsert = false

      // Validate sessionCurrencyId
      if (!sessionCurrencyId) {
        console.warn('sessionCurrencyId is undefined, skipping user:', user.id)
        continue
      }

      sessionCurrency = await prisma.sessionCurrency.findUnique({
        where: {
          id: sessionCurrencyId,
        },
      })

      if (!sessionCurrency) {
        console.warn(
          `Session currency not found for ID: ${sessionCurrencyId}, skipping user: ${user.id}`,
        )
        continue
      }

      if (sessionCurrency.baseCurrencyId !== defaultCurrencyId) {
        sessionCurrency1 = await prisma.sessionCurrency.findUnique({
          where: {
            sessionId_currencyId_baseCurrencyId: {
              sessionId: sessionCurrency.sessionId,
              baseCurrencyId: defaultCurrencyId,
              currencyId: sessionCurrency.currencyId,
            },
          },
        })

        sessionCurrency2 = await prisma.sessionCurrency.findUnique({
          where: {
            sessionId_currencyId_baseCurrencyId: {
              sessionId: sessionCurrency.sessionId,
              baseCurrencyId: defaultCurrencyId,
              currencyId: sessionCurrency.baseCurrencyId,
            },
          },
        })

        if (!sessionCurrency1 || !sessionCurrency2) {
          console.warn(
            `Cross session currencies not found for user: ${user.id}, skipping.`,
          )
          continue
        }

        fwdRate1 = await prisma.fwdTeamMarketRate.findFirst({
          where: {
            sessionCurrencyId: sessionCurrency1.id,
            userTeamId: user.id == senderId ? recipientId : senderId,
            tenorId: tenorId,
          },
        })

        fwdRate2 = await prisma.fwdTeamMarketRate.findFirst({
          where: {
            sessionCurrencyId: sessionCurrency2.id,
            userTeamId: user.id == senderId ? recipientId : senderId,
            tenorId: tenorId,
          },
        })

        shouldInsert = true
      }

      if (shouldInsert) {
        data1 = await prisma.fwdUserScore.findUnique({
          where: {
            userTeamId_sessionCurrencyId_tenorId: {
              userTeamId: user.id,
              sessionCurrencyId: sessionCurrency1.id,
              tenorId: tenorId,
            },
          },
        })
        data2 = await prisma.fwdUserScore.findUnique({
          where: {
            userTeamId_sessionCurrencyId_tenorId: {
              userTeamId: user.id,
              sessionCurrencyId: sessionCurrency2?.id,
              tenorId: tenorId,
            },
          },
        })
      } else {
        data1 = await prisma.fwdUserScore.findUnique({
          where: {
            userTeamId_sessionCurrencyId_tenorId: {
              userTeamId: user.id,
              sessionCurrencyId: sessionCurrency.id,
              tenorId: tenorId,
            },
          },
        })
      }

      if (!data1) {
        console.warn(`Data1 not found for user: ${user.id}, skipping.`)
        continue
      }

      if (shouldInsert && !data2) {
        console.warn(`Data2 not found for user: ${user.id}, skipping.`)
        continue
      }

      if (user.type) {
        let pnl = shouldInsert
          ? ((fwdRate1?.bid ?? 0) - (data1?.avgAsk ?? 0)) * amount
          : (price - (data1?.avgAsk ?? 0)) * amount
        if (pnl > 0) pnl = pnl * market
        if (user.id == recipientId) {
          list_pnl[0] = list_pnl[0] + pnl
        } else {
          list_pnl[1] = list_pnl[1] + pnl
        }
        queries.push(
          prisma.fwdUserScore.update({
            where: {
              id: data1.id,
            },
            data: {
              bidCount: {
                increment: 1,
              },
              amount: data1.amount - amount,
              avgBid: shouldInsert
                ? ((data1?.avgBid ?? 0) * (data1?.bidCount ?? 0) +
                    (fwdRate1?.bid ?? 0)) /
                  ((data1?.bidCount ?? 0) + 1)
                : ((data1?.avgBid ?? 0) * (data1?.bidCount ?? 0) + price) /
                  ((data1?.bidCount ?? 0) + 1),
              staticPnl: (data1?.staticPnl ?? 0) + pnl,
            },
          }),
        )
        if (data2 && shouldInsert) {
          let pnl =
            ((data2?.avgBid ?? 0) - (fwdRate2?.ask ?? 0)) * (amount * price)
          if (pnl > 0) pnl = pnl * market
          if (user.id == recipientId) {
            list_pnl[0] = list_pnl[0] + pnl
          } else {
            list_pnl[1] = list_pnl[1] + pnl
          }
          queries.push(
            prisma.fwdUserScore.update({
              where: {
                id: data2.id,
              },
              data: {
                askCount: {
                  increment: 1,
                },
                amount: data2.amount + amount,
                avgAsk: shouldInsert
                  ? ((data2?.avgAsk ?? 0) * (data2?.askCount ?? 0) +
                      (fwdRate2?.ask ?? 0)) /
                    ((data2?.askCount ?? 0) + 1)
                  : ((data2?.avgAsk ?? 0) * (data2?.askCount ?? 0) + price) /
                    ((data2?.askCount ?? 0) + 1),
                staticPnl: (data2?.staticPnl ?? 0) + pnl,
              },
            }),
          )
        }
      } else {
        let pnl = shouldInsert
          ? ((data1?.avgBid ?? 0) - (fwdRate1?.ask ?? 0)) * amount
          : ((data1?.avgBid ?? 0) - price) * amount
        if (pnl > 0) pnl = pnl * market
        if (user.id == recipientId) {
          list_pnl[0] = list_pnl[0] + pnl
        } else {
          list_pnl[1] = list_pnl[1] + pnl
        }
        queries.push(
          prisma.fwdUserScore.update({
            where: {
              id: data1.id,
            },
            data: {
              askCount: {
                increment: 1,
              },
              amount: data1.amount + amount,
              avgAsk: shouldInsert
                ? ((data1?.avgAsk ?? 0) * (data1?.askCount ?? 0) +
                    (fwdRate1?.ask ?? 0)) /
                  ((data1?.askCount ?? 0) + 1)
                : ((data1?.avgAsk ?? 0) * (data1?.askCount ?? 0) + price) /
                  ((data1?.askCount ?? 0) + 1),
              staticPnl: parseFloat((data1?.staticPnl ?? 0) + pnl),
            },
          }),
        )
        if (data2 && shouldInsert) {
          let pnl =
            ((fwdRate2?.bid ?? 0) - (data2?.avgAsk ?? 0)) * (amount * price)
          if (pnl > 0) pnl = pnl * market
          if (user.id == recipientId) {
            list_pnl[0] = list_pnl[0] + pnl
          } else {
            list_pnl[1] = list_pnl[1] + pnl
          }
          queries.push(
            prisma.fwdUserScore.update({
              where: {
                id: data2.id,
              },
              data: {
                bidCount: {
                  increment: 1,
                },
                amount: data2?.amount - amount,
                avgBid:
                  ((data2?.avgBid ?? 0) * (data2?.bidCount ?? 0) +
                    (fwdRate2?.bid ?? 0)) /
                  (data2.bidCount + 1),
                staticPnl: data2?.staticPnl + pnl,
              },
            }),
          )
        }
      }
    } catch (error) {
      console.error('Error in updateFwdUserScore:', error)
      // Optionally, you could continue to the next iteration if one user fails
      continue
    }
  }

  try {
    await prisma.$transaction(queries)
  } catch (error) {
    console.error('Error in executing database transaction:', error)
  }
  return list_pnl
}

const updateUsersGame = async ({
  prisma,
  sessionId,
  marketId,
  sessionCurrencyId = null,
}) => {
  try {
    const userTeamIds = (
      await prisma.userTeamDetails.findMany({
        where: {
          sessionId: sessionId,
        },
      })
    ).map((v) => v.id)
    const data = []
    if (marketId == 1) {
      const rate = await prisma.spotLastSessionRate.findMany({
        where: {
          sessionId: sessionId,
          sessionCurrencyId: sessionCurrencyId,
        },
      })
      let item = []
      userTeamIds.map((userTeamId) => {
        rate.map((v, i) => {
          item.push({
            avgBuy: v.rate,
            avgSell: v.rate,
            sessionCurrencyId: v.sessionCurrencyId,
            userTeamId: userTeamId,
          })
        })
      })
      data.push(
        prisma.spotUserScore.createMany({
          data: item,
        }),
      )
    } else if (marketId == 2) {
      const rate = await prisma.fwdLastSessionRate.findMany({
        where: {
          sessionId: sessionId,
          sessionCurrencyId: sessionCurrencyId,
        },
      })
      let item = []
      userTeamIds.map((userTeamId) => {
        rate.map((v, i) => {
          item.push({
            avgAsk: v.rate,
            avgBid: v.rate,
            sessionCurrencyId: v.sessionCurrencyId,
            userTeamId: userTeamId,
            tenorId: v.tenorId,
          })
        })
      })
      data.push(
        prisma.fwdUserScore.createMany({
          data: item,
        }),
      )
    } else if (marketId == 3) {
      const rate = await prisma.mmkLastSessionRate.findMany({
        where: {
          sessionId: sessionId,
          currencyId: currencyId,
        },
      })
      let item = []
      userTeamIds.map((userTeamId) => {
        rate.map((v, i) => {
          item.push({
            avgLoan: v.rate,
            avgDeposit: v.rate,
            currencyId: v.currencyId,
            userTeamId: userTeamId,
            tenorId: v.tenorId,
          })
        })
      })
      data.push(
        prisma.mmkUserScore.createMany({
          data: item,
        }),
      )
    }
    if (data.length > 0) {
      try {
        await prisma.$transaction(data)
      } catch (error) {
        console.error(
          'Error in executing database transaction for inserting user score in updateUsersGame:',
          error,
        )
      }
    }
  } catch (error) {
    console.error(
      'Error in executing database transaction for inserting user score in updateUsersGame:',
      error,
    )
  }
}
const forward_formula = ({ spot, quote, base, days }) => {
  return spot * ((1 + quote * (days / 360)) / (1 + base * (days / 360)))
}

const checkSpotLimit = async ({
  prisma,
  positionLimit,
  userTeamId,
  sessionCurrencyId,
  type,
  amount,
}) => {
  // get the spot user postion for the userTeamId and the currencyId
  const data = await prisma.spotPosition.findFirst({
    where: {
      userTeamId: userTeamId,
      sessionCurrencyId: sessionCurrencyId,
    },
  })

  if (type) {
    return data.position + amount <= Math.abs(positionLimit)
  } else {
    return data.position - amount >= -1 * Math.abs(positionLimit)
  }
}

const checkMmkLimit = async ({
  prisma,
  positionLimit,
  userTeamId,
  currencyId,
  type,
  tenorId,
  amount,
}) => {
  // get the spot user postion for the userTeamId and the currencyId
  const data = await prisma.mmkPosition.findFirst({
    where: {
      userTeamId: userTeamId,
      currencyId: currencyId,
      tenorId: tenorId,
    },
  })

  if (type) {
    return data.position + amount <= Math.abs(positionLimit)
  } else {
    return data.position - amount >= -1 * Math.abs(positionLimit)
  }
}

const checkFwdLimit = async ({
  prisma,
  positionLimit,
  userTeamId,
  currencyId,
  type,
  tenorId,
  amount,
}) => {
  // get the spot user postion for the userTeamId and the currencyId
  const data = await prisma.fwdPosition.findFirst({
    where: {
      userTeamId: userTeamId,
      currencyId: currencyId,
      tenorId: tenorId,
    },
  })

  if (type) {
    return data.position + amount <= Math.abs(positionLimit)
  } else {
    return data.position - amount >= -1 * Math.abs(positionLimit)
  }
}

const checkUserTeamPrivilegeDirect = async (
  prisma,
  sessionId,
  userTeamId,
  marketId,
) => {
  const userPrivilege = await prisma.lastUserTeamPrivilege.findFirst({
    where: {
      sessionId: sessionId,
      userTeamId: userTeamId,
      marketId: marketId,
    },
  })

  return userPrivilege.canDirect ? true : false
}

const checkUserTeamPrivilegeNegotiate = async ({
  prisma,
  sessionId,
  userTeamId,
  marketId,
}) => {
  const userPrivilege = await prisma.lastUserTeamPrivilege.findFirst({
    where: {
      sessionId: sessionId,
      userTeamId: userTeamId,
      marketId: marketId,
    },
  })

  return userPrivilege.canNegotiate ? true : false
}

const checkUserTeamPrivilegeCorporate = async ({
  prisma,
  sessionId,
  userTeamId,
  marketId,
}) => {
  const userPrivilege = await prisma.lastUserTeamPrivilege.findFirst({
    where: {
      sessionId: sessionId,
      userTeamId: userTeamId,
      marketId: marketId,
    },
  })

  return userPrivilege.canCorporate ? true : false
}

const updateSessionAfterLogout = async ({
  prisma,
  pubsub,
  userTeamId,
  // userId,
  sessionId,
}) => {
  let values0 = []
  let values1 = []
  let values2 = []

  let isBest
  let isBestMmk
  let isBestFwd

  // Fetch userTeamPrivileges
  const userTeamPrivileges = await prisma.lastUserTeamPrivilege.findMany({
    where: {
      userTeamId: userTeamId,
    },
  })

  // Loop over userTeamPrivileges
  for (const userTeamPrivilege of userTeamPrivileges) {
    if (userTeamPrivilege.isPlayer) {
      switch (userTeamPrivilege.marketId) {
        case 1:
          values0 = await prisma.spotTeamMarketRate.findMany({
            where: {
              userTeamId: userTeamId,
            },
          })
          isBest = await prisma.spotTeamBestMarketRate.findFirst({
            where: {
              userTeamId: userTeamId,
            },
          })

          break

        case 2:
          values1 = await prisma.fwdTeamMarketRate.findMany({
            where: {
              userTeamId: userTeamId,
            },
          })
          isBestFwd = await prisma.fwdTeamBestMarketRate.findFirst({
            where: {
              userTeamId: userTeamId,
            },
          })
          break

        case 3:
          values2 = await prisma.mmkTeamMarketRate.findMany({
            where: {
              userTeamId: userTeamId,
            },
          })
          isBestMmk = await prisma.mmkTeamBestMarketRate.findFirst({
            where: {
              userTeamId: userTeamId,
            },
          })
          break

        default:
          console.warn(`Unexpected marketId: ${userTeamPrivilege.marketId}`)
          break
      }
    }
  }

  try {
    const record_to_delete = await prisma.socketToken.findFirst({
      where: {
        userId: userTeamId,
      },
    })

    if (!record_to_delete) {
      return new GraphQLError(
        'Record to delete not found, user already logged out',
      )
    }

    // Delete the socket token
    await prisma.socketToken.delete({
      where: {
        userId: userTeamId,
      },
    })

    // Publish market data
    if (values0.length > 0) {
      values0.forEach((v) => {
        pubsub.publish('SPOT_MARKET', { data: { ...v, type: true } })
        pubsub.publish('ADMIN_MARKET_RATE', {
          data: { ...v, market: 1, type: true },
        })
      })
    }
    if (values1.length > 0) {
      values1.forEach((v) => {
        pubsub.publish('FWD_MARKET', { data: { ...v, type: true } })
        pubsub.publish('ADMIN_MARKET_RATE', {
          data: { ...v, market: 2, type: true },
        })
      })
    }
    if (values2.length > 0) {
      values2.forEach((v) => {
        pubsub.publish('MMK_MARKET', { data: { ...v, type: true } })
        pubsub.publish('ADMIN_MARKET_RATE', {
          data: { ...v, market: 3, type: true },
        })
      })
    }
  } catch (e) {
    // Log the error for debugging purposes
    console.error(
      'Failed to delete socket token or socket token already deleted',
    )
  }

  // Handle best market rates
  if (isBest) {
    const value_best = await prisma.spotTeamBestMarketRate.findMany({
      where: {
        sessionId: sessionId,
      },
    })
    if (value_best.length > 0) {
      pubsub.publish('SPOT_BEST_MARKET', { data: value_best })
      pubsub.publish('ADMIN_BEST_MARKET', {
        data: value_best.map((v) => ({ ...v, market: 1 })),
      })
      const fairValue = await prisma.fairValue.findMany({
        where: {
          sessionId: sessionId,
        },
      })
      pubsub.publish('FAIR_VALUE', { data: fairValue })
    } else {
      pubsub.publish('ADMIN_BEST_MARKET', {
        data: [{ sessionId: sessionId, market: 1 }],
      })
    }
  }

  if (isBestMmk) {
    const value_best_mmk = await prisma.mmkTeamBestMarketRate.findMany({
      where: {
        sessionId: sessionId,
      },
    })
    if (value_best_mmk.length > 0) {
      pubsub.publish('MMK_BEST_MARKET', { data: value_best_mmk })
      pubsub.publish('ADMIN_BEST_MARKET', {
        data: value_best_mmk.map((v) => ({ ...v, market: 3 })),
      })
      const fairValue = await prisma.fairValue.findMany({
        where: {
          sessionId: sessionId,
        },
      })
      pubsub.publish('FAIR_VALUE', { data: fairValue })
    }
  }

  if (isBestFwd) {
    const value_best_fwd = await prisma.fwdTeamBestMarketRate.findMany({
      where: {
        sessionId: sessionId,
      },
    })
    if (value_best_fwd.length > 0) {
      pubsub.publish('FWD_BEST_MARKET', { data: value_best_fwd })
      pubsub.publish('ADMIN_BEST_MARKET', {
        data: value_best_fwd.map((v) => ({ ...v, market: 2 })),
      })
    }
  }
}

module.exports = {
  DateTime,
  combineAndUpdateLists,
  generateGraph,
  loadExcel,
  timeout,
  Upload,
  fileRenamer,
  loadGraphData,
  ExcelDateToJSDate,
  updateRank,
  writeToLogFile,
  updateSpotScore,
  updateMmkScore,
  updateFwdScore,
  updateUsersGame,
  forward_formula,
  checkSpotLimit,
  checkMmkLimit,
  checkFwdLimit,
  // updateBaseSpotScore,
  checkUserTeamPrivilegeDirect,
  checkUserTeamPrivilegeNegotiate,
  checkUserTeamPrivilegeCorporate,
  // logout
  updateSessionAfterLogout,
}
