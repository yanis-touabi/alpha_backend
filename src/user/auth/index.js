const { hash, compare } = require('bcryptjs')
const dayjs = require('dayjs')

var utc = require('dayjs/plugin/utc')
//dayjs.extend(utc)

const { sign } = require('jsonwebtoken')
const { arg, intArg, nonNull, stringArg, extendType } = require('nexus')

const {
  APP_SECRET,
  getUserId,
  REFRECH_SECRET,
  getUserType,
  getUserIdRefresh,
} = require('../../auth/jwt')
const { GraphQLError } = require('graphql')
const { getSession } = require('../../utils')

const getAccessExpiry = () => dayjs().add(1, 'd').toDate()
const getRefreshExpiry = () => dayjs().add(30, 'd').toDate()

/**
 * @namespace UserAuthQuery
 */

const Query = extendType({
  type: 'Query',

  /** Admin Function */
  definition(t) {
    /**
     * Retrieve all users.
     *
     * @returns {User[]} - A list of all users.
     * @memberOf UserAuthQuery
     * @name allUsers
     * @function
     */
    t.nonNull.list.nonNull.field('allUsers', {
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

    /**
     * Retrieve all online users.
     *
     * @returns {UserSession[]} - A list of all online users.
     * @memberOf UserAuthQuery
     * @name allOnlineUsers
     * @function
     */
    t.nonNull.list.nonNull.field('allOnlineUsers', {
      type: 'UserTeamDetails',
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        const data = await context.prisma.userSession.findUnique({
          where: {
            id: userId,
          },
          select: {
            sessionId: true,
          },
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

    /**
     * Retrieve information about the current user.
     *
     * @returns {UserSession} - Information about the current user.
     * @memberOf UserAuthQuery
     * @name me
     * @function
     */
    t.nullable.field('me', {
      type: 'UserTeamDetails',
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

    /**
     * Check user subscription status.
     *
     * @returns {UserSession} - User subscription status.
     * @memberOf UserAuthQuery
     * @name check
     * @function
     */
    t.nullable.field('check', {
      type: 'UserTeamDetails',
      resolve: (parent, args, context) => {
        const userId = getUserId(context)

        // console.log(userId, "ok")
        IsSubscribed(
          {
            userId: userId,
          },
          context.prisma,
        ).then((data) => {
          if (data) {
            context.prisma.userSession
              .findUnique({
                where: {
                  id: userId,
                },
                select: {
                  sessionId: true,
                },
              })
              .then((item) => {
                context.prisma.socketToken
                  .create({
                    data: {
                      token: context.req.headers.authorization,
                      sessionId: item.sessionId,
                      userId: userId,
                    },
                  })
                  .then(() => {
                    context.prisma.userSession
                      .update({
                        data: {
                          isLoggedIn: true,
                        },
                        where: {
                          id: userId,
                        },
                      })
                      .then(() => {
                        context.pubsub.publish('bestmarket')
                        context.pubsub.publish('bestmarketsession')
                        context.pubsub.publish('updatemarket')
                        context.pubsub.publish('admintraders')
                      })
                  })
                  .catch((e) => {
                    // console.log(e)
                  })
              })
          } else {
            context.pubsub.publish('bestmarket')
            context.pubsub.publish('bestmarketsession')
            context.pubsub.publish('updatemarket')
            context.pubsub.publish('admintraders')
          }
        })

        return {
          id: userId,
        }
      },
    })

    /**
     * Check session status for the current user.
     *
     * @returns {UserSession} - Session status for the current user.
     * @memberOf UserAuthQuery
     * @name sessionCheck
     * @function
     */
    t.nonNull.field('sessionCheck', {
      type: 'UserTeamDetails',
      resolve: async (parent, args, context) => {
        const userId = getUserId(context)
        const session = await context.prisma.userSession.findUnique({
          where: {
            id: userId,
          },
          select: {
            id: true,
            session: true,
          },
        })
        // console.log(session)
        if (
          dayjs().diff(dayjs(session.session.starting).startOf('d'), 'd') >
          session.session.interval
        ) {
          return {
            id: -1,
          }
        }
        return session
      },
    })

    /**
     * Retrieve user by ID.
     *
     * @param {Object} args - Input arguments for retrieving user by ID.
     * @param {number} args.id - The ID of the user.
     * @returns {User} - The user with the specified ID.
     * @memberOf UserAuthQuery
     * @name usersById
     * @function
     */
    t.field('usersById', {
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
  },
})

/**
 * @namespace UserAuthMutation
 */

const Mutation = extendType({
  type: 'Mutation',
  definition(t) {
    /**
     * Update user information.
     *
     * @param {Object} args - Input arguments for updating user information.
     * @param {UserCreateInput} args.data - The new user information.
     * @returns {AuthPayload} - The updated user information.
     * @memberOf UserAuthMutation
     * @name updateUser
     * @function
     */
    t.field('updateUser', {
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

    /**
     * Perform user heartbreak action.
     *
     * @returns {boolean} - Indicates if the heartbreak action was successful.
     * @memberOf UserAuthMutation
     * @name heartbreak
     * @function
     */
    t.boolean('heartbreak', {
      resolve: async (_parent, args, context) => {
        const id = getUserId(context)
        if (!id) {
          return false
        }
        const session = getSession(context)

        const userSession = await context.prisma.userSession.findUnique({
          where: {
            id: id ?? 0,
          },
        })
        if (userSession?.login) {
          const value = await context.prisma.socketToken.findFirst({
            where: {
              OR: [
                {
                  userId: id ?? 0,
                },
                {
                  token: context.req.headers.authorization,
                },
              ],
            },
          })
          if (value === null) {
            context.prisma.socketToken
              .create({
                data: {
                  token: context.req.headers.authorization,
                  sessionId: session.id,
                  userId: id,
                },
              })
              .then(() => {
                context.prisma.userSession
                  .update({
                    data: {
                      isLoggedIn: true,
                    },
                    where: {
                      id: id,
                    },
                  })
                  .then(async (e) => {
                    let values0 = await context.prisma.spotMarketRate.findMany({
                      where: {
                        userSessionId: userSession.id,
                      },
                    })
                    let values1 = await context.prisma.fwdMarketRate.findMany({
                      where: {
                        userSessionId: userSession.id,
                      },
                    })
                    let values2 = await context.prisma.mmkMarketRate.findMany({
                      where: {
                        userSessionId: userSession.id,
                      },
                    })
                    let isBest =
                      await context.prisma.spotBestMarketRate.findMany({
                        where: {
                          userSessionId: userSession.id,
                        },
                      })
                    values0.map((v) => {
                      context.pubsub.publish('SPOT_MARKET', {
                        data: { ...v },
                      })
                    })
                    values1.map((v) => {
                      context.pubsub.publish('FWD_MARKET', {
                        data: { ...v },
                      })
                    })
                    values2.map((v) => {
                      context.pubsub.publish('MMK_MARKET', {
                        data: { ...v },
                      })
                    })
                    if (isBest.length > 0) {
                      context.pubsub.publish('SPOT_BEST_MARKET', {
                        data: isBest,
                      })
                    }
                  })
                  .catch((e) => {})
              })
              .catch((e) => {})
          } else {
            await context.prisma.socketToken.update({
              where: {
                userId: id,
              },
              data: {
                time: dayjs().format(),
              },
            })
          }
        }
        return true
      },
    })

    /**
     * Sign up a new user.
     *
     * @param {Object} args - Input arguments for signing up a new user.
     * @param {UserCreateInput} args.data - The new user's information.
     * @returns {User} - The newly signed-up user.
     * @memberOf UserAuthMutation
     * @name signUpUser
     * @function
     */
    t.field('signUpUser', {
      type: 'User',
      args: {
        data: nonNull(
          arg({
            type: 'UserCreateInput',
          }),
        ),
      },
      resolve: async (_parent, args, context) => {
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

    /**
     * Sign out a user.
     *
     * @returns {Token} - The token of the signed-out user.
     * @memberOf UserAuthMutation
     * @name signOutUser
     * @function
     */
    t.field('signOutUser', {
      type: 'Token',
      resolve: async (_parent, args, context) => {
        const userId = getUserId(context)
        await context.prisma.userSession.update({
          data: {
            isLoggedIn: false,
            login: false,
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
        let values0 = await context.prisma.spotMarketRate.findMany({
          where: {
            userSessionId: userId,
          },
        })
        let values1 = await context.prisma.fwdMarketRate.findMany({
          where: {
            userSessionId: userId,
          },
        })
        let values2 = await context.prisma.mmkMarketRate.findMany({
          where: {
            userSessionId: userId,
          },
        })

        // check if the user that is going to log out is in the best matket
        const isBest = await context.prisma.spotBestMarketRate.findFirst({
          where: {
            userSessionId: userId,
          },
        })

        context.prisma.socketToken
          .delete({
            where: {
              userId: userId,
            },
          })
          .then((e) => {
            values0.map((v) => {
              context.pubsub.publish('SPOT_MARKET', {
                data: { ...v, type: true },
              })
            })
            values1.map((v) => {
              context.pubsub.publish('FWD_MARKET', {
                data: { ...v, type: true },
              })
            })
            values2.map((v) => {
              context.pubsub.publish('MMK_MARKET', {
                data: { ...v, type: true },
              })
            })
          })
          .catch((e) => {})

        if (isBest) {
          // find the current session
          const session = getSession(context)

          // get the best market rate from the connected traders in the session
          const value_best = await context.prisma.spotBestMarketRate.findMany({
            where: {
              sessionId: session.id,
            },
          })

          if (value_best.length > 0) {
            context.pubsub.publish('SPOT_BEST_MARKET', { data: value_best })
          }
        }
        return value
      },
    })

    /**
     * Sign in a user.
     *
     * @param {Object} args - Input arguments for signing in a user.
     * @param {string} args.email - The user's email.
     * @param {string} args.password - The user's password.
     * @param {string} args.session - The session name.
     * @param {string} args.code - The session code.
     * @returns {AuthPayload} - The signed-in user's information.
     * @memberOf UserAuthMutation
     * @name signInUser
     * @function
     */
    t.field('signInUser', {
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
          select: {
            id: true,
            markets: {
              select: {
                market: true,
              },
            },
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

        const tokenId = await context.req.headers['token-id']

        if (tokenId) {
          await context.prisma.token.delete({
            where: {
              id: tokenId,
            },
          })
        }

        const value = await handeleSigin(userSession, context.prisma)
        // context.prisma.socketToken.delete({
        //   where: {
        //     userId: userSession.id
        //   }
        // }).then(() => {

        await context.prisma.socketToken
          .create({
            data: {
              token: value.accessToken,
              sessionId: sessionId.id,
              userId: userSession.id,
            },
          })
          .then(async (e) => {
            let values0 = await context.prisma.spotMarketRate.findMany({
              where: {
                userSessionId: userSession.id,
              },
            })
            let values1 = await context.prisma.fwdMarketRate.findMany({
              where: {
                userSessionId: userSession.id,
              },
            })
            let values2 = await context.prisma.mmkMarketRate.findMany({
              where: {
                userSessionId: userSession.id,
              },
            })
            let isBest = await context.prisma.spotBestMarketRate.findMany({
              where: {
                userSessionId: userSession.id,
              },
            })
            values0.map((v) => {
              context.pubsub.publish('SPOT_MARKET', {
                data: { ...v },
              })
            })
            values1.map((v) => {
              context.pubsub.publish('FWD_MARKET', {
                data: { ...v },
              })
            })
            values2.map((v) => {
              context.pubsub.publish('MMK_MARKET', {
                data: { ...v },
              })
            })
            if (isBest.length > 0) {
              context.pubsub.publish('SPOT_BEST_MARKET', {
                data: isBest,
              })
            }
          })
          .catch((e) => {})
        // })

        return value
      },
    })

    /**
     * Check if a user can sign in.
     *
     * @param {Object} args - Input arguments for checking if a user can sign in.
     * @param {string} args.email - The user's email.
     * @param {string} args.password - The user's password.
     * @param {string} args.session - The session name.
     * @param {string} args.code - The session code.
     * @returns {UserSessionLogin} - The user's session login status.
     * @memberOf UserAuthMutation
     * @name signInUserCheck
     * @function
     */
    t.nonNull.field('signInUserCheck', {
      type: 'UserTeamLogin',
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
          include: {
            markets: {
              include: {
                market: true,
              },
            },
          },
        })
        if (sessionId == null) {
          return new GraphQLError('Session Not valid')
        }
        if (
          dayjs().endOf('day').diff(dayjs(sessionId.starting).startOf('day')) <
          0
        ) {
          return new GraphQLError('Session Not Started Yet')
        }
        if (
          dayjs()
            .endOf('day')
            .diff(dayjs(sessionId.starting).startOf('day'), 'd') >
          sessionId.interval
        ) {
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
          initGame({
            prisma: context.prisma,
            userSessionId: userSession.id,
            sessionId: sessionId.id,
            markets: sessionId.markets.map((v) => v.market),
          })
        }
        return userSession
      },
    })

    /**
     * Refresh a user's access token.
     *
     * @returns {AuthPayload} - The refreshed access token.
     * @memberOf UserAuthMutation
     * @name refrechUserToken
     * @function
     */
    t.field('refrechUserToken', {
      type: 'AuthPayload',
      resolve: async (_parent, args, context) => {
        try {
          const id = getUserIdRefresh(context)
          let user = await context.prisma.userSession.findUnique({
            where: {
              id: id,
            },
            include: {
              session: true,
              user: true,
            },
          })
          if (!user) {
            return new GraphQLError('Somthing wrong please login')
          }
          const value = await handeleSigin(user, context.prisma)
          // await context.prisma.socketToken
          //   .findUnique({
          //     where: {
          //       userId: user.id,
          //     },
          //   })
          //   .then((existingToken) => {
          //     if (existingToken) {
          //       context.prisma.socketToken.delete({
          //         where: {
          //           id: existingToken.id,
          //         },
          //       })
          //     }
          //   })
          //   .then(() => {
          //     context.prisma.socketToken.create({
          //       data: {
          //         token: value.accessToken,
          //         sessionId: user.sessionId,
          //         userId: user.id,
          //       },
          //     })
          //   })
          //   .then((newToken) => {
          //     context.pubsub.publish('bestmarket')
          //     context.pubsub.publish('updatemarket')
          //     context.pubsub.publish('admintraders')
          //     context.pubsub.publish('bestmarketsession')
          //   })
          //   .catch((error) => {
          //     console.error('Error:', error)
          //   })
          // context.pubsub.publish('updatemarket')
          try {
            const existingToken = await context.prisma.socketToken.findUnique({
              where: {
                userId: user.id,
              },
            })

            if (existingToken) {
              await context.prisma.socketToken.delete({
                where: {
                  userId: user.id,
                },
              })
            }
            const newToken = await context.prisma.socketToken.create({
              data: {
                token: value.accessToken,
                sessionId: user.sessionId,
                userId: user.id,
              },
            })

            context.pubsub.publish('bestmarket')
            context.pubsub.publish('updatemarket')
            context.pubsub.publish('admintraders')
            context.pubsub.publish('bestmarketsession')
          } catch (error) {
            console.error('Error:', error)
          }

          return value
        } catch (error) {
          return new GraphQLError('Somthing wrong please login')
        }
      },
    })
  },
})

//SignIn

async function handeleSigin(user, prisma) {
  const { refreshToken } = getJwtRefreshToken(
    user.id,
    user,
    user?.user?.email,
    user.session.id,
  )

  const { accessToken } = getJwtAccessToken(
    user.id,
    user,
    user?.session,
    user?.user?.email,
  )
  try {
    const value = await prisma.userSession.update({
      data: {
        isLoggedIn: true,
        login: true,
        user: {
          update: {
            lastLogin: dayjs().format(),
          },
        },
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
  } catch (error) {}
}

function getJwtRefreshToken(sub, email) {
  const payload = { sub, email }
  const refreshToken = sign(payload, REFRECH_SECRET, {
    expiresIn: '30 days',
  })
  return {
    refreshToken,
  }
}

const initGame = async ({ prisma, markets = [], userSessionId, sessionId }) => {
  const data = []
  // markets = await markets.sort((a, b) => a - b)

  for (let i = 0; i < markets.length; i++) {
    const v = markets[i]
    if (v.id == 1) {
      const rate = await prisma.spotLastSessionRate.findMany({
        where: {
          sessionId: sessionId,
        },
      })
      let item = rate
        .map((v, i) => {
          return {
            avgBuy: v.rate,
            avgSell: v.rate,
            sessionCurrencyId: v.sessionCurrencyId,
            userSessionId: userSessionId,
          }
        })
        .filter(Boolean) // Filter out undefined values

      if (item.length > 0) {
        data.push(
          prisma.spotUserScore.createMany({
            data: item,
          }),
        )
      }
    } else if (v.id == 2) {
      const rate = await prisma.fwdLastSessionRate.findMany({
        where: {
          sessionId: sessionId,
        },
      })
      let item = rate
        .map((v, i) => {
          return {
            avgAsk: v.rate,
            avgBid: v.rate,
            sessionCurrencyId: v.sessionCurrencyId,
            userSessionId: userSessionId,
            tenorId: v.tenorId,
          }
        })
        .filter(Boolean) // Filter out undefined values
      if (item.length > 0) {
        data.push(
          prisma.fwdUserScore.createMany({
            data: item,
          }),
        )
      }
    } else if (v.id == 3) {
      const rate = await prisma.mmkLastSessionRate.findMany({
        where: {
          sessionId: sessionId,
        },
      })
      let item = rate.map((v, i) => ({
        avgLoan: v.rate,
        avgDeposit: v.rate,
        currencyId: v.currencyId,
        userSessionId: userSessionId,
        tenorId: v.tenorId,
      }))
      data.push(
        prisma.mmkUserScore.createMany({
          data: item,
        }),
      )
      if (!markets[i + 1]) {
        const rate = await prisma.fwdLastSessionRate.findMany({
          where: {
            sessionId: sessionId,
          },
        })
        let item = rate
          .map((v, i) => {
            return {
              avgAsk: v.rate,
              avgBid: v.rate,
              sessionCurrencyId: v.sessionCurrencyId,
              userSessionId: userSessionId,
              tenorId: v.tenorId,
            }
          })
          .filter(Boolean) // Filter out undefined values
        if (item.length > 0) {
          data.push(
            prisma.fwdUserScore.createMany({
              data: item,
            }),
          )
        }
      }
    }
  }
  if (data.length > 0) {
    await prisma.$transaction(data)
  }
}
function getJwtAccessToken(
  sub,
  user,
  // session,
  email,
  type = 0,
  isSecondFactorAuthenticated = false,
) {
  const payload = {
    sub,
    user,
    email,
    // session,
    type,
    isSecondFactorAuthenticated,
  }
  const accessToken = sign(payload, APP_SECRET, {
    expiresIn: '1d',
  })
  return {
    accessToken,
  }
}
const IsSubscribed = async ({ userId }, prisma) => {
  const value = await prisma.socketToken.findUnique({
    where: {
      userId: userId ?? 0,
    },
  })
  return value == undefined
}

module.exports = {
  getJwtRefreshToken,
  getJwtAccessToken,
  Mutation,
  Query,
}
