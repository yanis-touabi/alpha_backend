const { createContext } = require('../src/context')

async function addTeams() {
  const context = await createContext({})

  // Access the Prisma client from the context
  const prisma = context.prisma

  const teamsData = [
    {
      name: 'BNA',
      sessionId: 1,
    },
    {
      name: 'CPA',
      sessionId: 1,
    },
    {
      name: 'BEA',
      sessionId: 1,
    },
    {
      name: 'BDL',
      sessionId: 1,
    },
    {
      name: 'SGA DZ',
      sessionId: 1,
    },
    {
      name: 'BNP PARIBAS',
      sessionId: 1,
    },
    {
      name: 'CITY BANK',
      sessionId: 1,
    },
    {
      name: 'AGB',
      sessionId: 1,
    },
    {
      name: 'ABC BANK',
      sessionId: 1,
    },
    {
      name: 'NATIXIS',
      sessionId: 1,
    },
    {
      name: 'CAART',
      sessionId: 1,
    },
    {
      name: 'BADR',
      sessionId: 1,
    },
    {
      name: 'CCR',
      sessionId: 1,
    },
    {
      name: 'CAAR',
      sessionId: 1,
    },
    {
      name: 'CNMA',
      sessionId: 1,
    },
    {
      name: 'SAA',
      sessionId: 1,
    },
    {
      name: 'US Bank',
      sessionId: 1,
    },
    {
      name: 'PNC',
      sessionId: 1,
    },
    {
      name: 'CITIC',
      sessionId: 1,
    },
    {
      name: 'HSBC',
      sessionId: 1,
    },
  ]

  for (const team of teamsData) {
    await prisma.team.create({
      data: team,
    })
  }

  console.log('Data successfully inserted into the Team table!')
  await prisma.$disconnect()
}

addTeams().catch((error) => {
  console.error('Error inserting data:', error)
  prisma.$disconnect()
})
