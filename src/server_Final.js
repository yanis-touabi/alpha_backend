const express = require('express')
const cors = require("cors");
// Subscriptions
const ws = require('ws')
const { useServer } = require('graphql-ws/lib/use/ws');
const { execute, subscribe } = require('graphql');
const compression = require('compression');
const path = require('path');

const app = express()
const { schema } = require('./schema');
const { createHandler } = require('graphql-http/lib/use/express');
const { createContext, pubsub } = require('./context');
const { PrismaClient } = require('@prisma/client');
const { graphqlUploadExpress } = require('graphql-upload-minimal');

// import pkg from 'body-parser';
const cookieParser = require('cookie-parser');
const prisma = new PrismaClient();
const { createYoga } = require('graphql-yoga');
const { getUserId, getSocketUserId } = require('./auth/jwt');
const dayjs = require('dayjs');
const { CloseCode, MessageType, makeServer } = require('graphql-ws');
const { createServer } = require("node:http");
// app.use(express.static(path.join(process.cwd(), "../public")))
// app.use(cors());
// app.use(compression())
// app.use(express.json());
// app.use(express.urlencoded({ extended: false }));
// app.use(cookieParser());

// app.use(graphqlUploadExpress({ maxFileSize: 100000000, maxFiles: 10 }))




// app.use(function (err, req, res, next) {
//     // set locals, only providing error in development
//     res.locals.message = err.message;
//     res.locals.error = err;
//     // render the error page
//     res.status(err.status || 500);
//     
//     res.json({ error: err })
// });

// app.use(function (req,res,next) { // kolpa magkiorika poy de ta kserw
//     // console.log(req)
//     res.header("Access-Control-Allow-Origin", "*");
//     res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Access-Control-Allow-Headers, Access-Control-Request-Method, Access-Control-Request-Headers, Authorization");
//     res.header('Access-Control-Allow-Methods', 'GET, PUT, POST, DELETE, PATCH, OPTIONS');
//     next();
// });

// app.get('/', (req, res) => res.send('GraphQL Server is running'))




// const server = makeServer({ schema });

const yoga = createYoga({
    schema,
    context: (req) => {
        return createContext(req)
    },
    graphqlEndpoint: "/graphql",
    graphiql: {
        subscriptionsProtocol: 'WS',
    }
})

// app.use('/graphql', yoga);

const httpServer = createServer(yoga)


const paths = '/subscriptions'
const wsServer = new ws.Server({
    server: httpServer,
    path: paths
});


useServer(
    {
        schema: schema,
        context: createContext,
        execute,
        subscribe,
        onConnect: async (ctx) => {
            //pubsub.getSubscriber().get()
            // console.debug('Connect');
            const userId = getSocketUserId(ctx);
            if (!userId) {
                return false
            }
            // console.log(userId, "ok")
            IsSubscribed({
                userId: userId
            }).then((data) => {
                // console.log(data)
                if (data) {
                    prisma.userSession.findUnique({
                        where: {
                            id: userId
                        },
                        select: {
                            sessionId: true
                        }
                    }).then((item) => {
                        if (item) {
                            prisma.socketToken.create({
                                data: {
                                    token: ctx.connectionParams?.authentication,
                                    sessionId: item.sessionId,
                                    userId: userId
                                }
                            }).then(() => {
                                prisma.userSession.update({
                                    data: {
                                        isLoggedIn: true,
                                    },
                                    where: {
                                        id: userId,
                                    },
                                }).then(() => {
                                    pubsub.publish("bestmarketsession");
                                    pubsub.publish("bestmarket");
                                    pubsub.publish("updatemarket");
                                    pubsub.publish("admintraders");

                                })
                            }).catch((e) => {
                                pubsub.publish("bestmarket");
                                pubsub.publish("updatemarket");
                                pubsub.publish("admintraders");
                                pubsub.publish("bestmarketsession");
                            })
                        }
                    }).catch((e) => {
                        //console.log(e)
                    })
                }
            })

            // prisma.context
        },
        onSubscribe: async (ctx, msg) => {
            const userId = getSocketUserId(ctx);
            // const session = await prisma.userSession.findUnique({
            //     where:{
            //         id:userId
            //     },
            //     select:{
            //         session:true
            //     }
            // })
            // if(dayjs().diff(dayjs(session.session.starting).startOf("d"),"d")>session.session.interval){
            //     pubsub.publish("me",{
            //         payload:{
            //             id : -1
            //         },
            //         id:userId
            //     })
            // }

            const { schema, execute, subscribe, contextFactory, parse, validate } =
                yoga.getEnveloped({
                    ...ctx,
                    req: ctx.extra.request,
                    socket: ctx.extra.socket,
                    params: msg.payload,
                });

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
            };


            // console.log(userId, "ok")
            IsSubscribed({
                userId: userId
            }).then((data) => {
                // console.log(data)
                if (data) {
                    prisma.userSession.findUnique({
                        where: {
                            id: userId
                        },
                        select: {
                            sessionId: true
                        }
                    }).then((item) => {
                        if (item) {
                            prisma.socketToken.create({
                                data: {
                                    token: ctx.connectionParams?.authentication,
                                    sessionId: item.sessionId,
                                    userId: userId
                                }
                            }).then(() => {
                                prisma.userSession.update({
                                    data: {
                                        isLoggedIn: true,
                                    },
                                    where: {
                                        id: userId,
                                    },
                                }).then(() => {
                                    pubsub.publish("bestmarket");
                                    pubsub.publish("updatemarket");
                                    pubsub.publish("admintraders");
                                    pubsub.publish("bestmarketsession");
                                })
                            }).catch((e) => {
                                pubsub.publish("bestmarket");
                                pubsub.publish("updatemarket");
                                pubsub.publish("admintraders");
                                pubsub.publish("bestmarketsession");
                            })
                        }
                    })
                }
            })
            // 
            // console.debug('Subscribe');
            const errors = validate(args.schema, args.document);
            if (errors.length) return errors;
            return args;

        },
        onNext: async (ctx, msg, args, result) => {
            const userId = getSocketUserId(ctx);

            // console.debug('Next');
        },
        onError: (ctx, msg, errors) => {
            // 
            // console.error('Error');
        },
        onClose: (ctx, code, reason) => {
            // console.log(code,reason)
            try {
                const userId = getSocketUserId(ctx);
                IsSubscribed({
                    userId: userId
                }).then(data => {
                    if (!data) {
                        const userId = getSocketUserId(ctx);
                        Logout({ userId: userId })

                    }
                })
            }
            catch (e) {
                c//onsole.log(e)
            }
        },
        // onComplete: (ctx, msg) => {
        //     IsSubscribed({
        //         token: ctx.connectionParams?.authentication
        //     }).then(data => {
        //         if (!data) {
        //             const userId = getSocketUserId(ctx);
        //             Logout({ userId: userId })
        //         }
        //     })
        // },
    },
    wsServer
);


