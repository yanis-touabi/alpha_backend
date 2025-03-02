const { createContext } = require('../src/context')
const { faker } = require('@faker-js/faker')

async function addTeams(sessionId, nbrTeam) {
  const context = await createContext({})

  // Access the Prisma client from the context
  const prisma = context.prisma

  let teamsData = [
    {
      name: 'BNA',
      sessionId: sessionId,
    },
    {
      name: 'CPA',
      sessionId: sessionId,
    },
    {
      name: 'BEA',
      sessionId: sessionId,
    },
    {
      name: 'BDL',
      sessionId: sessionId,
    },
    {
      name: 'SGA DZ',
      sessionId: sessionId,
    },
    {
      name: 'BNP PARIBAS',
      sessionId: sessionId,
    },
    {
      name: 'CITY BANK',
      sessionId: sessionId,
    },
    {
      name: 'AGB',
      sessionId: sessionId,
    },
    {
      name: 'ABC BANK',
      sessionId: sessionId,
    },
    {
      name: 'NATIXIS',
      sessionId: sessionId,
    },
    {
      name: 'BADR',
      sessionId: sessionId,
    },
    {
      name: 'US Bank',
      sessionId: sessionId,
    },
    {
      name: 'PNC',
      sessionId: sessionId,
    },
    {
      name: 'CITIC',
      sessionId: sessionId,
    },
    {
      name: 'HSBC',
      sessionId: sessionId,
    },
    {
      name: 'SALAM Bank',
      sessionId: sessionId,
    },
    {
      name: 'CNEP',
      sessionId: sessionId,
    },
    {
      name: 'BARAKA',
      sessionId: sessionId,
    },
    {
      name: 'TRUST',
      sessionId: sessionId,
    },
    {
      name: 'FransaBank',
      sessionId: sessionId,
    },
    {
      name: 'Arabe Bank',
      sessionId: sessionId,
    },
  ]

  if (teamsData.length > nbrTeam) {
    teamsData = teamsData.slice(0, nbrTeam) // Keep only the first `nbrTeam` elements
  } else {
    while (nbrTeam > teamsData.length) {
      teamsData.push({
        name: faker.company.name(), // Generates a random company name
        sessionId: sessionId,
      })
    }
  }

  for (const team of teamsData) {
    await prisma.team.upsert({
      where: { name_sessionId: { name: team.name, sessionId: team.sessionId } }, // Ensure you have a unique constraint on (name, sessionId)
      update: {}, // No update needed, we only insert if it doesn't exist
      create: team,
    })
  }

  console.log('Data successfully inserted into the Team table!')
  await prisma.$disconnect()
}

module.exports = {
  addTeams,
}

// addTeams().catch((error) => {
//   console.error('Error inserting data:', error)
//   prisma.$disconnect()
// })
