const { PrismaClient } = require('@prisma/client')
const { PrismaClient: Sqlite } = require('../prisma_sqlite/client')
const { readFile, utils } = require('xlsx')
const { ExcelDateToJSDate } = require('../src/utils/types')
const dayjs = require('dayjs')
var utc = require('dayjs/plugin/utc')
//dayjs.extend(utc)

const prisma = new PrismaClient()
const sqlite = new Sqlite()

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

  await prisma.tenor.createMany({
    data: [{
      tenor: 7
    },
    {
      tenor: 30
    },
    {
      tenor: 60
    },
    {
      tenor: 90
    },
    {
      tenor: 180
    },
    {
      tenor: 270
    },
    {
      tenor: 360
    }
    ],
  })

  await prisma.currency.createMany({
    data: [{
      name: "DZD"
    },
    {
      name: "EUR"
    },
    {
      name: "USD"
    },
    ]
  })
  await prisma.market.createMany({
    data: [
      {
        name: "Spot"
      },
      {
        name: "Forward"
      },
      {
        name: "Money Market"
      },
    ]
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
async function main0() {
  var workbook = readFile('public/data/eurusd.csv')
  var sheet_name_list = workbook.SheetNames
  var xlData = utils.sheet_to_json(workbook.Sheets[sheet_name_list[0]])

  let cdate = dayjs(ExcelDateToJSDate(xlData[56267].Date), 'MM/DD/YYYY')
  // let value = await prisma.graphs.create({
  //   data: {
  //     title: 'EUR/USD',
  //   },
  // })
  let data = []
  let start = dayjs(ExcelDateToJSDate(xlData[0].Date), 'MM/DD/YYYY').add(6, 'd')
  let i = 0
  let date = dayjs(ExcelDateToJSDate(xlData[0].Date), 'MM/DD/YYYY')
  do {
    let v = xlData[i]
    dateValue = date
    await sqlite.alfaGraph.create({
      data: {
        idGraph: 1,
        dateIndex: dateValue.format(),
        value: v.Close,
      },
    })
    date = date.add(3, "s")

    i += 1
  } while (start.isAfter(date) && i < 5 * 24 * 60 * 60)
  // await sqlite.$transaction(data)

  workbook = readFile('public/data/eurchf.csv')
  sheet_name_list = workbook.SheetNames
  xlData = utils.sheet_to_json(workbook.Sheets[sheet_name_list[0]])

  // value = await prisma.graphs.create({
  //   data: {
  //     title: 'EUR/CHF',
  //   },
  // })
  data = []
  start = dayjs(ExcelDateToJSDate(xlData[0].Date), 'MM/DD/YYYY').add(6, 'day')
  i = 0
  date = dayjs(ExcelDateToJSDate(xlData[0].Date), 'MM/DD/YYYY')

  do {
    let v = xlData[i]

    dateValue = date
    await sqlite.alfaGraph.create({
      data: {
        idGraph: 2,
        dateIndex: dateValue.format(),
        value: v.Close,
      },
    })
    date = date.add(3, "s")
    i += 1
  } while (start.isAfter(date) && i < 5 * 24 * 60 * 60)

  workbook = readFile('public/data/gbpusd.csv')
  sheet_name_list = workbook.SheetNames
  xlData = utils.sheet_to_json(workbook.Sheets[sheet_name_list[0]])

  // value = await prisma.graphs.create({
  //   data: {
  //     title: 'GBP/USD',
  //   },
  // })
  data = []
  start = dayjs(ExcelDateToJSDate(xlData[0].Date), 'MM/DD/YYYY').add(6, 'day')
  i = 0
  date = dayjs(ExcelDateToJSDate(xlData[0].Date), 'MM/DD/YYYY')
  do {
    let v = xlData[i]
    dateValue = date
    await sqlite.alfaGraph.create({
      data: {
        idGraph: 3,
        dateIndex: dateValue.format(),
        value: v.Close,
      },
    })
    date = date.add(3, "s")
    i += 1
  } while (start.isAfter(date) && i < 5 * 24 * 60 * 60)
  // await sqlite.$transaction(data)

  // const value = await prisma.admin.create({
  //   data: {
  //     user: {
  //       create: {
  //         fullname: "school",
  //         email: "etude@essa.com",
  //         pass: "12345678",
  //         phone: 669788086,
  //         role: false
  //       }
  //     }
  //   }
  // })
  // await prisma.superUser.create({
  //   data: {
  //     adminId: value.id,
  //     maxSession: 40
  //   }
  // })
}

const { faker } = require("@faker-js/faker");

async function createFakeUsers(numUsers, sid) {
  for (let i = 0; i < numUsers; i++) {
    const fakeUser = {
      fullname: faker.person.firstName(),
      email: faker.internet.email(),
      pass: faker.internet.password(),
      phone: 2000,
    };

    const uid = await prisma.user.create({
      data: fakeUser,
    });

    const fakeUserSession = {
      sessionId: sid,
      userId: uid.id, // Generates a random number between 1 and 4
    };
    const userSession = await prisma.userSession.create({
      data: fakeUserSession,
    });
  }
}

async function createTenors() {
  const tenorsToCreate = [1, 15, 30]; // Replace with the tenor values you want

  for (const tenorValue of tenorsToCreate) {
    const data_tenor = await prisma.tenor.create({
      data: {
        tenor: tenorValue,
      },
    });
  }
}

async function createFwdRates(rows) {
  const userSessionIds = await prisma.userSession.findMany();
  const tenors = await prisma.Tenor.findMany();
  const currencies = await prisma.currency.findMany();
  const rates = await prisma.Rate.findMany();
  const mmkUserRatesValues = await prisma.mmkUserRates.findMany();
  const mmkUserRatesCvs = await prisma.mmkUserRates.findMany();

  while (rows) {
    cpt1 = Math.floor(Math.random() * tenors.length);
    cpt2 = Math.floor(Math.random() * rates.length);
    cpt3 = Math.floor(Math.random() * mmkUserRatesValues.length);
    cpt4 = Math.floor(Math.random() * mmkUserRatesCvs.length);
    cpt5 = Math.floor(Math.random() * userSessionIds.length);
    cpt6 = Math.floor(Math.random() * currencies.length);

    tenor = tenors[cpt1];
    rate = rates[cpt2];
    mmkUserRatesValue = rates[cpt3];
    mmkUserRatesCv = rates[cpt4];
    userSession = userSessionIds[cpt5];
    currency = currencies[cpt6];

    const fwdrateToInsert = await prisma.fwdRate.create({
      data: {
        rateId: rate.id,
        mmkUserRatesValueId: mmkUserRatesValue.id,
        mmkUserRatesCvId: mmkUserRatesCv.id,
        tenorId: tenor.id,
      },
    });

    const fwdrate = await prisma.fwdRatesView.findUnique({
      where: {
        id: fwdrateToInsert.id,
      },
    });

    const lastMaxQotationBid = await prisma.lastFwdUserQotation.findFirst({
      where: {
        currencyId: currency.id,
        tenorId: tenor.id,
      },
      select: {
        id: true,
        bid: true,
      },
      orderBy: {
        bid: "desc", // Order by 'bid' column in descending order
      },
    });

    const lastMaxBidId = await prisma.bestFwdRatesHistory.findFirst({
      where: {
        type: true,
        currencyId: currency.id,
        tenorId: tenor.id,
      },
      select: {
        fwdRatesId: true,
        id: true,
      },
      orderBy: {
        id: "desc",
      },
    });

    if (!lastMaxBidId) {
      // Insert a new row into BestFwdRates for max bid
      bestFwdRatesBid = await prisma.bestFwdRates.create({
        data: {
          type: true,
          fwdRatesId: fwdrate.id,
        },
      });
    } else if (lastMaxQotationBid.id != lastMaxBidId.fwdRatesId) {
      bestFwdRatesBid = await prisma.bestFwdRates.create({
        data: {
          type: true,
          fwdRatesId: lastMaxQotationBid.id,
        },
      });
    }

    const lastMinQotationAsk = await prisma.lastFwdUserQotation.findFirst({
      where: {
        currencyId: currency.id,
        tenorId: tenor.id,
      },
      select: {
        id: true,
        ask: true,
      },
      orderBy: {
        ask: "asc", // Order by 'ask' column in ascending order
      },
    });

    const lastMinAskId = await prisma.bestFwdRatesHistory.findFirst({
      where: {
        currencyId: currency.id,
        tenorId: tenor.id,
        type: false,
      },
      select: {
        fwdRatesId: true,
        id: true,
      },
      orderBy: {
        id: "desc",
      },
    });

    if (!lastMinAskId) {
      // Insert a new row into BestFwdRates for max bid
      bestFwdRatesAsk = await prisma.bestFwdRates.create({
        data: {
          type: false,
          fwdRatesId: fwdrate.id,
        },
      });
    } else if (lastMinQotationAsk.id != lastMinAskId.fwdRatesId) {
      bestFwdRatesAsk = await prisma.bestFwdRates.create({
        data: {
          type: false,
          fwdRatesId: lastMinQotationAsk.id,
        },
      });
    }

    rows = rows - 1;
  }

  console.log("FwdRates records created successfully.");
}

async function createSocketToken() {
  const sessions = await prisma.session.findMany();
  const users = await prisma.user.findMany();

  for (const session of sessions) {
    for (const user of users) {
      const socketToken = await prisma.socketToken.create({
        data: {
          token: faker.internet.password(),
          sessionId: session.id,
          userId: user.id,
        },
      });
    }
  }
  console.log("SocketToken records created successfully.");
}

async function createRandomRate(rows) {
  try {
    const currencies = await prisma.currency.findMany();
    const userSessions = await prisma.userSession.findMany();

    while (rows > 0) {
      const buy = parseFloat(faker.finance.amount(100.0, 150.0, 3));
      const sell = parseFloat(faker.finance.amount(buy, buy + 1.26, 3));

      const cpt1 = Math.floor(Math.random() * currencies.length);
      const cpt2 = Math.floor(Math.random() * userSessions.length);

      const currency = currencies[cpt1];
      const userSession = userSessions[cpt2];

      await prisma.spotRate.create({
        data: {
          buy: buy,
          sell: sell,
          currencyId: currency.id,
          userSessionId: userSession,
        },
      });

      rows--;
    }

    console.log("MmkTransaction created successfully.");
  } catch (error) {
    console.error("Error while creating rate records:", error);
  } finally {
    await prisma.$disconnect();
  }
}

async function createRandoMmkUserRate(rows) {
  try {
    const currencies = await prisma.currency.findMany();
    const userSessions = await prisma.userSession.findMany();
    const tenors = await prisma.Tenor.findMany();

    while (rows > 0) {
      const deposit = parseFloat(faker.finance.amount(1000.0, 1500.0, 3));
      const loan = parseFloat(
        faker.finance.amount(deposit, deposit + 500.0, 3)
      );

      const cpt1 = Math.floor(Math.random() * currencies.length);
      const cpt2 = Math.floor(Math.random() * userSessions.length);
      const cpt3 = Math.floor(Math.random() * tenors.length);

      const currency = currencies[cpt1];
      const userSession = userSessions[cpt2];
      const tenor = tenors[cpt3];

      await prisma.mmkUserRates.create({
        data: {
          deposit,
          loan,
          currencyId: currency.id,
          userSessionId: userSession.id,
          tenorId: tenor.id,
        },
      });

      rows--;
    }

    console.log("MmkTransaction created successfully.");
  } catch (error) {
    console.error("Error while creating rate records:", error);
  } finally {
    await prisma.$disconnect();
  }
}

async function createMmkTransaction(rows) {
  try {
    const currencies = await prisma.currency.findMany();
    const sessions = await prisma.session.findMany();
    const tenors = await prisma.Tenor.findMany();

    while (rows > 0) {
      const bid = parseFloat(faker.finance.amount(1.0, 1.5, 3)); // Generate a random bid value
      const ask = parseFloat(faker.finance.amount(bid, bid + 0.5, 3)); // Generate a random ask value slightly higher than bid

      const cpt1 = Math.floor(Math.random() * currencies.length);
      const cpt2 = Math.floor(Math.random() * sessions.length);
      const cpt3 = Math.floor(Math.random() * tenors.length);

      const currency = currencies[cpt1];
      const session = sessions[cpt2];
      const tenor = tenors[cpt3];

      await prisma.mmkTransaction.create({
        data: {
          bid,
          ask,
          sessionId: session.id,
          currencyId: currency.id,
          tenorId: tenor.id,
        },
      });

      rows--;
    }

    console.log("Rate records created successfully.");
  } catch (error) {
    console.error("Error while creating rate records:", error);
  } finally {
    await prisma.$disconnect();
  }
}

async function createSessionRate(rows) {
  try {
    const currencies = await prisma.currency.findMany();

    while (rows > 0) {
      const rate = parseFloat(faker.finance.amount(1.0, 2.5, 3)); // Generate a random bid value

      cpt1 = Math.floor(Math.random() * currencies.length);

      const currency = currencies[cpt1];

      await prisma.sessionRate.create({
        data: {
          rate,
          sessionCurrencyId: currency.id,
        },
      });

      rows--;
    }

    console.log("Rate records created successfully.");
  } catch (error) {
    console.error("Error while creating rate records:", error);
  } finally {
    await prisma.$disconnect();
  }
}

async function createDirectForward(rows) {
  try {
    const sessionRates = await prisma.sessionRate.findMany();
    const fwdRates = await prisma.fwdRate.findMany();
    const userSessionIds = await prisma.userSession.findMany();
    // Generate a random Boolean (true or false)
    const randomBoolean = Math.random() < 0.5;

    while (rows > 0) {
      cpt1 = Math.floor(Math.random() * sessionRates.length);
      cpt2 = Math.floor(Math.random() * fwdRates.length);
      cpt3 = Math.floor(Math.random() * userSessionIds.length);

      const amount = parseFloat(faker.finance.amount(1000.0, 1500.0, 3));

      const sessionRate = sessionRates[cpt1];
      const fwdRate = fwdRates[cpt2];
      const userSessionId = userSessionIds[cpt3];

      // 3. Create a new Transaction
      const transaction = await prisma.Transaction.create({
        data: {
          type: randomBoolean,
          sessionRateId: sessionRate.id, // Use the sessionRateId obtained from the previous step
        },
      });

      // 4. Create a new DirectForward associated with the Transaction
      await prisma.directForward.create({
        data: {
          amount: amount,
          type: randomBoolean,
          FwdRatesId: fwdRate.id,
          recipientId: userSessionId.id,
          transactionId: transaction.id,
        },
      });

      rows--;
    }

    console.log("Rate records created successfully.");
  } catch (error) {
    console.error("Error while creating rate records:", error);
  } finally {
    await prisma.$disconnect();
  }
}

async function createNegotiateForward(rows) {
  try {
    const sessionRates = await prisma.sessionRate.findMany();
    const recipients = await prisma.userSession.findMany();
    const senders = await prisma.userSession.findMany();
    const tenors = await prisma.Tenor.findMany();

    // Generate a random Boolean (true or false)
    const randomBoolean = Math.random() < 0.5;

    while (rows > 0) {
      cpt1 = Math.floor(Math.random() * sessionRates.length);
      cpt2 = Math.floor(Math.random() * recipients.length);
      cpt3 = Math.floor(Math.random() * senders.length);
      cpt4 = Math.floor(Math.random() * tenors.length);

      const amount = parseFloat(faker.finance.amount(1000.0, 1500.0, 3));
      const sessionRate = sessionRates[cpt1];
      const recipient = recipients[cpt2];
      const sender = senders[cpt3];
      const tenor = tenors[cpt4];

      // 3. Create a new Transaction
      const transaction = await prisma.Transaction.create({
        data: {
          type: randomBoolean,
          sessionRateId: sessionRate.id, // Use the sessionRateId obtained from the previous step
        },
      });

      // 4. Create a new Negotiate Forward associated with the Transaction
      await prisma.negotiateForward.create({
        data: {
          amount: amount,
          transactionId: transaction.id,
          recipientId: recipient.id,
          senderId: sender.id,
          tenorId: tenor.id,
        },
      });

      rows--;
    }

    console.log("Negotiate Forward records created successfully.");
  } catch (error) {
    console.error("Error while creating Negotiate Forward records:", error);
  } finally {
    await prisma.$disconnect();
  }
}

async function createForwardCorporate(rows) {
  try {
    const sessionRates = await prisma.sessionRate.findMany();
    const tenors = await prisma.Tenor.findMany();
    // Generate a random Boolean (true or false)
    const randomBoolean = Math.random() < 0.5;

    while (rows > 0) {
      cpt1 = Math.floor(Math.random() * sessionRates.length);
      cpt2 = Math.floor(Math.random() * tenors.length);

      const sessionRate = sessionRates[cpt1];
      const tenor = tenors[cpt2];

      const amount = parseFloat(faker.finance.amount(1000.0, 1500.0, 3));

      // 3. Create a new Transaction
      const transaction = await prisma.Transaction.create({
        data: {
          type: randomBoolean,
          sessionRateId: sessionRate.id, // Use the sessionRateId obtained from the previous step
        },
      });

      // 4. Create a new DirectForward associated with the Transaction
      await prisma.forwardCorporate.create({
        data: {
          amount: amount,
          finished: true,
          tenorId: tenor.id,
          transactionId: transaction.id,
        },
      });

      rows--;
    }

    console.log("forward corporate records created successfully.");
  } catch (error) {
    console.error("Error while creating forward corporate records:", error);
  } finally {
    await prisma.$disconnect();
  }
}

async function createForwardCorporateDeal(rows) {
  try {
    const userSessionIds = await prisma.userSession.findMany();
    const fwdcorporates = await prisma.forwardCorporate.findMany();

    while (rows > 0) {
      cpt1 = Math.floor(Math.random() * userSessionIds.length);
      cpt2 = Math.floor(Math.random() * fwdcorporates.length);

      const userSessionId = userSessionIds[cpt1];
      const fwdcorporate = fwdcorporates[cpt2];
      const price = parseFloat(faker.finance.amount(1.0, 1.5, 3));

      // 4. Create a new DirectForward associated with the Transaction
      await prisma.forwardCorporateDeal.create({
        data: {
          price: price,
          dealerId: userSessionId.id,
          corporateId: fwdcorporate.id,
        },
      });

      rows--;
    }

    console.log("forward corporate records created successfully.");
  } catch (error) {
    console.error("Error while creating forward corporate records:", error);
  } finally {
    await prisma.$disconnect();
  }
}

async function main4() {
  try {
    // Create Sessions
    const session1 = await prisma.session.create({
      data: {
        name: "Session A",
        code: "SA",
        numComp: 5,
        startedPos: 100.0,
        limit: 1000.0,
        direct: 200.0,
        interval: 60,
      },
    });

    // const session2 = await prisma.session.create({
    //   data: {
    //     name: "Session B",
    //     code: "SB",
    //     numComp: 5,
    //     startedPos: 100.0,
    //     limit: 1000.0,
    //     direct: 200.0,
    //     interval: 60,
    //   },
    // });

    // Create Currencies
    const currency1 = await prisma.currency.create({
      data: {
        name: "DZD",
      },
    });

    // Create Currencies
    const currency2 = await prisma.currency.create({
      data: {
        name: "USD",
      },
    });

    const currency3 = await prisma.currency.create({
      data: {
        name: "EUR",
      },
    });

    // Usage: Call createFakeUsers to create 4 fake users.
    await createFakeUsers(4, session1.id)
      .then(() => {
        console.log("Fake users created successfully.");
      })
      .catch((error) => {
        console.error("Error creating fake users:", error);
      });

    // Usage: Call createTenors to create three Tenor records.


    await createRandomRate(100)
      .then(() => {
        console.log("RandomRate created successfully.");
      })
      .catch((error) => {
        console.error("Error creating RandomRate records:", error);
      });





    console.log("UserSession and FwdRates data seeding complete.");
  } catch (error) {
    console.error("Error seeding UserSession and FwdRates data:", error);
  } finally {
    await prisma.$disconnect();
  }

  await createSocketToken()
    .then(() => {
      console.log("socketToken created successfully.");
    })
    .catch((error) => {
      console.error("Error creating socketToken records:", error);
    });

  await createSessionRate(100)
    .then(() => {
      console.log("SessionRate records created successfully.");
    })
    .catch((error) => {
      console.error("Error creating SessionRate records:", error);
    });


}



main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
