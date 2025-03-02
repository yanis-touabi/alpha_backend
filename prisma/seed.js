// const { PrismaClient } = require('@prisma/client')
const { createContext } = require('../src/context')
const { calculateSpotScore } = require('./dummy_functions/updateSpotScore')
const { initGame } = require('./dummy_functions/initGame')
const { addTeams } = require('./seed_team')
const dayjs = require('dayjs')
const { faker } = require('@faker-js/faker')
const { v4: uuidv4 } = require('uuid')

async function main() {
  // Create context inside an async function
  const context = await createContext({})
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

  // let userData = []

  // for (let i = 1; i <= 20; i++) {
  //   let fullname = `Trader${('0' + i).slice(-2)}` // 'Trader01' to 'Trader20'
  //   let email = `t${fullname.slice(1)}@gmail.com`

  //   userData.push({
  //     fullname: fullname,
  //     email: email,
  //     pass: '12345678',
  //     phone: 669788086,
  //     role: true,
  //   })
  // }

  // let users = await prisma.user.createMany({
  //   data: userData,
  // })

  // console.log(`Created ${users.count} users`)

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

  // create a session with only spot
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
        sessionRate: {
          create: [
            // {
            //   currencyId: 2,
            //   rate: 140,
            // },
            // {
            //   currencyId: 3,
            //   rate: 120,
            // },
          ],
        },
        // sessionMmkRate: {
        //   create: [
        //     {
        //       tenorId: 1,
        //       currencyId: 1,
        //       rate: 1,
        //     },
        //     {
        //       tenorId: 2,
        //       currencyId: 1,
        //       rate: 1,
        //     },
        //     {
        //       tenorId: 3,
        //       currencyId: 1,
        //       rate: 1,
        //     },
        //     {
        //       tenorId: 4,
        //       currencyId: 1,
        //       rate: 1,
        //     },
        //     {
        //       tenorId: 5,
        //       currencyId: 1,
        //       rate: 1,
        //     },
        //     {
        //       tenorId: 6,
        //       currencyId: 1,
        //       rate: 1,
        //     },
        //     {
        //       tenorId: 7,
        //       currencyId: 1,
        //       rate: 1,
        //     },
        //     {
        //       tenorId: 1,
        //       currencyId: 2,
        //       rate: 1.2,
        //     },
        //     {
        //       tenorId: 2,
        //       currencyId: 2,
        //       rate: 1.2,
        //     },
        //     {
        //       tenorId: 3,
        //       currencyId: 2,
        //       rate: 1.2,
        //     },
        //     {
        //       tenorId: 4,
        //       currencyId: 2,
        //       rate: 1.2,
        //     },
        //     {
        //       tenorId: 5,
        //       currencyId: 2,
        //       rate: 1.2,
        //     },
        //     {
        //       tenorId: 6,
        //       currencyId: 2,
        //       rate: 1.2,
        //     },
        //     {
        //       tenorId: 7,
        //       currencyId: 2,
        //       rate: 1.2,
        //     },
        //     {
        //       tenorId: 1,
        //       currencyId: 3,
        //       rate: 1.5,
        //     },
        //     {
        //       tenorId: 2,
        //       currencyId: 3,
        //       rate: 1.5,
        //     },
        //     {
        //       tenorId: 3,
        //       currencyId: 3,
        //       rate: 1.5,
        //     },
        //     {
        //       tenorId: 4,
        //       currencyId: 3,
        //       rate: 1.5,
        //     },
        //     {
        //       tenorId: 5,
        //       currencyId: 3,
        //       rate: 1.5,
        //     },
        //     {
        //       tenorId: 6,
        //       currencyId: 3,
        //       rate: 1.5,
        //     },
        //     {
        //       tenorId: 7,
        //       currencyId: 3,
        //       rate: 1.5,
        //     },
        //   ],
        // },
        markets: {
          create: [
            {
              marketId: 1,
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

  const session = await prisma.session.findUnique({
    where: {
      id: 1,
    },
  })

  // insert the default team for the session
  await prisma.team.create({
    data: {
      name: session.name,
      sessionId: session.id,
    },
  })

  return 0

  // create the teams included the default team
  await addTeams(session.id, session.name)

  console.log(`teams created`)

  // affect each user to a team

  // Get all user and team IDs
  let allUsers = await prisma.user.findMany({
    where: {
      role: true,
    },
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

  // Ensure we have enough teams for users or vice versa
  let minCount = Math.min(allUsers.length, allTeams.length)

  // Shuffle arrays to randomize assignments
  faker.helpers.shuffle(allUsers)
  faker.helpers.shuffle(allTeams)

  // Generate userTeam data
  let userTeamData = []

  for (let i = 0; i < minCount; i++) {
    userTeamData.push({
      userId: allUsers[i].id,
      teamId: allTeams[i].id,
      isLoggedIn: false,
      login: false,
      isBanned: false,
    })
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

  // Get all market IDs
  let market = await prisma.market.findUnique({
    where: {
      id: 1,
    },
    select: { id: true },
  })

  // Get all userTeam IDs
  userTeamIds = await prisma.userTeam.findMany({
    where: {
      team: {
        sessionId: 1,
      },
    },
    select: { id: true },
  })

  let userTeamPrivilegeData = []
  for (let userTeam of userTeamIds) {
    userTeamPrivilegeData.push({
      marketId: market.id,
      userTeamId: userTeam.id,
      isPlayer: true,
      canDirect: true,
      canNegotiate: true,
      canCorporate: true,
    })
  }

  // Insert userTeamPrivilege data
  let userTeamPrivileges = await prisma.userTeamPrivilege.createMany({
    data: userTeamPrivilegeData,
  })

  console.log(`Created ${userTeamPrivileges.count} userTeamPrivileges`)
}

main()
  .then(() => {
    console.log('Everything was created successfully')
    process.exit(0)
  })
  .catch((error) => {
    console.error('Error creating data:', error)
    process.exit(1)
  })
