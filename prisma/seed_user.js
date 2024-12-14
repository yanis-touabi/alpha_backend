const { createContext } = require('../src/context')

async function addUsers() {
  const context = await createContext({})

  // Access the Prisma client from the context
  const prisma = context.prisma

  const usersData = [
    {
      fullname: 'yanis',
      email: 'yanis.touabi@gmail.com',
      pass: '123456',
      phone: 658294692,
    },
    {
      fullname: 'Yasmine',
      email: 'faresyasmine01@gmail.com',
      pass: 'yasFr28050774..',
      phone: 0,
    },
    {
      fullname: 'Yasmine',
      email: 'faresyasmine01@gamil.com',
      pass: 'yasmine2805',
      phone: 0,
    },
    {
      fullname: "Z'hira",
      email: 'zamellal@esgen.edu.dz',
      pass: 'zahoo2024',
      phone: 552595844,
    },
    {
      fullname: 'Eutamene Baraa',
      email: 'beutamene_etd@esgen.edu.dz',
      pass: 'baraabb25',
      phone: 799229210,
    },
    {
      fullname: 'Narimene',
      email: 'narimene.djelid2003@gmail.com',
      pass: 'narimeneDJ2003',
      phone: 658442701,
    },
    {
      fullname: 'talbi nour',
      email: 'talbi020nour@gmail.com',
      pass: 'nour2003',
      phone: 549831539,
    },
    {
      fullname: 'Malak',
      email: 'mboubekeur_etd@esgen.edu.dz',
      pass: '0551822911',
      phone: 555215708,
    },
    {
      fullname: 'BOUACHE RAHMA',
      email: 'rbouache_etd@esgen.edu.dz',
      pass: 'rahmatrad00',
      phone: 540142867,
    },
    {
      fullname: 'assala',
      email: 'assalabaa@gmail.com',
      pass: 'sahlia.sahlia.',
      phone: 673129706,
    },
    {
      fullname: 'benharket',
      email: 'ibenharkat_etd@esgen.edu.dz',
      pass: 'imene@2003',
      phone: 794641391,
    },
    {
      fullname: 'imene benrahmoun',
      email: 'imenebenrahmoun@gmail.com',
      pass: 'cardinal123',
      phone: 665661973,
    },
    {
      fullname: 'Titi Sid Ahmed',
      email: 'stiti_etd@esgen.edu.dz',
      pass: 'jetrade123',
      phone: 781257465,
    },
    {
      fullname: 'Boutoub islam',
      email: 'boutoubmohamed@gmail.com',
      pass: 'Mohamed_2002@',
      phone: 796975692,
    },
    {
      fullname: 'Yasmine',
      email: 'yasminefz3105@gmail.com',
      pass: 'yasmine2805',
      phone: 0,
    },
    {
      fullname: 'amira',
      email: 'mainaamira2@gmail.com',
      pass: 'wimir',
      phone: 791498225,
    },
    {
      fullname: 'asma',
      email: 'asmessikh_etd@esgen.edu.dz',
      pass: 'asmamessikh2001',
      phone: 541884120,
    },
    {
      fullname: 'x',
      email: 'x@gmail.com',
      pass: '12345678',
      phone: 669788086,
    },
    {
      fullname: 'triek messaouda',
      email: 'mtriek@esgen.edu.dz',
      pass: 'habathlawa',
      phone: 661682369,
    },
    {
      fullname: 'AMELLAL',
      email: 'zehiramellal@gmail.com',
      pass: 'zahoo2025',
      phone: 552595844,
    },
    {
      fullname: 'z',
      email: 'z@gmail.com',
      pass: '12345678',
      phone: 669788086,
    },
  ]

  for (const user of usersData) {
    await prisma.user.create({
      data: user,
    })
  }

  console.log('Data successfully inserted into the User table!')
  await prisma.$disconnect()
}

addUsers().catch((error) => {
  console.error('Error inserting data:', error)
  prisma.$disconnect()
})
