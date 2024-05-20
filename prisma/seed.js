const { PrismaClient } = require('@prisma/client')
const dayjs = require('dayjs')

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

  await prisma.user.create({
    data: {
      fullname: 'e',
      email: 'e@estin.dz',
      pass: '12345678',
      phone: 669788086,
      role: true,
    },
  })

  await prisma.user.create({
    data: {
      fullname: 'a',
      email: 'a@gmail.com',
      pass: '12345678',
      phone: 669788086,
      role: true,
    },
  })
  await prisma.user.create({
    data: {
      fullname: 'b',
      email: 'b@gmail.com',
      pass: '12345678',
      phone: 669788086,
      role: true,
    },
  })
  await prisma.user.create({
    data: {
      fullname: 'c',
      email: 'c@gmail.com',
      pass: '12345678',
      phone: 669788086,
      role: true,
    },
  })
  await prisma.user.create({
    data: {
      fullname: 'd',
      email: 'd@gmail.com',
      pass: '12345678',
      phone: 669788086,
      role: true,
    },
  })
  await prisma.user.create({
    data: {
      fullname: 'f',
      email: 'f@gmail.com',
      pass: '12345678',
      phone: 669788086,
      role: true,
    },
  })
  await prisma.market.createMany({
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
  await prisma.tenor.createMany({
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

  await prisma.currency.createMany({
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
  await prisma.superUser.create({
    data: {
      adminId: value.id,
      maxSession: 40,
    },
  })
  await prisma.graphs.create({
    data: {
      title: 'EUR/USD',
    },
  })
  await prisma.graphs.create({
    data: {
      title: 'EUR/CHF',
    },
  })
  await prisma.graphs.create({
    data: {
      title: 'GBP/USD',
    },
  })
}
<<<<<<< HEAD
main()

// .then(() => {
//   prisma.session
//     .create({
//       data: {
//         name: 'session',
//         code: '123456',
//         numComp: 12,
//         startedPos: 1400,
//         limit: 120000,
//         direct: 120000,
//         starting: dayjs().format(),
//         interval: 7,
//         defaultCurrencyId: 1,
//         positionLimit: 600000,
//         config: {
//           create: {},
//         },
//         spread: {
//           create: {
//             value: 1,
//           },
//         },
//         sessionRate: {
//           create: [
//             {
//               currencyId: 2,
//               rate: 120,
//             },
//           ],
//         },
//         sessionMmkRate: {
//           create: [
//             {
//               tenorId: 1,
//               currencyId: 1,
//               rate: 1,
//             },
//             {
//               tenorId: 2,
//               currencyId: 1,
//               rate: 1,
//             },
//             {
//               tenorId: 3,
//               currencyId: 1,
//               rate: 1,
//             },
//             {
//               tenorId: 4,
//               currencyId: 1,
//               rate: 1,
//             },
//             {
//               tenorId: 5,
//               currencyId: 1,
//               rate: 1,
//             },
//             {
//               tenorId: 6,
//               currencyId: 1,
//               rate: 1,
//             },
//             {
//               tenorId: 7,
//               currencyId: 1,
//               rate: 1,
//             },
//             {
//               tenorId: 1,
//               currencyId: 2,
//               rate: 1,
//             },
//             {
//               tenorId: 2,
//               currencyId: 2,
//               rate: 1,
//             },
//             {
//               tenorId: 3,
//               currencyId: 2,
//               rate: 1,
//             },
//             {
//               tenorId: 4,
//               currencyId: 2,
//               rate: 1,
//             },
//             {
//               tenorId: 5,
//               currencyId: 2,
//               rate: 1,
//             },
//             {
//               tenorId: 6,
//               currencyId: 2,
//               rate: 1,
//             },
//             {
//               tenorId: 7,
//               currencyId: 2,
//               rate: 1,
//             },
//           ],
//         },
//         markets: {
//           create: [
//             {
//               marketId: 1,
//             },
//             {
//               marketId: 2,
//             },
//             {
//               marketId: 3,
//             },
//           ],
//         },
//       },
//     })
//     .then(async () => {
//       await prisma.$disconnect()
//     })
//     .catch(async (e) => {
//       console.error(e)
//       await prisma.$disconnect()
//       process.exit(1)
//     })
// })
=======
main().then(() => {
  prisma.session
    .create({
      data: {
        name: 'session',
        code: '123456',
        numComp: 12,
        startedPos: 1400,
        limit: 120000,
        direct: 120000,
        starting: dayjs().format(),
        interval: 7,
        defaultCurrencyId: 1,
        positionLimit: 600000,
        config: {
          create: {},
        },
        spread: {
          create: {
            value: 1,
          },
        },
        sessionRate: {
          create: [
            {
              currencyId: 2,
              rate: 120,
            },
          ],
        },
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
              rate: 1,
            },
            {
              tenorId: 2,
              currencyId: 2,
              rate: 1,
            },
            {
              tenorId: 3,
              currencyId: 2,
              rate: 1,
            },
            {
              tenorId: 4,
              currencyId: 2,
              rate: 1,
            },
            {
              tenorId: 5,
              currencyId: 2,
              rate: 1,
            },
            {
              tenorId: 6,
              currencyId: 2,
              rate: 1,
            },
            {
              tenorId: 7,
              currencyId: 2,
              rate: 1,
            },
          ],
        },
        markets: {
          create: [
            {
              marketId: 1,
            },
            {
              marketId: 2,
            },
            {
              marketId: 3,
            },
          ],
        },
      },
    })
    .then(async () => {
      await prisma.$disconnect()
    })
    .catch(async (e) => {
      console.error(e)
      await prisma.$disconnect()
      process.exit(1)
    })
})
>>>>>>> 31d2253db118e89bcb0aae59dd06aee19a1889f0
