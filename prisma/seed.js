// const { PrismaClient } = require('@prisma/client')
const { createContext } = require('../src/context')
const dayjs = require('dayjs')
const { faker } = require('@faker-js/faker')
const { v4: uuidv4 } = require('uuid')

// const prisma = new PrismaClient()

async function main() {
  // control the number of insertion by modifiying those values
  const direct = 500 // 500
  const negotiate = 250 // 250
  const corporate = 250 // 250

  const context = await createContext({})

  // Access the Prisma client from the context
  const prisma = context.prisma

  let value = await prisma.admin.create({
    data: {
      user: {
        create: {
          fullname: 'school',
          email: 'etude@univ-alger1.com',
          pass: '12345678',
          phone: 669788086,
          role: false,
        },
      },
    },
  })

  console.log('admin created successfully')

  let userData = []

  for (let i = 0; i < 26; i++) {
    let fullname = String.fromCharCode(97 + i) // 'a' to 'z'
    let email = `${fullname}@gmail.com`

    userData.push({
      fullname: fullname,
      email: email,
      pass: '12345678',
      phone: 669788086,
      role: true,
    })
  }

  let users = await prisma.user.createMany({
    data: userData,
  })

  console.log(`Created ${users.count} users`)

  await prisma.market
    .createMany({
      data: [
        {
          name: 'Spot',
          link: 'spot',
        },
        {
          name: 'Forward',
          link: 'forward',
        },
        {
          name: 'M. Market',
          link: 'mmk',
        },
      ],
    })
    .then(() => console.log('market created'))

  await prisma.tenor
    .createMany({
      data: [
        {
          tenor: 7,
        },
        {
          tenor: 30,
        },
        {
          tenor: 60,
        },
        {
          tenor: 90,
        },
        {
          tenor: 180,
        },
        {
          tenor: 270,
        },
        {
          tenor: 360,
        },
      ],
    })
    .then(() => console.log('tenor created'))

  await prisma.currency
    .createMany({
      data: [
        {
          name: 'DZD',
        },
        {
          name: 'EUR',
        },
        {
          name: 'USD',
        },
      ],
    })
    .then(() => console.log('currency created'))

  await prisma.superUser
    .create({
      data: {
        adminId: value.id,
        maxSession: 40,
      },
    })
    .then(() => console.log('superUser created'))

  await prisma.graphs
    .createMany({
      data: [{ title: 'EUR/USD' }, { title: 'EUR/CHF' }, { title: 'GBP/USD' }],
    })
    .then(() => console.log('graphs created'))

  return 0

  await prisma.session
    .create({
      data: {
        name: 'Session A',
        code: '123456',
        numComp: 15,
        startedPos: 1000,
        limit: 10000,
        direct: 1000,
        starting: new Date(),
        interval: 1,
        defaultCurrencyId: 1,
        positionLimit: 0,
        config: {
          create: {
            playWithLimit: false,
          },
        },
        spread: {
          create: {
            value: 1200,
          },
        },
        // sessionRate: {
        //   create: [
        //     {
        //       currencyId: 2,
        //       rate: 120,
        //     },
        //     {
        //       currencyId: 3,
        //       rate: 110,
        //     },
        //   ],
        // },
        sessionMmkRate: {
          create: [
            {
              tenorId: 1,
              currencyId: 1,
              rate: 1,
            },
            {
              tenorId: 2,
              currencyId: 1,
              rate: 1,
            },
            {
              tenorId: 3,
              currencyId: 1,
              rate: 1,
            },
            {
              tenorId: 4,
              currencyId: 1,
              rate: 1,
            },
            {
              tenorId: 5,
              currencyId: 1,
              rate: 1,
            },
            {
              tenorId: 6,
              currencyId: 1,
              rate: 1,
            },
            {
              tenorId: 7,
              currencyId: 1,
              rate: 1,
            },
            {
              tenorId: 1,
              currencyId: 2,
              rate: 1.2,
            },
            {
              tenorId: 2,
              currencyId: 2,
              rate: 1.2,
            },
            {
              tenorId: 3,
              currencyId: 2,
              rate: 1.2,
            },
            {
              tenorId: 4,
              currencyId: 2,
              rate: 1.2,
            },
            {
              tenorId: 5,
              currencyId: 2,
              rate: 1.2,
            },
            {
              tenorId: 6,
              currencyId: 2,
              rate: 1.2,
            },
            {
              tenorId: 7,
              currencyId: 2,
              rate: 1.2,
            },
            {
              tenorId: 1,
              currencyId: 3,
              rate: 1.5,
            },
            {
              tenorId: 2,
              currencyId: 3,
              rate: 1.5,
            },
            {
              tenorId: 3,
              currencyId: 3,
              rate: 1.5,
            },
            {
              tenorId: 4,
              currencyId: 3,
              rate: 1.5,
            },
            {
              tenorId: 5,
              currencyId: 3,
              rate: 1.5,
            },
            {
              tenorId: 6,
              currencyId: 3,
              rate: 1.5,
            },
            {
              tenorId: 7,
              currencyId: 3,
              rate: 1.5,
            },
          ],
        },
        markets: {
          create: [
            {
              marketId: 1,
            },
            {
              marketId: 3,
            },
            {
              marketId: 2,
            },
          ],
        },
      },
    })
    .then(() => console.log('session created'))

  await prisma.sessionCurrency.createMany({
    data: [
      { baseCurrencyId: 1, currencyId: 2, sessionId: 1 },
      { baseCurrencyId: 1, currencyId: 3, sessionId: 1 },
    ],
  })

  console.log('sessionCurrency created')

  await prisma.sessionRate.createMany({
    data: [
      { sessionId: 1, sessionCurrencyId: 1, rate: 150 },
      { sessionId: 1, sessionCurrencyId: 2, rate: 130 },
    ],
  })

  let teamNames = new Set()
  let teamData = []

  // create the default team
  teamData.push({
    name: 'Session A',
    sessionId: 1,
  })

  while (teamNames.size < 10) {
    let name = faker.lorem.word()
    if (!teamNames.has(name)) {
      teamNames.add(name)
      teamData.push({
        name: name,
        sessionId: 1,
      })
    }
  }

  let teams = await prisma.team.createMany({
    data: teamData,
  })

  console.log(`Created ${teams.count} teams`)

  // Get all user and team IDs
  let allUsers = await prisma.user.findMany({
    select: { id: true },
  })
  let allTeams = await prisma.team.findMany({
    where: {
      id: {
        not: 1, // Exclude teamId equal to 1
      },
    },
    select: { id: true },
  })

  // Generate userTeam data
  let userTeamData = []
  let loggedInTeams = new Set()
  let userTeamPairs = new Set() // To track unique userId and teamId combinations
  let assignedUsers = new Set() // To track users that are already assigned to a team

  for (let i = 0; i < 250; i++) {
    let user = faker.helpers.arrayElement(allUsers)
    let team = faker.helpers.arrayElement(allTeams)

    let pairKey = `${user.id}-${team.id}` // Unique key for the combination

    // Ensure the user is not already assigned to any team and the user-team pair is unique
    if (!userTeamPairs.has(pairKey) && !assignedUsers.has(user.id)) {
      userTeamPairs.add(pairKey)
      assignedUsers.add(user.id) // Mark user as assigned to a team

      // Ensure that the team is not already logged in
      userTeamData.push({
        userId: user.id,
        teamId: team.id,
        isLoggedIn: true,
        login: true,
        isBanned: false,
      })
    }
  }

  // Insert userTeam data
  let userTeams = await prisma.userTeam.createMany({
    data: userTeamData,
  })

  console.log(`Created ${userTeams.count} userTeams`)

  // Get all userTeam entries for the session
  userTeams = await prisma.userTeam.findMany({
    where: {
      team: {
        sessionId: 1,
      },
    },
  })

  // Create a token and a socketToken for each userTeam
  for (const userTeam of userTeams) {
    const refreshToken = uuidv4()
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days from now

    // Create the token
    await prisma.token.create({
      data: {
        userId: userTeam.userId,
        refreshToken,
        expiresAt,
      },
    })

    // Create the socketToken
    const socketToken = uuidv4()
    await prisma.socketToken.create({
      data: {
        token: socketToken,
        sessionId: 1,
        userId: userTeam.id,
      },
    })
  }

  // Get all userTeam IDs
  let userTeamIds = await prisma.userTeam.findMany({
    select: { id: true },
  })

  // Generate spotUserScore data
  let spotUserScoreData = []
  for (let userTeam of userTeamIds) {
    for (let sessionCurrencyId of [1, 2]) {
      spotUserScoreData.push({
        sessionCurrencyId: sessionCurrencyId,
        userTeamId: userTeam.id,
      })
    }
  }

  // Insert spotUserScore data
  let spotUserScores = await prisma.spotUserScore.createMany({
    data: spotUserScoreData,
  })

  console.log(`Created ${spotUserScores.count} spotUserScores`)

  // Get all market IDs
  let marketIds = await prisma.market.findMany({
    select: { id: true },
  })

  // Get all userTeam IDs
  userTeamIds = await prisma.userTeam.findMany({
    select: { id: true },
  })

  let userTeamPrivilegeData = []
  for (let userTeam of userTeamIds) {
    let isPlayerSet = false
    for (let market of marketIds) {
      let isPlayer = false
      if (!isPlayerSet) {
        isPlayer = faker.datatype.boolean()
        if (isPlayer) {
          isPlayerSet = true
        }
      }
      userTeamPrivilegeData.push({
        marketId: market.id,
        userTeamId: userTeam.id,
        isPlayer: isPlayer,
        canDirect: faker.datatype.boolean(0.75),
        canNegotiate: faker.datatype.boolean(0.75),
        canCorporate: faker.datatype.boolean(0.75),
      })
    }
  }

  // Insert userTeamPrivilege data
  let userTeamPrivileges = await prisma.userTeamPrivilege.createMany({
    data: userTeamPrivilegeData,
  })

  console.log(`Created ${userTeamPrivileges.count} userTeamPrivileges`)

  // Get all user teams connected to the spot market with the necessary privileges
  userTeams = await prisma.userTeam.findMany({
    where: {
      userTeamPrivilege: {
        some: {
          marketId: 1,
          isPlayer: true,
          OR: [
            { canDirect: true },
            { canNegotiate: true },
            { canCorporate: true },
          ],
        },
      },
    },
    include: {
      userTeamPrivilege: true,
    },
  })

  // Get all session currency IDs for the spot market
  const sessionCurrencyIds = await prisma.sessionCurrency.findMany({
    where: {
      session: {
        markets: {
          some: {
            marketId: 1,
          },
        },
      },
    },
    select: {
      id: true,
    },
  })

  for (const userTeam of userTeams) {
    for (const sessionCurrency of sessionCurrencyIds) {
      await prisma.spotRate.create({
        data: {
          buy: faker.number.float({ min: 100, max: 130, precision: 0.01 }),
          sell: faker.number.float({ min: 100, max: 130, precision: 0.01 }),
          sessionCurrencyId: sessionCurrency.id,
          userTeamId: userTeam.id,
        },
      })
    }
  }

  console.log(`Spot Rates Created`)

  // Get all user teams connected to the spot market with the necessary privileges for direct transactions
  const directUserTeams = await prisma.userTeam.findMany({
    where: {
      userTeamPrivilege: {
        some: {
          marketId: 1,
          isPlayer: true,
          canDirect: true,
        },
      },
    },
    include: {
      userTeamPrivilege: true,
    },
  })

  // Get all user teams connected to the spot market with the necessary privileges for negotiate transactions
  const negotiateUserTeams = await prisma.userTeam.findMany({
    where: {
      userTeamPrivilege: {
        some: {
          marketId: 1,
          isPlayer: true,
          canNegotiate: true,
        },
      },
    },
    include: {
      userTeamPrivilege: true,
    },
  })

  // Get all user teams connected to the spot market with the necessary privileges for corporate transactions
  const corporateUserTeams = await prisma.userTeam.findMany({
    where: {
      userTeamPrivilege: {
        some: {
          marketId: 1,
          isPlayer: true,
          canCorporate: true,
        },
      },
    },
    include: {
      userTeamPrivilege: true,
    },
  })

  // Get all session rate IDs for the spot market
  const sessionRateIds = await prisma.sessionRate.findMany({
    where: {
      session: {
        markets: {
          some: {
            marketId: 1,
          },
        },
      },
    },
    select: {
      id: true,
      sessionCurrencyId: true,
    },
  })

  // Generate spot transaction data
  const spotTransactionData = []

  // Generate 500 direct transactions
  for (let i = 0; i < direct; i++) {
    const sender = faker.helpers.arrayElement(directUserTeams)
    const recipient = faker.helpers.arrayElement(directUserTeams)
    const sessionRate = faker.helpers.arrayElement(sessionRateIds)
    const spotRate = await prisma.spotRate.findFirst({
      where: {
        userTeamId: sender.id,
        sessionCurrencyId: sessionRate.sessionCurrencyId,
      },
    })

    const session = await prisma.session.findUnique({
      where: {
        id: 1,
      },
    })

    const spotTransaction = await prisma.spotTransaction.create({
      data: {
        type: faker.datatype.boolean(),
        sessionRateId: sessionRate.id,
      },
    })

    await prisma.directSpot.create({
      data: {
        transactionId: spotTransaction.id,
        recipientId: recipient.id,
        rateId: spotRate.id,
        pnlStatic: [],
      },
    })

    // Update user scores
    await calculateSpotScore({
      prisma,
      userTeamId: sender.id,
      sessionCurrencyId: sessionRate.sessionCurrencyId,
      price: spotRate.buy,
      amount: session.direct,
      market: 1,
    })

    await calculateSpotScore({
      prisma,
      userTeamId: recipient.id,
      sessionCurrencyId: sessionRate.sessionCurrencyId,
      price: spotRate.sell,
      amount: session.direct,
      market: 1,
    })
  }

  console.log('direct transactions successfully create ')

  // Generate 250 negotiate transactions
  for (let i = 0; i < negotiate; i++) {
    const sender = faker.helpers.arrayElement(negotiateUserTeams)
    const recipient = faker.helpers.arrayElement(negotiateUserTeams)
    const sessionRate = faker.helpers.arrayElement(sessionRateIds)
    const spotRate = await prisma.spotRate.findFirst({
      where: {
        userTeamId: sender.id,
        sessionCurrencyId: sessionRate.id,
      },
    })

    const spotTransaction = await prisma.spotTransaction.create({
      data: {
        type: faker.datatype.boolean(),
        sessionRateId: sessionRate.id,
      },
    })

    const negotiateSpot = await prisma.negotiateSpot.create({
      data: {
        transactionId: spotTransaction.id,
        amount: faker.number.float({ min: 1000, max: 1000000 }),
        buy: spotRate.buy,
        sell: spotRate.sell,
        recipientId: recipient.id,
        senderId: sender.id,
        finished: false,
        pnlStatic: [],
      },
    })

    // Update user scores
    await calculateSpotScore({
      prisma,
      userTeamId: sender.id,
      sessionCurrencyId: sessionRate.sessionCurrencyId,
      price: (spotRate.buy + spotRate.sell) / 2,
      amount: negotiateSpot.amount,
      market: 1,
    })

    await calculateSpotScore({
      prisma,
      userTeamId: recipient.id,
      sessionCurrencyId: sessionRate.sessionCurrencyId,
      price: (spotRate.buy + spotRate.sell) / 2,
      amount: negotiateSpot.amount,
      market: 1,
    })
  }

  console.log('negotiate transactions successfully create ')

  // Generate 250 corporate transactions
  for (let i = 0; i < corporate; i++) {
    const sessionRate = faker.helpers.arrayElement(sessionRateIds)
    const spotRate = await prisma.spotRate.findFirst({
      where: {
        sessionCurrencyId: sessionRate.id,
      },
    })

    const spotTransaction = await prisma.spotTransaction.create({
      data: {
        type: faker.datatype.boolean(),
        sessionRateId: sessionRate.id,
      },
    })

    const spotCorporate = await prisma.spotCorporate.create({
      data: {
        transactionId: spotTransaction.id,
        amount: faker.number.float({ min: 1000, max: 1000000 }),
        finished: true,
        pnlStatic: [],
      },
    })

    // Generate 5 spotCorporateDeal records for each spotCorporate transaction
    for (let j = 0; j < 5; j++) {
      const dealer = faker.helpers.arrayElement(corporateUserTeams)

      await prisma.spotCorporateDeal.create({
        data: {
          price: faker.number.float({
            min: Math.min(spotRate.buy, spotRate.sell) - 1,
            max: Math.max(spotRate.buy, spotRate.sell) + 1,
            precision: 0.01,
          }),
          dealerId: dealer.id,
          corporateId: spotCorporate.id,
        },
      })
    }

    const spotBlotter = await prisma.spotBlotter.findFirst({
      where: {
        id: spotCorporate.id,
      },
    })

    // Update user scores
    await calculateSpotScore({
      prisma,
      userTeamId: spotBlotter.recipientId,
      sessionCurrencyId: sessionRate.sessionCurrencyId,
      price: spotBlotter.price,
      amount: spotBlotter.amount,
      market: 1,
    })
  }

  console.log('corporate transactions successfully create ')

  console.log(`Created 1000 spot transactions`)

  // ******************************************** MMK ********************************************

  // Get all user teams connected to the mmk market with the necessary privileges
  userTeams = await prisma.userTeam.findMany({
    where: {
      userTeamPrivilege: {
        some: {
          marketId: 3,
          isPlayer: true,
          OR: [
            { canDirect: true },
            { canNegotiate: true },
            { canCorporate: true },
          ],
        },
      },
    },
    include: {
      userTeamPrivilege: true,
    },
  })

  // get all the currencies that are available in the mmk market
  const currencies = await prisma.sessionMmkRate.findMany({
    where: {
      sessionId: 1,
    },
    select: {
      currencyId: true,
    },
  })

  // get all tenors
  let tenors = await prisma.tenor.findMany()

  // Generate mmk rate data
  const mmkRateData = []
  for (const userTeam of userTeams) {
    for (const currency of currencies) {
      for (const tenor of tenors) {
        mmkRateData.push({
          deposit: faker.number.float({ min: 1, max: 100, precision: 0.01 }),
          loan: faker.number.float({ min: 1, max: 100, precision: 0.01 }),
          tenorId: tenor.id,
          currencyId: currency.currencyId,
          userTeamId: userTeam.id,
        })
      }
    }
  }

  // Insert mmk rate data
  const mmkRates = await prisma.mmkRate.createMany({
    data: mmkRateData,
  })

  console.log(`Created ${mmkRates.count} mmk rates`)

  // Get all user teams connected to the mmk market with the necessary privileges for direct transactions
  let mmkDirectUserTeams = await prisma.userTeam.findMany({
    where: {
      userTeamPrivilege: {
        some: {
          marketId: 3,
          isPlayer: true,
          canDirect: true,
        },
      },
    },
    include: {
      userTeamPrivilege: true,
    },
  })

  // Get all user teams connected to the mmk market with the necessary privileges for negotiate transactions
  let mmkNegotiateUserTeams = await prisma.userTeam.findMany({
    where: {
      userTeamPrivilege: {
        some: {
          marketId: 3,
          isPlayer: true,
          canNegotiate: true,
        },
      },
    },
    include: {
      userTeamPrivilege: true,
    },
  })

  // Get all user teams connected to the mmk market with the necessary privileges for corporate transactions
  let mmkCorporateUserTeams = await prisma.userTeam.findMany({
    where: {
      userTeamPrivilege: {
        some: {
          marketId: 3,
          isPlayer: true,
          canCorporate: true,
        },
      },
    },
    include: {
      userTeamPrivilege: true,
    },
  })

  // Get all session mmk rate IDs for the mmk market
  const sessionMmkRateIds = await prisma.sessionMmkRate.findMany({
    where: {
      session: {
        markets: {
          some: {
            marketId: 3,
          },
        },
      },
    },
    select: {
      id: true,
      tenorId: true,
    },
  })

  // Generate mmk user score data
  const mmkUserScoreData = []
  for (const userTeam of directUserTeams) {
    for (const currency of currencies) {
      for (const tenor of tenors) {
        mmkUserScoreData.push({
          userTeamId: userTeam.id,
          currencyId: currency.id,
          tenorId: tenor.id,
        })
      }
    }
  }
  await prisma.mmkUserScore.createMany({
    data: mmkUserScoreData,
  })

  console.log(`Created ${mmkUserScoreData.length} mmk user scores`)

  // Generate 500 direct transactions
  for (let i = 0; i < direct; i++) {
    const sender = faker.helpers.arrayElement(mmkDirectUserTeams)
    const recipient = faker.helpers.arrayElement(mmkDirectUserTeams)
    const sessionMmkRate = faker.helpers.arrayElement(sessionMmkRateIds)
    const mmkRate = await prisma.mmkRate.findFirst({
      where: {
        userTeamId: sender.id,
        currencyId: sessionMmkRate.currencyId,
        tenorId: sessionMmkRate.tenorId,
      },
    })

    const mmkTransaction = await prisma.mmkTransaction.create({
      data: {
        type: faker.datatype.boolean(),
        sessionMmkRateId: sessionMmkRate.id,
      },
    })

    await prisma.directMmk.create({
      data: {
        transactionId: mmkTransaction.id,
        recipientId: recipient.id,
        mmkRateId: mmkRate.id,
      },
    })
  }

  console.log(`Created 500 direct mmk transactions`)

  // Generate 250 negotiate transactions
  for (let i = 0; i < negotiate; i++) {
    const sender = faker.helpers.arrayElement(mmkNegotiateUserTeams)
    const recipient = faker.helpers.arrayElement(mmkNegotiateUserTeams)
    const sessionMmkRate = faker.helpers.arrayElement(sessionMmkRateIds)
    const mmkRate = await prisma.mmkRate.findFirst({
      where: {
        userTeamId: sender.id,
        currencyId: sessionMmkRate.currencyId,
        tenorId: sessionMmkRate.tenorId,
      },
    })

    const mmkTransaction = await prisma.mmkTransaction.create({
      data: {
        type: faker.datatype.boolean(),
        sessionMmkRateId: sessionMmkRate.id,
      },
    })

    await prisma.negotiateMmk.create({
      data: {
        transactionId: mmkTransaction.id,
        amount: faker.number.float({ min: 1, max: 1000 }),
        loan: mmkRate.loan,
        deposit: mmkRate.deposit,
        recipientId: recipient.id,
        senderId: sender.id,
        tenorId: sessionMmkRate.tenorId,
        finished: faker.datatype.boolean(),
      },
    })
  }

  console.log(`Created 250 negotiate mmk transactions`)

  // Generate 250 corporate transactions
  for (let i = 0; i < corporate; i++) {
    const sessionMmkRate = faker.helpers.arrayElement(sessionMmkRateIds)
    const mmkRate = await prisma.mmkRate.findFirst({
      where: {
        currencyId: sessionMmkRate.currencyId,
        tenorId: sessionMmkRate.tenorId,
      },
    })

    const mmkTransaction = await prisma.mmkTransaction.create({
      data: {
        type: faker.datatype.boolean(),
        sessionMmkRateId: sessionMmkRate.id,
      },
    })

    const mmkCorporate = await prisma.mmkCorporate.create({
      data: {
        transactionId: mmkTransaction.id,
        amount: faker.number.float({ min: 1, max: 100000 }),
        finished: true,
        tenorId: sessionMmkRate.tenorId,
      },
    })

    // Generate 5 mmkCorporateDeal records for each mmkCorporate transaction
    for (let j = 0; j < 5; j++) {
      const dealer = faker.helpers.arrayElement(mmkCorporateUserTeams)

      await prisma.mmkCorporateDeal.create({
        data: {
          price: faker.number.float({
            min: Math.min(mmkRate.loan, mmkRate.deposit) - 1,
            max: Math.max(mmkRate.loan, mmkRate.deposit) + 1,
            precision: 0.01,
          }),
          dealerId: dealer.id,
          corporateId: mmkCorporate.id,
        },
      })
    }
  }

  console.log(`Created 250 corporate mmk transactions`)

  console.log(`Created 1000 mmk transactions`)

  // *************************************************** END MMK ***************************************************

  // *************************************************** START FWD ***************************************************

  // get all the user teams connected to the fwd market with the necessary privileges
  userTeams = await prisma.userTeam.findMany({
    where: {
      userTeamPrivilege: {
        some: {
          marketId: 2,
          isPlayer: true,
          OR: [
            { canDirect: true },
            { canNegotiate: true },
            { canCorporate: true },
          ],
        },
      },
    },
    include: {
      userTeamPrivilege: true,
    },
  })

  // Get all session currency IDs for the spot market
  const fwdCurrencies = await prisma.sessionCurrency.findMany({
    where: {
      session: {
        markets: {
          some: {
            marketId: 1,
          },
        },
      },
    },
    select: {
      id: true,
    },
  })

  // get all tenors
  tenors = await prisma.tenor.findMany()

  // Generate mmk rate data
  const fwdRateData = []
  for (const userTeam of userTeams) {
    for (const currency of fwdCurrencies) {
      for (const tenor of tenors) {
        fwdRateData.push({
          buy: faker.number.float({ min: 100, max: 130, precision: 0.01 }),
          sell: faker.number.float({ min: 100, max: 130, precision: 0.01 }),
          vDeposit: faker.number.float({ min: 0, max: 100, precision: 0.01 }),
          vLoan: faker.number.float({ min: 0, max: 100, precision: 0.01 }),
          cvDeposit: faker.number.float({ min: 0, max: 100, precision: 0.01 }),
          cvLoan: faker.number.float({ min: 0, max: 100, precision: 0.01 }),
          tenorId: tenor.id,
          sessionCurrencyId: currency.id,
          userTeamId: userTeam.id,
        })
      }
    }
  }

  // Insert fwd rate data
  const fwdRates = await prisma.fwdRate.createMany({
    data: fwdRateData,
  })

  console.log(`Created ${fwdRates.count} fwd rates`)

  // Get all user teams connected to the mmk market with the necessary privileges for direct transactions
  let fwdDirectUserTeams = await prisma.userTeam.findMany({
    where: {
      userTeamPrivilege: {
        some: {
          marketId: 2,
          isPlayer: true,
          canDirect: true,
        },
      },
    },
    include: {
      userTeamPrivilege: true,
    },
  })

  // Get all user teams connected to the fwd market with the necessary privileges for negotiate transactions
  let fwdNegotiateUserTeams = await prisma.userTeam.findMany({
    where: {
      userTeamPrivilege: {
        some: {
          marketId: 2,
          isPlayer: true,
          canNegotiate: true,
        },
      },
    },
    include: {
      userTeamPrivilege: true,
    },
  })

  // Get all user teams connected to the mmk market with the necessary privileges for corporate transactions
  let fwdCorporateUserTeams = await prisma.userTeam.findMany({
    where: {
      userTeamPrivilege: {
        some: {
          marketId: 2,
          isPlayer: true,
          canCorporate: true,
        },
      },
    },
    include: {
      userTeamPrivilege: true,
    },
  })

  // Get all session fwd rate IDs for the fwd market
  const sessionFwdRateIds = await prisma.fwdRateView.findMany({
    select: {
      id: true,
      tenorId: true,
      sessionId: true,
    },
  })

  // Generate fwd user score data
  const fwdUserScoreData = []
  for (const userTeam of directUserTeams) {
    for (const sessionCurrency of fwdCurrencies) {
      for (const tenor of tenors) {
        fwdUserScoreData.push({
          userTeamId: userTeam.id,
          sessionCurrencyId: sessionCurrency.id,
          tenorId: tenor.id,
        })
      }
    }
  }
  await prisma.fwdUserScore.createMany({
    data: fwdUserScoreData,
  })

  console.log(`Created ${fwdUserScoreData.length} fwd user scores`)

  // Generate 500 direct transactions
  for (let i = 0; i < direct; i++) {
    const sender = faker.helpers.arrayElement(fwdDirectUserTeams)
    const recipient = faker.helpers.arrayElement(fwdDirectUserTeams)
    const sessionFwdRate = faker.helpers.arrayElement(sessionFwdRateIds)
    const fwdRate = await prisma.fwdRate.findFirst({
      where: {
        userTeamId: sender.id,
        sessionCurrencyId: sessionFwdRate.sessionCurrencyId,
        tenorId: sessionFwdRate.tenorId,
      },
    })

    const fwdTransaction = await prisma.fwdTransaction.create({
      data: {
        type: faker.datatype.boolean(),
      },
    })

    await prisma.directForward.create({
      data: {
        transactionId: fwdTransaction.id,
        recipientId: recipient.id,
        fwdRateId: fwdRate.id,
      },
    })
  }

  console.log(`Created 500 direct fwd transactions`)

  // Generate 250 negotiate transactions
  for (let i = 0; i < negotiate; i++) {
    const sender = faker.helpers.arrayElement(fwdNegotiateUserTeams)
    const recipient = faker.helpers.arrayElement(fwdNegotiateUserTeams)
    const sessionFwdRate = faker.helpers.arrayElement(sessionFwdRateIds)
    const fwdRate = await prisma.fwdRate.findFirst({
      where: {
        userTeamId: sender.id,
        sessionCurrencyId: sessionFwdRate.sessionCurrencyId,
        tenorId: sessionFwdRate.tenorId,
      },
    })

    const fwdTransaction = await prisma.fwdTransaction.create({
      data: {
        type: faker.datatype.boolean(),
      },
    })

    await prisma.negotiateForward.create({
      data: {
        transactionId: fwdTransaction.id,
        buy: faker.number.float({ min: 100, max: 130 }),
        sell: faker.number.float({ min: 100, max: 130 }),
        vDeposit: faker.number.float({ min: 0, max: 100 }),
        vLoan: faker.number.float({ min: 0, max: 100 }),
        cvDeposit: faker.number.float({ min: 0, max: 100 }),
        cvLoan: faker.number.float({ min: 0, max: 100 }),
        amount: faker.number.float({ min: 0, max: 1000 }),
        recipientId: recipient.id,
        senderId: sender.id,
        tenorId: sessionFwdRate.tenorId,
        finished: faker.datatype.boolean(),
        sessionCurrencyId: fwdRate.sessionCurrencyId,
        pnlStatic: [],
      },
    })
  }
  console.log(`Created 250 negotiate fwd transactions`)

  // Generate 250 corporate transactions
  for (let i = 0; i < corporate; i++) {
    const sessionFwdRate = faker.helpers.arrayElement(sessionFwdRateIds)
    const fwdRate = await prisma.fwdRate.findFirst({
      where: {
        sessionCurrencyId: sessionFwdRate.sessionCurrencyId,
        tenorId: sessionFwdRate.tenorId,
      },
    })

    const fwdTransaction = await prisma.fwdTransaction.create({
      data: {
        type: faker.datatype.boolean(),
      },
    })

    const fwdCorporate = await prisma.forwardCorporate.create({
      data: {
        transactionId: fwdTransaction.id,
        amount: faker.number.float({ min: 1, max: 100000 }),
        finished: true,
        tenorId: sessionFwdRate.tenorId,
        sessionId: sessionFwdRate.sessionId,
        sessionCurrencyId: fwdRate.sessionCurrencyId,
        pnlStatic: [],
      },
    })

    // Generate 5 mmkCorporateDeal records for each mmkCorporate transaction
    for (let j = 0; j < 5; j++) {
      const dealer = faker.helpers.arrayElement(fwdCorporateUserTeams)

      await prisma.forwardCorporateDeal.create({
        data: {
          spot: faker.number.float({ min: 100, max: 130 }),
          deposit: faker.number.float({ min: 0, max: 100 }),
          loan: faker.number.float({ min: 0, max: 100 }),
          dealerId: dealer.id,
          corporateId: fwdCorporate.id,
        },
      })
    }
  }

  console.log(`Created 250 corporate fwd transactions`)

  console.log(`Created 1000 fwd transactions`)

  // Retrieve transactions, spotTransactions, and mmkTransactions from the database
  // const transactions = await prisma.fwdTransaction.findMany()
  // const spotTransactions = await prisma.directSpot.findMany()
  // const mmkTransactions = await prisma.directMmk.findMany()

  // const hedgedData = []
  // const hedgeCount = 70
  // for (let i = 0; i < hedgeCount; i++) {
  //   const userTeam = faker.helpers.arrayElement(userTeams)
  //   const transaction = faker.helpers.arrayElement(transactions)
  //   const spotTransaction = faker.helpers.arrayElement(spotTransactions)
  //   const mmkTransactionDeposit = faker.helpers.arrayElement(mmkTransactions)
  //   const mmkTransactionLoan = faker.helpers.arrayElement(mmkTransactions)

  //   hedgedData.push({
  //     userTeamId: userTeam.id,
  //     transactionId: transaction.id,
  //     spotTransactionId: spotTransaction.id,
  //     mmkTransactionDepositId: mmkTransactionDeposit.id,
  //     mmkTransactionLoanId: mmkTransactionLoan.id,
  //     pnlStatic: [],
  //   })
  // }

  // // Insert hedged data
  // const hedgedRecords = await prisma.hedged.createMany({
  //   data: hedgedData,
  // })

  // console.log(`Created ${hedgedRecords.count} fwd hedges`)

  // create hedge transactions
}
main().then(() => {})

