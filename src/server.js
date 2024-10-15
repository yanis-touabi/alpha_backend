// Subscriptions
const ws = require('ws')
const { useServer } = require('graphql-ws/lib/use/ws')
const { execute, subscribe } = require('graphql')

const { schema } = require('./schema')
// const { createContext, pubsub } = require('./context/index')
const { createContext, pubsub } = require('./context')
const { PrismaClient } = require('@prisma/client')

// import pkg from 'body-parser';

const prisma = new PrismaClient()
const { createYoga } = require('graphql-yoga')
const { getUserId, getSocketUserId } = require('./auth/jwt')
const { createServer } = require('node:http')

const {
  makeServer,
  CloseCode,
  stringifyMessage,
  MessageType,
} = require('graphql-ws')
const { writeToLogFile, updateSessionAfterLogout } = require('./utils/types')
const { getSocketSession } = require('./utils')
const dayjs = require('dayjs')

// const server = makeServer({
//     schema, context: (req) => {
//         return createContext(req)
//     },
// });

const yoga = createYoga({
  schema,
  context: (req) => {
    return createContext(req)
  },
  graphqlEndpoint: '/graphql',
  graphiql: {
    subscriptionsProtocol: 'WS',
  },
})

const httpServer = createServer(yoga)

const paths = '/subscriptions'
const wsServer = new ws.Server({
  server: httpServer,
  path: paths,
})

useServer(
  {
    schema: schema,
    context: createContext,
    connectionInitWaitTimeout: 10000,
    execute: (args) => args.rootValue.execute(args),
    subscribe: (args) => args.rootValue.subscribe(args),
    // onConnect: async (ctx) => {
    //   const id = getSocketUserId(ctx)
    //   const session = getSocketSession(ctx)
    //   console.log('session', session)
    //   const test = await IsSubscribed({ userId: id })
    //   if (test) {
    //     const value = await prisma.socketToken.findUnique({
    //       where: {
    //         userId: id ?? 0,
    //       },
    //     })
    //     if (!value) {
    //       prisma.socketToken
    //         .create({
    //           data: {
    //             token: ctx.connectionParams.authentication,
    //             sessionId: session.id,
    //             userId: id,
    //           },
    //         })
    //         .then(() => {
    //           prisma.userSession
    //             .update({
    //               data: {
    //                 isLoggedIn: true,
    //               },
    //               where: {
    //                 id: id,
    //               },
    //             })
    //             .then(() => {
    //               // pubsub.publish('bestmarket')
    //               // pubsub.publish('updatemarket')
    //               // pubsub.publish('bestmarketsession')
    //               // pubsub.publish('admintraders')

    //               // we use all the subscriptions that we need to implement the first alfa paga
    //               pubsub.publish('SPOT_BEST_MARKET')
    //               pubsub.publish('SPOT_MARKET')
    //               // pubsub.publish('bestmarketsession')
    //               // pubsub.publish('admintraders')
    //             })
    //         })
    //     }
    //   } else {
    //     await prisma.socketToken.update({
    //       where: {
    //         userId: id,
    //       },
    //       data: {
    //         time: dayjs().format(),
    //       },
    //     })
    //   }
    // },
    onSubscribe: async (ctx, msg) => {
      const { schema, execute, subscribe, contextFactory, parse, validate } =
        yoga.getEnveloped({
          ...ctx,
          req: ctx.extra.request,
          socket: ctx.extra.socket,
          params: msg.payload,
        })

      const args = {
        schema,
        operationName: msg.payload.operationName,
        document: parse(msg.payload.query),
        variableValues: msg.payload.variables,
        contextValue: await contextFactory(),
        rootValue: {
          execute,
          subscribe,
        },
      }
      const errors = validate(args.schema, args.document)
      if (errors.length) return errors
      return args
    },
    onDisconnect: (ctx, code, reason) => {},
  },
  wsServer,
  10_000,
)

httpServer.listen(4000, async () => {
  setInterval(logout, 4000)
})

const logout = async () => {
  const values = await prisma.socketToken.findMany({
    where: {
      time: {
        lt: dayjs().subtract(7, 's').format(),
      },
    },
    select: {
      userId: true,
      time: true,
    },
  })

  // get the userTeam details for everyone that has the socketToken expired
  const userTeamDetails = await prisma.userTeamDetails.findMany({
    where: {
      id: {
        in: values.map((v) => v.userId),
      },
    },
  })

  // const unseen = await prisma.socketToken.findMany({
  //   select: {
  //     userId: true,
  //     time: true,
  //   },
  // })
  // console.log(values, dayjs().subtract(10, "s").format())
  await prisma.userTeam.updateMany({
    where: {
      // OR: [
      // {
      id: {
        in: values.map((v) => v.userId),
      },
      // },
      // {
      //   NOT: {
      //     id: {
      //       in: unseen.map((v) => v.userId),
      //     },
      //   },
      // },
      // ],
    },
    data: {
      isLoggedIn: false,
    },
  })

  userTeamDetails.map((v) => {
    updateSessionAfterLogout({
      prisma: prisma,
      pubsub: pubsub,
      userTeamId: v.id,
      // userId: v.userId,
      sessionId: v.sessionId,
    })
  })

  // prisma.socketToken
  //   .deleteMany({
  //     where: {
  //       time: {
  //         lt: dayjs().subtract(7, 's').format(),
  //       },
  //     },
  //   })
  //   .then((e) => {
  //     pubsub.publish('BEST_MARKET')
  //     pubsub.publish('UPDATE_MARKET')

  //     // pubsub.publish('bestmarketsession')
  //     // pubsub.publish('admintraders')
  //   })
}

const IsSubscribed = async ({ userId }) => {
  const value = await prisma.socketToken.findUnique({
    where: {
      userId: userId ?? 0,
    },
  })
  return value == undefined
}

const Logout = async ({ userId }) => {
  prisma.socketToken
    .delete({
      where: {
        userId: userId,
      },
    })
    .then((e) => {
      prisma.userSession
        .update({
          data: {
            isLoggedIn: false,
          },
          where: {
            id: userId,
          },
        })
        .then(() => {
          // pubsub.publish('bestmarket')
          // pubsub.publish('updatemarket')
          // pubsub.publish('bestmarketsession')
          // pubsub.publish('admintraders')
        })
    })
    .catch((e) => {
      // pubsub.publish('bestmarket')
      // pubsub.publish('updatemarket')
      // pubsub.publish('admintraders')
      // pubsub.publish('bestmarketsession')
    })
}
