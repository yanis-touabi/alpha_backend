const { PrismaClient } = require('@prisma/client')
const dayjs = require('dayjs')
const faker = require('faker')

const prisma = new PrismaClient()

async function main() {
  const value = await prisma.admin.create({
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

  const userData = []

  for (let i = 0; i < 26; i++) {
    const fullname = String.fromCharCode(97 + i) // 'a' to 'z'
    const email = `${fullname}@gmail.com`

    userData.push({
      fullname: fullname,
      email: email,
      pass: '12345678',
      phone: 669788086,
      role: true,
    })
  }

  const users = await prisma.user.createMany({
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

  // await prisma.session
  //   .create({
  //     data: {
  //       name: 'Session A',
  //       code: '123456',
  //       numComp: 15,
  //       startedPos: 1000,
  //       limit: 10000,
  //       direct: 1000,
  //       starting: new Date(),
  //       interval: 1,
  //       defaultCurrencyId: 1,
  //       sessionRate: [
  //         {
  //           currencyId: 2,
  //           rate: 120,
  //         },
  //         {
  //           currencyId: 2,
  //           rate: 110,
  //         },
  //       ],
  //       sessionCurrency: [
  //         {
  //           currencyId: 1,
  //         },
  //         {
  //           currencyId: 2,
  //         },
  //       ],
  //       sessionMmkRate: [
  //         {
  //           tenorId: 1,
  //           currencyId: 1,
  //           rate: 1,
  //         },
  //         {
  //           tenorId: 2,
  //           currencyId: 1,
  //           rate: 1,
  //         },
  //         {
  //           tenorId: 3,
  //           currencyId: 1,
  //           rate: 1,
  //         },
  //         {
  //           tenorId: 4,
  //           currencyId: 1,
  //           rate: 1,
  //         },
  //         {
  //           tenorId: 5,
  //           currencyId: 1,
  //           rate: 1,
  //         },
  //         {
  //           tenorId: 6,
  //           currencyId: 1,
  //           rate: 1,
  //         },
  //         {
  //           tenorId: 7,
  //           currencyId: 1,
  //           rate: 1,
  //         },
  //         {
  //           tenorId: 1,
  //           currencyId: 2,
  //           rate: 1,
  //         },
  //         {
  //           tenorId: 2,
  //           currencyId: 2,
  //           rate: 1,
  //         },
  //         {
  //           tenorId: 3,
  //           currencyId: 2,
  //           rate: 1,
  //         },
  //         {
  //           tenorId: 4,
  //           currencyId: 2,
  //           rate: 1,
  //         },
  //         {
  //           tenorId: 5,
  //           currencyId: 2,
  //           rate: 1,
  //         },
  //         {
  //           tenorId: 6,
  //           currencyId: 2,
  //           rate: 1,
  //         },
  //         {
  //           tenorId: 7,
  //           currencyId: 2,
  //           rate: 1,
  //         },
  //       ],
  //       markets: {
  //         create: [
  //           {
  //             marketId: 1,
  //           },
  //           {
  //             marketId: 2,
  //           },
  //           {
  //             marketId: 3,
  //           },
  //         ],
  //       },
  //       // graph: [1, 2, 3],
  //     },
  //   })
  //   .then(() => console.log('session created'))

  // const teamNames = new Set()
  // const teamData = []

  // while (teamNames.size < 10) {
  //   const name = faker.lorem.word()
  //   if (!teamNames.has(name)) {
  //     teamNames.add(name)
  //     teamData.push({
  //       name: name,
  //       sessionId: 1,
  //     })
  //   }
  // }

  // const teams = await prisma.team.createMany({
  //   data: teamData,
  // })

  // console.log(`Created ${teams.count} teams`)

  // // Get all user and team IDs
  // let allUsers = await prisma.user.findMany({
  //   select: { id: true },
  // })
  // let allTeams = await prisma.team.findMany({
  //   select: { id: true },
  // })

  // // Generate userTeam data
  // const userTeamData = []
  // const loggedInTeams = new Set()
  // for (let i = 0; i < 100; i++) {
  //   const user = faker.random.arrayElement(allUsers)
  //   const team = faker.random.arrayElement(allTeams)

  //   // Ensure that the team is not already logged in
  //   if (!loggedInTeams.has(team.id)) {
  //     loggedInTeams.add(team.id)
  //     userTeamData.push({
  //       userId: user.id,
  //       teamId: team.id,
  //       isLoggedIn: true,
  //       login: true,
  //       isBanned: faker.datatype.boolean(),
  //     })
  //   } else {
  //     userTeamData.push({
  //       userId: user.id,
  //       teamId: team.id,
  //       isLoggedIn: false,
  //       login: false,
  //       isBanned: faker.datatype.boolean(),
  //     })
  //   }
  // }

  // // Insert userTeam data
  // const userTeams = await prisma.userTeam.createMany({
  //   data: userTeamData,
  // })

  // console.log(`Created ${userTeams.count} userTeams`)

  // // Get all userTeam IDs
  // const userTeams = await prisma.userTeam.findMany({
  //   select: { id: true },
  // })

  // // Generate spotUserScore data
  // const spotUserScoreData = []
  // for (const userTeam of userTeams) {
  //   for (const sessionCurrencyId of [1, 2]) {
  //     spotUserScoreData.push({
  //       sessionCurrencyId: sessionCurrencyId,
  //       userTeamId: userTeam.id,
  //     })
  //   }
  // }

  // // Insert spotUserScore data
  // const spotUserScores = await prisma.spotUserScore.createMany({
  //   data: spotUserScoreData,
  // })

  // console.log(`Created ${spotUserScores.count} spotUserScores`)
}
main().then(() => {})