const calculateSpotScore = async ({
  prisma,
  userTeamId,
  sessionCurrencyId,
  price,
  amount,
  market,
}) => {
  const sessionCurrency = await prisma.sessionCurrency.findUnique({
    where: {
      id: sessionCurrencyId,
    },
    include: {
      session: true,
    },
  })

  const spotRate = await prisma.spotRate.findFirst({
    where: {
      userTeamId: userTeamId,
      sessionCurrencyId: sessionCurrencyId,
    },
  })

  const spotUserScore = await prisma.spotUserScore.findUnique({
    where: {
      userTeamId_sessionCurrencyId: {
        userTeamId: userTeamId,
        sessionCurrencyId: sessionCurrencyId,
      },
    },
  })

  let pnl = 0
  let avgBuy = spotUserScore.avgBuy
  let avgSell = spotUserScore.avgSell
  let buyCount = spotUserScore.buyCount
  let sellCount = spotUserScore.sellCount

  if (
    sessionCurrency.baseCurrencyId !== sessionCurrency.session.defaultCurrencyId
  ) {
    const sessionCurrency1 = await prisma.sessionCurrency.findUnique({
      where: {
        sessionId_currencyId_baseCurrencyId: {
          sessionId: sessionCurrency.sessionId,
          baseCurrencyId: sessionCurrency.session.defaultCurrencyId,
          currencyId: sessionCurrency.currencyId,
        },
      },
    })

    const sessionCurrency2 = await prisma.sessionCurrency.findUnique({
      where: {
        sessionId_currencyId_baseCurrencyId: {
          sessionId: sessionCurrency.sessionId,
          baseCurrencyId: sessionCurrency.session.defaultCurrencyId,
          currencyId: sessionCurrency.baseCurrencyId,
        },
      },
    })

    const spotRate1 = await prisma.spotRate.findFirst({
      where: {
        userTeamId: userTeamId,
        sessionCurrencyId: sessionCurrency1.id,
      },
    })

    const spotRate2 = await prisma.spotRate.findFirst({
      where: {
        userTeamId: userTeamId,
        sessionCurrencyId: sessionCurrency2.id,
      },
    })

    const spotUserScore1 = await prisma.spotUserScore.findUnique({
      where: {
        userTeamId_sessionCurrencyId: {
          userTeamId: userTeamId,
          sessionCurrencyId: sessionCurrency1.id,
        },
      },
    })

    const spotUserScore2 = await prisma.spotUserScore.findUnique({
      where: {
        userTeamId_sessionCurrencyId: {
          userTeamId: userTeamId,
          sessionCurrencyId: sessionCurrency2.id,
        },
      },
    })

    if (spotUserScore.amount > 0) {
      pnl = (spotRate1.sell - avgBuy) * amount
      avgSell = (avgSell * sellCount + spotRate1.sell) / (sellCount + 1)
      sellCount += 1

      const pnl2 = (spotRate2.buy - avgSell) * (amount * price)
      avgBuy = (avgBuy * buyCount + spotRate2.buy) / (buyCount + 1)
      buyCount += 1

      pnl += pnl2
    } else {
      pnl = (avgSell - spotRate1.buy) * amount
      avgBuy = (avgBuy * buyCount + spotRate1.buy) / (buyCount + 1)
      buyCount += 1

      const pnl2 = (spotRate2.sell - avgBuy) * (amount * price)
      avgSell = (avgSell * sellCount + spotRate2.sell) / (sellCount + 1)
      sellCount += 1

      pnl += pnl2
    }
  } else {
    if (spotUserScore.amount > 0) {
      pnl = (price - avgBuy) * amount
      avgSell = (avgSell * sellCount + price) / (sellCount + 1)
      sellCount += 1
    } else {
      pnl = (avgSell - price) * amount
      avgBuy = (avgBuy * buyCount + price) / (buyCount + 1)
      buyCount += 1
    }
  }

  if (pnl > 0) {
    pnl = pnl * market
  }

  await prisma.spotUserScore.update({
    where: {
      id: spotUserScore.id,
    },
    data: {
      avgBuy: avgBuy,
      avgSell: avgSell,
      buyCount: buyCount,
      sellCount: sellCount,
      amount:
        spotUserScore.amount + (spotUserScore.amount > 0 ? -amount : amount),
      staticPnl: spotUserScore.staticPnl + pnl,
    },
  })

  return pnl
}
