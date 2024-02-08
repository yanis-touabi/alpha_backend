const { hash, compare } = require('bcryptjs')
const dayjs = require('dayjs')

var utc = require('dayjs/plugin/utc')
//dayjs.extend(utc)

const { sign } = require('jsonwebtoken')
const {
  inputObjectType,
  arg,
  intArg,
  nonNull,
  stringArg,
  extendType,
} = require('nexus')

const {
  APP_SECRET,
  getUserId,
  REFRECH_SECRET,
  getUserType,
  getUserIdRefresh,
} = require('../auth/jwt')
const { GraphQLError } = require('graphql')
const { getSession } = require('../utils')

const getAccessExpiry = () => dayjs().add(10, "m").toDate()
const getRefreshExpiry = () => dayjs().add(30, 'd').toDate()

const Query = extendType({
  type: 'Query',

  /** Admin Function */
  definition(t) {
    t.field('balance', {
      type: 'SpotRank',
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        const value = await context.prisma.spotRank.findFirst({
          where: {
            userSessionId: userId
          }
        })
        return value
      }
    })
    t.nonNull.list.nonNull.field('AllUsers', {
      type: 'User',
      resolve: async (_, args, context) => {
        const adminType = getUserType(context)
        const admin = getUserId(context)
        if (adminType == 2) {
          return context.prisma.user.findMany({
            where: {
              role: true,
            },
          })
        } else {
          let data = []
          let value = await context.prisma.admin.findUnique({
            where: {
              id: admin,
            },
            include: {
              sessions: {
                include: {
                  session: {
                    include: {
                      users: {
                        include: {
                          user: true,
                        },
                      },
                    },
                  },
                },
              },
            },
          })
          value.sessions.map((v1, i) => {
            v1.session.users.map((v2, i) => {
              data.push(v2.user)
            })
          })
          return data
        }
      },
    })
    t.nonNull.list.nonNull.field('AllOnlineUsers', {
      type: 'UserSession',
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        const data = await context.prisma.userSession.findUnique({
          where: {
            id: userId
          },
          select: {
            sessionId: true
          }
        })
        return context.prisma.userSession.findMany({
          where: {
            isLoggedIn: true,
            sessionId: data.sessionId,
            NOT: {
              id: userId,
            },
          },
          include: {
            user: true,
          },
          orderBy: {
            id: 'asc',
          },
        })
      },
    })

    t.nullable.field('me', {
      type: 'UserSession',
      resolve: async (parent, args, context) => {
        const userId = getUserId(context)
        const user = await context.prisma.userSession.findFirst({
          where: {
            id: Number(userId),
            user: {
              role: true,
            },
          },
          include: {
            user: true,
          },
        })
        return user
      },
    })

    t.nullable.field('check', {
      type: 'UserSession',
      resolve: (parent, args, context) => {
        const userId = getUserId(context)


        // console.log(userId, "ok")
        IsSubscribed({
          userId: userId
        }, context.prisma).then((data) => {

          if (data) {
            context.prisma.userSession.findUnique({
              where: {
                id: userId
              },
              select: {
                sessionId: true
              }
            }).then((item) => {
              context.prisma.socketToken.create({
                data: {
                  token: context.req.headers.authorization,
                  sessionId: item.sessionId,
                  userId: userId
                }
              }).then(() => {
                context.prisma.userSession.update({
                  data: {
                    isLoggedIn: true,
                  },
                  where: {
                    id: userId,
                  },
                }).then(() => {
                  context.pubsub.publish("bestmarket");
                  context.pubsub.publish("bestmarketsession");
                  context.pubsub.publish("updatemarket");
                  context.pubsub.publish("admintraders");
                })
              }).catch((e) => {
                // console.log(e)
              })
            })
          }
          else {
            context.pubsub.publish("bestmarket");
            context.pubsub.publish("bestmarketsession");
            context.pubsub.publish("updatemarket");
            context.pubsub.publish("admintraders");
          }
        })

        return {
          id: userId
        }
      },
    })
    t.nonNull.field('sessionCheck', {
      type: 'UserSession',
      resolve: async (parent, args, context) => {
        const userId = getUserId(context)
        const session = await context.prisma.userSession.findUnique({
          where: {
            id: userId
          },
          select: {
            id: true,
            session: true
          }
        })
        // console.log(session)  
        if (dayjs().diff(dayjs(session.session.starting).startOf("d"), "d") > session.session.interval) {
          return {
            id: -1
          }
        }
        return session
      },
    })

    t.field('UsersById', {
      type: 'User',
      args: {
        id: intArg(),
      },
      resolve: async (_, args, context) => {
        const value = await context.prisma.user.findFirst({
          where: {
            id: args.id,
          },
        })
        return value
      },
    })
    t.field('UsersById', {
      type: 'User',
      args: {
        id: intArg(),
      },
      resolve: async (_, args, context) => {
        const value = await context.prisma.user.findFirst({
          where: {
            id: args.id,
          },
        })
        return value
      },
    })
    // t.nonNull.field('Login', {
    //     type: 'User',
    //     args: {
    //         email: nonNull(stringArg()),
    //         pass: nonNull(stringArg())
    //     },
    //     resolve: (_, args, context) => {
    //         return context.prisma.user.findUnique({
    //             where: {
    //                 email: args.email,
    //                 pass: args.pass,
    //                 role: true
    //             }
    //         })
    //     }
    // })
  },
})