httpServer.listen(4000, async () => {

    // create and use the websocket server
    await prisma.userSession.updateMany({
        data: {
            isLoggedIn: false
        }
    })
    await prisma.socketToken.deleteMany();
});


// wsServer.on('connection', (socket, request) => {
//     let pinger, pongWait;
//     function ping() {
//         if (socket.readyState === socket.OPEN) {
//         // send the subprotocol level ping message
//         socket.send(stringifyMessage({ type: MessageType.Ping }));

//         // wait for the pong for 6 seconds and then terminate
//         pongWait = setTimeout(() => {
//             clearInterval(pinger);
//             socket.close();
//         }, 6_000);
//         }
//     }
//     pinger = setInterval(() => ping(), 12_000);

//     const closed = server.opened(
//         {
//             protocol: socket.protocol, // will be validated
//             send: (data) => socket.send(data),
//             close: (code, reason) => socket.close(code, reason),
//             onMessage: (cb) =>
//             socket.on('message', async (event) => {
//                 try {
//                 // wait for the the operation to complete
//                 // - if init message, waits for connect
//                 // - if query/mutation, waits for result
//                 // - if subscription, waits for complete
//                 await cb(event.toString());
//                 } catch (err) {
//                 // all errors that could be thrown during the
//                 // execution of operations will be caught here
//                 socket.close(CloseCode.InternalServerError, err.message);
//                 }
//             }),
//             // pong received, clear termination timeout
//             onPong: () => clearTimeout(pongWait),
//         },
//         // pass values to the `extra` field in the context
//         { socket, request },
//         );
//         socket.once('close', (code, reason) => {
//         clearTimeout(pongWait);
//         clearInterval(pinger);
//         closed(code, reason);
//         });
// });

const IsSubscribed = async ({ userId }) => {
    const value = await prisma.socketToken.findUnique({
        where: {
            userId: userId ?? 0
        }
    })
    return value == undefined
}


const Logout = ({ userId }) => {
    prisma.socketToken.delete({
        where: {
            userId: userId
        }
    }).then(e => {
        prisma.userSession.update({
            data: {
                isLoggedIn: false,
            },
            where: {
                id: userId,
            },
        }).then(() => {
            pubsub.publish("bestmarket");
            pubsub.publish("updatemarket");
            pubsub.publish("bestmarketsession");
            pubsub.publish("admintraders");
        })
    }).catch(e => {
        pubsub.publish("bestmarket");
        pubsub.publish("updatemarket");
        pubsub.publish("admintraders");
        pubsub.publish("bestmarketsession");
    })
}