const Mutation = extendType({
  type: 'Mutation',
  definition(t) {
    t.field('UpdateProfile', {
      type: 'AuthPayload',
      args: {
        data: nonNull(
          arg({
            type: 'UserCreateInput',
          }),
        ),
      },
      resolve: async (_parent, args, context) => {
        const id = getUserId(context)
        const hashedPassword = args.data.pass
        // const hashedPassword = await hash(args.data.pass, 10)
        const { userId } = await context.prisma.userSession.findUnique({
          where: {
            id: id,
          },
        })
        const user = await context.prisma.user.update({
          where: {
            id: userId,
          },
          data: {
            fullname: args.data.fullname,
            email: args.data.email,
            pass: hashedPassword,
            phone: args.data.phone,
          },
          include: {
            userSession: true,
          },
        })
        return {
          user,
        }
      },
    })
    t.boolean('heartbreak', {
      resolve: async (_parent, args, context) => {
        const id = getUserId(context)
        if (!id) {
          return false
        }
        const session = getSession(context)

        const userSession = await context.prisma.userSession.findUnique({
          where: {
            id: id ?? 0
          }
        })
        if (userSession?.login) {
          const value = await context.prisma.socketToken.findFirst({
            where: {
              OR: [
                {
                  userId: id ?? 0
                },
                {
                  token: context.req.headers.authorization
                }
              ]
            }
          })
          // console.log(context.req.headers.authorization, value, id)
          if (value === null) {
            context.prisma.socketToken.create({
              data: {
                token: context.req.headers.authorization,
                sessionId: session.id,
                userId: id
              }
            }).then(() => {
              context.prisma.userSession.update({
                data: {
                  isLoggedIn: true,
                },
                where: {
                  id: id,
                },
              }).then(() => {
                context.pubsub.publish("bestmarket");
                context.pubsub.publish("updatemarket");
                context.pubsub.publish("bestmarketsession");
                context.pubsub.publish("admintraders");
              }).catch((e) => { })
            })
          } else {
            await context.prisma.socketToken.update({
              where: {
                userId: id
              },
              data: {
                time: dayjs().format()
              }
            })
          }
        }
        return true
      },
    })


    t.field('signup', {
      type: 'User',
      args: {
        data: nonNull(
          arg({
            type: 'UserCreateInput',
          }),
        ),
      },
      resolve: async (_parent, args, context) => {
        //console.log(args)
        const hashedPassword = args.data.pass
        try {
          const user = await context.prisma.user.create({
            data: {
              fullname: args.data.fullname,
              email: args.data.email,
              pass: hashedPassword,
              phone: args.data.phone,
            },
          })
          return user
        } catch (e) {
          return new GraphQLError(`Email ${args.data.email} Already Exists`)
        }
      },
    })
    // t.boolean('heartbreak', {
    //   resolve: async (_parent, args, context) => {
    //     const id = getUserId(context)
    //     context.prisma.socketToken.delete({
    //       where: {
    //         userId: id
    //       }
    //     }).then(e => {
    //       context.prisma.userSession.update({
    //         data: {
    //           isLoggedIn: false,
    //         },
    //         where: {
    //           id: id,
    //         },
    //       }).then(() => {
    //         context.pubsub.publish("bestmarket");
    //         context.pubsub.publish("updatemarket");
    //         context.pubsub.publish("bestmarketsession");
    //         context.pubsub.publish("admintraders");
    //       })
    //     }).catch(e => {
    //       // console.log(e)
    //       context.pubsub.publish("bestmarket");
    //       context.pubsub.publish("updatemarket");
    //       context.pubsub.publish("admintraders");
    //       context.pubsub.publish("bestmarketsession");
    //     })
    //     return true
    //   },
    // })
    t.field('logout', {
      type: 'Token',
      resolve: async (_parent, args, context) => {
        const userId = getUserId(context)
        // console.log(userId)
        //
        //
        await context.prisma.userSession.update({
          data: {
            isLoggedIn: false,
            login: false
          },
          where: {
            id: userId,
          },
        })
        const tokenId = context.req.headers['token-id']
        const value = await context.prisma.token.delete({
          where: {
            id: tokenId,
          },
        })
        context.prisma.socketToken.delete({
          where: {
            userId: userId
          }
        }).then((e) => {
          context.pubsub.publish('bestmarket')
          context.pubsub.publish("updatemarket");
          context.pubsub.publish("admintraders");
          context.pubsub.publish("bestmarketsession");
        }
        )
          .catch(e => {
            context.pubsub.publish('bestmarket')
            context.pubsub.publish("updatemarket");
            context.pubsub.publish("admintraders");
            context.pubsub.publish("bestmarketsession");
          })
        return value
      },
    })
    t.field('login', {
      type: 'AuthPayload',
      args: {
        email: nonNull(stringArg()),
        password: nonNull(stringArg()),
        session: nonNull(stringArg()),
        code: nonNull(stringArg()),
      },
      resolve: async (_parent, { email, password, session, code }, context) => {
        const sessionId = await context.prisma.session.findFirst({
          where: {
            name: session,
            code: code,
          },
        })
        if (sessionId == null) {
          return new GraphQLError('Session Not valid')
        }
        if (dayjs().diff(dayjs(sessionId.starting)) < 0) {
          return new GraphQLError('Session Not Started Yet')
        }
        if (dayjs().diff(dayjs(sessionId.starting), 'd') > sessionId.interval) {
          return new GraphQLError('Session is over')
        }
        const user = await context.prisma.user.findFirst({
          where: {
            email: email,
            role: true,
          },
        })
        if (!user) {
          return new GraphQLError(`No user found for email: ${email}`)
        }
        const passwordValid = password == user.pass
        // const passwordValid = await compare(password, user.user.pass)
        if (!passwordValid) {
          return new GraphQLError('Invalid password')
        }
        let userSession = await context.prisma.userSession.findFirst({
          where: {
            sessionId: sessionId.id,
            userId: user.id,
          },
          include: {
            user: true,
            session: true,
          },
        })
        if (!userSession) {
          const { _count } = await context.prisma.userSession.aggregate({
            where: {
              sessionId: sessionId.id,
            },
            _count: {
              _all: true,
            },
          })
          if (_count._all >= sessionId.numComp) {
            return new GraphQLError(`The Session Reachs Max Competitors`)
          }
          userSession = await context.prisma.userSession.create({
            data: {
              sessionId: sessionId.id,
              userId: user.id,
            },
            include: {
              user: true,
              session: true,
            },
          })
        }

        const tokenId = context.req.headers['token-id']
        context.prisma.token.delete({
          where: {
            id: tokenId,
          },
        })
        const value = await handeleSigin(userSession, context.prisma)
        // context.prisma.socketToken.delete({
        //   where: {
        //     userId: userSession.id
        //   }
        // }).then(() => {
        context.prisma.socketToken.create({
          data: {
            token: value.accessToken,
            sessionId: sessionId.id,
            userId: userSession.id
          }
        }).then(e => {
          context.pubsub.publish("bestmarket");
          context.pubsub.publish("updatemarket");
          context.pubsub.publish("admintraders");
          context.pubsub.publish("bestmarketsession");
        }).catch(e => {
          context.pubsub.publish('bestmarket')
          context.pubsub.publish("updatemarket");
          context.pubsub.publish("admintraders");
          context.pubsub.publish("bestmarketsession");
        })
        // })
        return value
      },
    })
    t.nonNull.field('loginCheck', {
      type: 'UserSessionLogin',
      args: {
        email: nonNull(stringArg()),
        password: nonNull(stringArg()),
        session: nonNull(stringArg()),
        code: nonNull(stringArg()),
      },
      resolve: async (_parent, { email, password, session, code }, context) => {
        const sessionId = await context.prisma.session.findFirst({
          where: {
            name: session,
            code: code,
          },
        })
        if (sessionId == null) {
          return new GraphQLError('Session Not valid')
        }
        if (dayjs().endOf("day").diff(dayjs(sessionId.starting).startOf("day")) < 0) {
          return new GraphQLError('Session Not Started Yet')
        }
        if (dayjs().endOf("day").diff(dayjs(sessionId.starting).startOf("day"), 'd') > sessionId.interval) {
          return new GraphQLError('Session is over')
        }
        // console.log(sessionId.starting, sessionId.interval, dayjs().diff(dayjs(sessionId.starting), 'd'), sessionId.interval)
        const user = await context.prisma.user.findFirst({
          where: {
            email: email,
            role: true,
          },
        })
        if (!user) {
          return new GraphQLError(`No user found for email: ${email}`)
        }
        const passwordValid = password == user.pass
        // const passwordValid = await compare(password, user.user.pass)
        if (!passwordValid) {
          return new GraphQLError('Invalid password')
        }
        let userSession = await context.prisma.userSession.findFirst({
          where: {
            sessionId: sessionId.id,
            userId: user.id,
          },
          include: {
            user: true,
            session: true,
          },
        })
        if (userSession?.isLoggedIn) {
          return new GraphQLError('User already logged in')
        }
        if (!userSession) {
          const { _count } = await context.prisma.userSession.aggregate({
            where: {
              sessionId: sessionId.id,
            },
            _count: {
              _all: true,
            },
          })
          if (_count._all >= sessionId.numComp) {
            return new GraphQLError(`The Session Reachs Max Competitors`)
          }
          userSession = await context.prisma.userSession.create({

            data: {
              sessionId: sessionId.id,
              userId: user.id,
            },
            include: {
              user: true,
              session: true,
            },
          })

          const sessionRate = await context.prisma.sessionRate.findMany({
            where: {
              sessionId: sessionId.id,
            },
            orderBy: {
              id: 'desc',
            },
          })
          const sessionMmkRate = await context.prisma.sessionMmkRate.findMany({
            where: {
              sessionId: sessionId.id,
            },
            orderBy: {
              id: 'desc',
            },
          })

          // const Tenors = await context.prisma.tenor.findMany({
          //   orderBy: {
          //     id: 'asc',
          //   },
          // })

          // //console.log(Tenors)
          // let values = sessionRate
          // let item = {}
          // let data = []
          // values.map((v, i) => {
          //   
          //   if (!item[v.id]) {
          //     item[v.id] = v
          //   }
          // })
          // let mmkValues = []
          // Tenors.map((d, i) => {
          //   let val = Object.values(item).map((v, i) => {
          //     return {
          //       deposit: 1,
          //       loan: 1,
          //       tenorId: d.id,
          //       currencyId: v.currencyId,
          //       userSessionId: userSession.id,
          //     }
          //   })
          //   mmkValues = [...mmkValues, ...val]
          // })
          // Tenors.map((d, i) => {
          //   mmkValues.push({
          //     deposit: 1,
          //     loan: 1,
          //     tenorId: d.id,
          //     currencyId: userSession.session.defaultCurrencyId,
          //     userSessionId: userSession.id,
          //   })
          // })

          //console.log(mmkValues)

          //console.log(data)
          //

          let data = []
          let values = sessionRate.map((v, i) => {
            data.push({
              avgBuy: v.rate,
              avgSell: v.rate,
              currencyId: v.currencyId,
              userSessionId: userSession.id,
            })
            return {
              buy: v.rate,
              sell: v.rate,
              currencyId: v.currencyId,
              userSessionId: userSession.id,
            }
          })
          let mmkValues = sessionMmkRate.map((v, i) => {
            return {
              deposit: v.rate,
              loan: v.rate,
              tenorId: v.tenorId,
              currencyId: v.currencyId,
              userSessionId: userSession.id,
            }
          })
          await context.prisma.mmkUserRate.createMany({
            data: mmkValues,
          })

          await context.prisma.spotRate.createMany({
            data: values,
          })

          //UPDATE FORWARD RATE//


          const values_1 = await context.prisma.realForwardRate.findMany({
            where: {
              userSessionId: userSession.id
            },
            select: {
              mmkUserRateValueId: true,
              mmkUserRateCvId: true,
              rateId: true
            }
          })
          await context.prisma.fwdRate.createMany({
            data: values_1
          })

          //END UPDATE //
          await context.prisma.userScore.createMany({
            data: data,
          })
        }
        return userSession
      },
    })
    t.field('refrech', {
      type: 'AuthPayload',
      resolve: async (_parent, args, context) => {
        try {
          const id = getUserIdRefresh(context)
          let user = context.prisma.userSession.findUnique({
            data: {
              id: id,
            },
          })
          if (!user) {
            return new GraphQLError('Somthing wrong please login')
          }
          const value = await handeleSigin(user, context.prisma)
          context.prisma.socketToken.delete({
            where: {
              userId: user.id
            }
          }).then(() => {
            context.prisma.socketToken.create({
              data: {
                token: value.accessToken,
                sessionId: user.sessionId,
                userId: user.id
              }
            }).then(e => {
              context.pubsub.publish("bestmarket");
              context.pubsub.publish("updatemarket");
              context.pubsub.publish("admintraders");
              context.pubsub.publish("bestmarketsession");
            }).catch(e => {
              context.pubsub.publish('bestmarket')
              context.pubsub.publish("updatemarket");
              context.pubsub.publish("admintraders");
              context.pubsub.publish("bestmarketsession");
            })
          })
          // context.pubsub.publish('updatemarket')
          return value
        } catch (error) {
          return new GraphQLError('Somthing wrong please login')
        }
      },
    })
  },
})

const UserCreateInput = inputObjectType({
  name: 'UserCreateInput',
  definition(t) {
    t.string('fullname')
    t.string('email')
    t.string('pass')
    t.int('phone')
  },
})

//SignIn

async function handeleSigin(user, prisma) {
  const { refreshToken } = getJwtRefreshToken(
    user.id,
    user,
    user?.user?.email,
    user.session.id
  );

  const { accessToken } = getJwtAccessToken(
    user.id,
    user,
    user?.session,
    user?.user?.email
  );
  try {
    const value = await prisma.userSession.update({
      data: {
        isLoggedIn: true,
        login: true,
        user: {
          update: {
            lastLogin: dayjs().format()
          }
        }
      },
      where: {
        id: user.id,
      },
    })
    const hashValue = await hash(refreshToken, 10)
    const token = await prisma.token.create({
      data: {
        expiresAt: getRefreshExpiry(),
        refreshToken: hashValue,
        user: {
          connect: {
            id: user.user.id,
          },
        },
      },
    })

    return {
      accessToken,
      refreshToken,
      tokenId: token.id,
      accessTokenExpires: getAccessExpiry(),
      user,
    }
  } catch (error) { }
}

function getJwtRefreshToken(sub, email) {
  const payload = { sub, email };
  const refreshToken = sign(payload, REFRECH_SECRET, {
    expiresIn: "30 days",
  });
  return {
    refreshToken,
  };
}

function getJwtAccessToken(
  sub,
  user,
  // session,
  email,
  type = 0,
  isSecondFactorAuthenticated = false
) {
  const payload = {
    sub,
    user,
    email,
    // session,
    type,
    isSecondFactorAuthenticated,
  };
  const accessToken = sign(payload, APP_SECRET, {
    expiresIn: "1d",
  });
  return {
    accessToken,
  };
}

const IsSubscribed = async ({ userId }, prisma) => {
  const value = await prisma.socketToken.findUnique({
    where: {
      userId: userId ?? 0
    }
  })
  return value == undefined
}


module.exports = {
  UserCreateInput,
  getJwtRefreshToken,
  getJwtAccessToken,
  Mutation,
  Query,
}
