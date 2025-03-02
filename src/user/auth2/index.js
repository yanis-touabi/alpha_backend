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
  getUserIdAuth,
} = require('../../auth/jwt')
const { GraphQLError } = require('graphql')
const { getSession } = require('../../utils')
const { updateSessionAfterLogout } = require('../../utils/types')
const { IBANMock } = require('graphql-scalars')
const { cp } = require('fs')

const getAccessExpiry = () => dayjs().add(1, 'd').toDate()
const getRefreshExpiry = () => dayjs().add(30, 'd').toDate()

/**
 * @namespace UserAuth2Query
 */

const Query = extendType({
  type: 'Query',

  /** Admin Function */
  definition(t) {
    /**
     * Retrieve all users.
     *
     * @returns {User[]} - A list of all users.
     * @memberOf UserAuth2Query
     * @name allUsers
     * @function
     */
    t.list.field('allUsers', {
      type: 'User',
      args: {
        sessionId: intArg(),
      },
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
          let session = []
          if (args.sessionId) {
            session = await context.prisma.session.findUnique({
              where: {
                id: args.sessionId,
              },
              include: {
                team: {
                  include: {
                    userTeam: {
                      include: {
                        user: true,
                      },
                    },
                  },
                },
              },
            })
          } else {
            session = await context.prisma.session.findMany({
              select: {
                team: {
                  include: {
                    userTeam: {
                      include: {
                        user: true,
                      },
                    },
                  },
                },
              },
            })
          }

          let value = await context.prisma.admin.findUnique({
            where: {
              id: admin,
            },
            include: {
              sessions: {
                include: {
                  session: {
                    include: {
                      team: {
                        include: {
                          userTeam: {
                            include: {
                              user: true,
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          })
          value.sessions.map((v1, i) => {
            v1.session.team.map((v2, i) => {
              v2.userTeam.map((v3, i) => {
                data.push(v3.user)
              })
            })
          })
          return data
        }
      },
    })

    // t.list.field('allUsersBySession', {
    //   type: 'User',
    //   resolve: async (_, args, context) => {
    //     const adminType = getUserType(context)
    //     const admin = getUserId(context)
    //     if (adminType == 2) {
    //       // get the admin user list
    //       const admins = await context.prisma.admin.findMany({
    //         select: {
    //           userId: true,
    //         },
    //       })
    //       console.log('admins', admins)
    //       return context.prisma.user.findMany({
    //         where: {
    //           role: true,
    //         },
    //       })
    //     }
    //   },
    // })

    /**
     * Retrieve all online users.
     *
     * @returns {UserTeam[]} - A list of all online users.
     * @memberOf UserAuth2Query
     * @name allOnlineUsers
     * @function
     */
    t.nonNull.list.nonNull.field('allOnlineUsers', {
      type: 'UserTeamDetails',
      resolve: async (_, args, context) => {
        const userId = getUserId(context)

        if (!userId) {
          return new GraphQLError('Unauthorized, please login again')
        }

        const data = await context.prisma.userTeamDetails.findUnique({
          where: {
            id: userId,
          },
          select: {
            sessionId: true,
          },
        })
        return context.prisma.userTeamDetails.findMany({
          where: {
            isLoggedIn: true,
            sessionId: data.sessionId,
            NOT: {
              id: userId,
            },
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
     * @returns {UserTeam} - Information about the current user.
     * @memberOf UserAuth2Query
     * @name me
     * @function
     */
    t.nullable.field('me', {
      type: 'UserTeamDetails',
      resolve: async (parent, args, context) => {
        const userId = getUserId(context)
        if (!userId) {
          return new GraphQLError('Unauthorized, please login again')
        }
        const user = await context.prisma.userTeamDetails.findFirst({
          where: {
            id: Number(userId),
            role: true,
          },
        })
        return user
      },
    })

    /**
     * Check user subscription status.
     *
     * @returns {UserTeam} - User subscription status.
     * @memberOf UserAuth2Query
     * @name check
     * @function
     */
    t.nullable.field('check', {
      type: 'UserTeamDetails',
      resolve: (parent, args, context) => {
        const userId = getUserId(context)
        if (!userId) {
          return new GraphQLError('Unauthorized, please login again')
        }

        IsSubscribed(
          {
            userId: userId,
          },
          context.prisma,
        ).then((data) => {
          if (data) {
            context.prisma.userTeamDetails
              .findUnique({
                where: {
                  id: userId,
                },
                select: {
                  sessionId: true,
                  userId: true,
                  teamId: true,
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
                    context.prisma.userTeam
                      .update({
                        data: {
                          isLoggedIn: true,
                        },
                        where: {
                          userId: item.userId,
                          teamId: item.teamId,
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
     * @returns {UserTeam} - Session status for the current user.
     * @memberOf UserAuth2Query
     * @name sessionCheck
     * @function
     */
    t.nonNull.field('sessionCheck', {
      type: 'UserTeamDetails',
      resolve: async (parent, args, context) => {
        const userId = getUserId(context)
        if (!userId) {
          return new GraphQLError('Unauthorized, please login again')
        }
        const session = await context.prisma.userTeamDetails.findUnique({
          where: {
            id: userId,
          },
          select: {
            id: true,
            session: true,
          },
        })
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
     * @memberOf UserAuth2Query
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
 * @namespace UserAuth2Mutation
 */

const Mutation = extendType({
  type: 'Mutation',
  definition(t) {
    /**
     * Perform user heartbreak action.
     *
     * @returns {boolean} - Indicates if the heartbreak action was successful.
     * @memberOf UserAuth2Mutation
     * @name heartbreak
     * @function
     */
    t.boolean('heartbreak', {
      resolve: async (_parent, args, context) => {
        try {
          const id = getUserId(context)
          if (!id) {
            return false
          }
          const session = getSession(context)

          const userTeam = await context.prisma.userTeamDetails.findUnique({
            where: {
              id: id ?? 0,
            },
          })

          if (userTeam?.login) {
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
              try {
                //! a revoir
                context.prisma.socketToken
                  .create({
                    data: {
                      token: context.req.headers.authorization,
                      sessionId: session.id,
                      userId: id,
                    },
                  })
                  .then(() => {
                    context.prisma.userTeam
                      .update({
                        data: {
                          isLoggedIn: true,
                        },
                        where: {
                          id: id,
                        },
                      })
                      .then(async (e) => {
                        let values0 = []
                        let values1 = []
                        let values2 = []

                        let isBest
                        let isBestMmk
                        let isBestFwd

                        // get the userTeam privilge
                        const userTeamPrivileges =
                          await context.prisma.lastUserTeamPrivilege.findMany({
                            where: {
                              userTeamId: userTeam.id,
                            },
                          })

                        for (const userTeamPrivilege of userTeamPrivileges) {
                          if (userTeamPrivilege.isPlayer) {
                            switch (userTeamPrivilege.marketId) {
                              case 1:
                                values0 =
                                  await context.prisma.spotTeamMarketRate.findMany(
                                    {
                                      where: {
                                        userTeamId: userTeam.id,
                                      },
                                    },
                                  )
                                isBest =
                                  await context.prisma.spotTeamBestMarketRate.findFirst(
                                    {
                                      where: {
                                        userTeamId: userTeam.id,
                                      },
                                    },
                                  )
                                break

                              case 2:
                                values1 =
                                  await context.prisma.fwdTeamMarketRate.findMany(
                                    {
                                      where: {
                                        userTeamId: userTeam.id,
                                      },
                                    },
                                  )
                                isBestFwd =
                                  await context.prisma.fwdTeamBestMarketRate.findFirst(
                                    {
                                      where: {
                                        userTeamId: userTeam.id,
                                      },
                                    },
                                  )
                                break

                              case 3:
                                values2 =
                                  await context.prisma.mmkTeamMarketRate.findMany(
                                    {
                                      where: {
                                        userTeamId: userTeam.id,
                                      },
                                    },
                                  )
                                isBestMmk =
                                  await context.prisma.mmkTeamBestMarketRate.findFirst(
                                    {
                                      where: {
                                        userTeamId: userTeam.id,
                                      },
                                    },
                                  )
                                break

                              default:
                                console.warn(
                                  `Unexpected marketId: ${userTeamPrivilege.marketId}`,
                                )
                                break
                            }
                          }
                        }

                        values0.map((v) => {
                          context.pubsub.publish('SPOT_MARKET', {
                            data: { ...v },
                          })
                          context.pubsub.publish('ADMIN_MARKET_RATE', {
                            data: { ...v, market: 1 },
                          })
                        })
                        values1.map((v) => {
                          context.pubsub.publish('FWD_MARKET', {
                            data: { ...v },
                          })
                          context.pubsub.publish('ADMIN_MARKET_RATE', {
                            data: { ...v, market: 2 },
                          })
                        })
                        values2.map((v) => {
                          context.pubsub.publish('MMK_MARKET', {
                            data: { ...v },
                          })
                          context.pubsub.publish('ADMIN_MARKET_RATE', {
                            data: { ...v, market: 3 },
                          })
                        })

                        // // send the user price
                        // const userPrice =
                        //   await context.prisma.spotTeamMarketRate.findMany({
                        //     where: {
                        //       teamId: userTeam.teamId,
                        //     },
                        //   })

                        // console.log('userPrice', userPrice)

                        // context.pubsub.publish('SPOT_PRICE', {
                        //   data: userPrice,
                        // })

                        if (isBest) {
                          const value_best =
                            await context.prisma.spotTeamBestMarketRate.findMany(
                              {
                                where: {
                                  sessionId: session.id,
                                },
                              },
                            )
                          if (value_best.length > 0) {
                            context.pubsub.publish('SPOT_BEST_MARKET', {
                              data: value_best,
                            })
                            context.pubsub.publish('ADMIN_BEST_MARKET', {
                              data: value_best.map((v) => ({
                                ...v,
                                market: 1,
                              })),
                            })
                            const fairValue = await prisma.fairValue.findMany({
                              where: {
                                sessionId: session.id,
                              },
                            })
                            pubsub.publish('FAIR_VALUE', { data: fairValue })
                          }
                        }
                        if (isBestMmk) {
                          const value_best_mmk =
                            await context.prisma.mmkTeamBestMarketRate.findMany(
                              {
                                where: {
                                  sessionId: session.id,
                                },
                              },
                            )
                          if (value_best_mmk.length > 0) {
                            context.pubsub.publish('MMK_BEST_MARKET', {
                              data: value_best_mmk,
                            })
                            context.pubsub.publish('ADMIN_BEST_MARKET', {
                              data: value_best_mmk.map((v) => ({
                                ...v,
                                market: 3,
                              })),
                            })
                            const fairValue = await prisma.fairValue.findMany({
                              where: {
                                sessionId: session.id,
                              },
                            })
                            pubsub.publish('FAIR_VALUE', { data: fairValue })
                          }
                        }
                        if (isBestFwd) {
                          const value_best_fwd =
                            await context.prisma.fwdTeamBestMarketRate.findMany(
                              {
                                where: {
                                  sessionId: session.id,
                                },
                              },
                            )
                          if (value_best_fwd.length > 0) {
                            context.pubsub.publish('FWD_BEST_MARKET', {
                              data: value_best_fwd,
                            })
                            context.pubsub.publish('ADMIN_BEST_MARKET', {
                              data: value_best_fwd.map((v) => ({
                                ...v,
                                market: 2,
                              })),
                            })
                          }
                        }
                      })
                      .catch((e) => {})
                  })
                  .catch((e) => {})
              } catch (error) {
                console.error('Error in resolver execution:', error)
                return new GraphQLError('Error while updating the socket token')
              }
            } else {
              try {
                await context.prisma.socketToken.update({
                  where: {
                    userId: id,
                  },
                  data: {
                    time: dayjs().format(),
                  },
                })
              } catch (error) {
                console.error('Error updating socket token time:', error)
                return new GraphQLError('Error while updating the socket token')
              }
            }
          }
          return true
        } catch (error) {
          console.error('Error in resolver heartBreak:', error)
          return new GraphQLError('Error while running the heartbreak function')
        }
      },
    })

    /**
     * Sign out a user.
     *
     * @returns {Token} - The token of the signed-out user.
     * @memberOf UserAuth2Mutation
     * @name signOutUser
     * @function
     */
    t.field('signOutUser', {
      type: 'Token',
      resolve: async (_parent, args, context) => {
        const userId = getUserId(context)
        const session = getSession(context)
        const tokenId = context.req.headers['token-id']
        let value = {}

        if (!userId || !session) {
          return new GraphQLError('Unauthorized, please login again')
        }

        // verify the userId, session and tokenId

        // Update the userTeam to mark the user as logged out
        await context.prisma.userTeam.update({
          data: {
            isLoggedIn: false,
            login: false,
          },
          where: {
            id: userId,
          },
        })

        try {
          // Call the helper function to handle user team privileges, market data, and publishing
          await updateSessionAfterLogout({
            prisma: context.prisma,
            pubsub: context.pubsub,
            userTeamId: userId,
            // userId: userTeam.userId,
            sessionId: session.id,
          })
        } catch (error) {
          console.error(
            `Error while updating session for userTeamId ${userId} and sessionId ${session.id}:`,
            error,
          )
        }

        try {
          // Delete the user's token
          value = await context.prisma.token.delete({
            where: {
              id: tokenId,
            },
          })
          // If the deletion is successful, you can return the value or a success message
        } catch (error) {
          // Handle the error, log it, and return an appropriate response
          console.error('Error deleting token or token already deleted')
        }

        return value
      },
    })

    /**
     * Sign in a user to a session.
     *
     * @param {string} session - The name of the session.
     * @param {string} code - The code of the session.
     * @returns {Session} - The session the user has signed in to.
     * @memberOf UserAuth2Mutation
     * @name signInSession
     * @function
     */
    t.field('signInSession', {
      type: 'Session',
      args: {
        session: nonNull(stringArg()),
        code: nonNull(stringArg()),
      },
      resolve: async (_parent, { session, code }, context) => {
        // get the user Id
        const userId = getUserIdAuth(context)

        if (!userId) {
          return new GraphQLError(`please you should login before this action`)
        }

        session = session.trim()

        // get the sessionId of the credential he put
        const sessionId = await context.prisma.session.findFirst({
          where: {
            name: session,
            code: code,
          },
          select: {
            id: true,
            name: true,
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

        // get the default team from the session
        const team = await context.prisma.team.findFirst({
          where: {
            name: sessionId.name,
            sessionId: sessionId.id,
          },
        })

        let userTeam = await context.prisma.userTeamDetails.findFirst({
          where: {
            teamId: team.id,
            userId: userId,
          },
        })

        if (!userTeam) {
          const teamInfo = await context.prisma.teamInfo.findMany({
            where: {
              sessionId: sessionId.id,
            },
          })

          const nbrUser = teamInfo.reduce((sum, currentValue) => {
            return sum + currentValue.nbrUser
          }, 0)

          if (nbrUser >= sessionId.numComp) {
            return new GraphQLError(`The Session Reachs Max Competitors`)
          }

          // insert the user to the default team of the session
          userTeam = await context.prisma.userTeam.create({
            data: {
              userId: userId,
              teamId: team.id,
            },
            include: {
              user: true,
              team: true,
            },
          })

          // set the default userTeam privileges
          const userPrivileges = [
            {
              userTeamId: userTeam.id,
              marketId: 1,
              canDirect: false,
              canNegotiate: false,
              canCorporate: false,
            },
            {
              userTeamId: userTeam.id,
              marketId: 2,
              canDirect: false,
              canNegotiate: false,
              canCorporate: false,
            },
            {
              userTeamId: userTeam.id,
              marketId: 3,
              canDirect: false,
              canNegotiate: false,
              canCorporate: false,
            },
          ]

          await context.prisma.userTeamPrivilege.createMany({
            data: userPrivileges,
          })

          context.pubsub.publish('SIGN_IN_USER_TEAM', {
            data: { ...userTeam, sessionId: sessionId.id },
          })
        } else {
          return new GraphQLError('you are already logged in the session')
        }
        return sessionId
      },
    })

    /**
     * Sign in a user.
     *
     * @param {string} email - The user's email.
     * @param {string} password - The user's password.
     * @param {string} session - The session name.
     * @param {string} code - The session code.
     * @returns {AuthPayload} - The signed-in user's information.
     * @memberOf UserAuth2Mutation
     * @name signInUser
     * @function
     */
    t.field('logInUserSession', {
      type: 'AuthPayload',
      args: {
        sessionId: nonNull(intArg()),
      },
      resolve: async (_parent, args, context) => {
        const userId = getUserIdAuth(context)

        if (!userId) {
          return new GraphQLError(`please you should login before this action`)
        }

        return await context.prisma.$transaction(async (tx) => {
          const sessionId = await tx.session.findFirst({
            where: { id: args.sessionId },
            select: {
              id: true,
              name: true,
              defaultCurrencyId: true,
              markets: { select: { market: true } },
            },
          })

          if (!sessionId) {
            return new GraphQLError('Session not found')
          }

          let userTeam = await tx.userTeamDetails.findFirst({
            where: {
              sessionId: sessionId.id,
              userId: userId,
            },
          })

          if (userTeam?.isLoggedIn) {
            return new GraphQLError(`user already logged in inside the session`)
          }

          if (!userTeam) {
            return new GraphQLError(
              'you do not have a team to access this session, please see with your admin',
            )
          }

          if (sessionId.name === userTeam?.name) {
            return new GraphQLError('you dont have a team yet')
          }

          // Update user team to mark as logged in
          userTeam = await tx.userTeam.update({
            data: {
              isLoggedIn: true,
              login: true,
            },
            where: {
              userId_teamId: {
                userId: userId,
                teamId: userTeam.teamId,
              },
            },
            include: {
              user: true,
              userTeamPrivilege: true,
            },
          })

          const tokenId = await context.req.headers['token-id']
          userTeam = { ...userTeam, session: sessionId }

          let value = await handeleSignIn(userTeam, tokenId, tx)

          // Check if the value contains an error
          if (!value) {
            return new GraphQLError(
              'Something went wrong. Please try logging in again.',
            )
          }

          //! a revoir
          await tx.socketToken.create({
            data: {
              token: value.accessToken,
              sessionId: sessionId.id,
              userId: userTeam.id,
            },
          })

          // Fetch data and publish to pubsub
          const values0 = await tx.spotTeamMarketRate.findMany({
            where: { userTeamId: userTeam.id },
          })
          const values1 = await tx.fwdTeamMarketRate.findMany({
            where: { userTeamId: userTeam.id },
          })
          const values2 = await tx.mmkTeamMarketRate.findMany({
            where: { userTeamId: userTeam.id },
          })
          const isBest = await tx.spotTeamBestMarketRate.findMany({
            where: { sessionId: args.sessionId },
          })
          const isBestMmk = await tx.mmkTeamBestMarketRate.findMany({
            where: { sessionId: args.sessionId },
          })
          const isBestFwd = await tx.fwdTeamBestMarketRate.findMany({
            where: { sessionId: args.sessionId },
          })

          if (values0.length > 0) {
            values0.forEach((v) => {
              context.pubsub.publish('SPOT_MARKET', { data: { ...v } })
              context.pubsub.publish('ADMIN_MARKET_RATE', {
                data: { ...v, market: 1 },
              })
            })
          }

          if (values1.length > 0) {
            values1.forEach((v) => {
              context.pubsub.publish('FWD_MARKET', { data: { ...v } })
              context.pubsub.publish('ADMIN_MARKET_RATE', {
                data: { ...v, market: 2 },
              })
            })
          }

          if (values2.length > 0) {
            values2.forEach((v) => {
              context.pubsub.publish('MMK_MARKET', { data: { ...v } })
              context.pubsub.publish('ADMIN_MARKET_RATE', {
                data: { ...v, market: 3 },
              })
            })
          }

          if (isBest.length > 0) {
            context.pubsub.publish('SPOT_BEST_MARKET', { data: isBest })
            context.pubsub.publish('ADMIN_BEST_MARKET', {
              data: isBest.map((v) => ({ ...v, market: 1 })),
            })
          }

          if (isBestMmk.length > 0) {
            context.pubsub.publish('MMK_BEST_MARKET', {
              data: isBestMmk,
            })
            context.pubsub.publish('ADMIN_BEST_MARKET', {
              data: isBestMmk.map((v) => ({ ...v, market: 3 })),
            })
          }

          if (isBestFwd.length > 0) {
            context.pubsub.publish('FWD_BEST_MARKET', {
              data: isBestFwd,
            })
            context.pubsub.publish('ADMIN_BEST_MARKET', {
              data: isBestFwd.map((v) => ({
                ...v,
                market: 2,
              })),
            })
          }

          //! this function can be optimized by using switch case

          return value
        })
      },
    })

    /**
     * Refresh a user's access token.
     *
     * @returns {AuthPayload} - The refreshed access token.
     * @memberOf UserAuth2Mutation
     * @name refrechUserToken
     * @function
     */
    t.field('refrechUserToken', {
      type: 'AuthPayload',
      resolve: async (_parent, args, context) => {
        try {
          const id = getUserIdRefresh(context)

          let user = await context.prisma.userTeam.findUnique({
            where: {
              id: id,
            },
            include: {
              team: true,
              user: true,
            },
          })

          // get the session info from the team
          const session = await context.prisma.session.findUnique({
            where: {
              id: user.team.sessionId,
            },
          })

          if (!user) {
            return new GraphQLError('Somthing wrong please login')
          }

          user = { ...user, session: session }

          const tokenId = await context.req.headers['token-id']

          const value = await handeleSignIn(user, tokenId, context.prisma)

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

    t.field('expiredTokenLogOut', {
      type: 'Token',
      resolve: async (_parent, args, context) => {
        const tokenId = context.req.headers['token-id']

        if (!tokenId) {
          return new GraphQLError(
            'Token Not Found, unable to deconnect the user',
          )
        }

        const value = await context.prisma.token.findFirst({
          where: {
            id: tokenId,
          },
        })

        if (!value) {
          return new GraphQLError(
            'Token Not Found, unable to deconnect the user',
          )
        }

        // find the session where the user is logged in
        const userTeamDetails = await context.prisma.userTeam.findFirst({
          where: {
            userId: value.userId,
            login: true,
          },
        })

        // if not userTeamDetails that means that the user is not logged in inside the session
        // no need to delete the socket market and update the session
        // delete the user from the user account page
        if (!userTeamDetails) {
          return await context.prisma.token.delete({
            where: {
              id: tokenId,
            },
          })
        }

        // that means the user is out of the session without logout
        if (!userTeamDetails.isLoggedIn) {
          // Update the userTeam to mark the user as logged out
          await context.prisma.userTeam.update({
            data: {
              login: false,
            },
            where: {
              id: userTeamDetails.id,
            },
          })

          return await context.prisma.token.delete({
            where: {
              id: tokenId,
            },
          })
        }

        if (userTeamDetails.isLoggedIn) {
          // if the user is logged in inside the session then delete the socket market and update the session and update the userTeam status
          // Update the userTeam to mark the user as logged out
          await context.prisma.userTeam.update({
            data: {
              isLoggedIn: false,
              login: false,
            },
            where: {
              id: userTeamDetails.id,
            },
          })

          try {
            // Call the helper function to handle user team privileges, market data, and publishing
            await updateSessionAfterLogout({
              prisma: context.prisma,
              pubsub: context.pubsub,
              userTeamId: userTeamDetails.id,
              sessionId: userTeamDetails.sessionId,
            })
          } catch (error) {
            console.log('Error updating session after logout:', error)
          }

          return await context.prisma.token.delete({
            where: {
              id: tokenId,
            },
          })
        }

        return new GraphQLError('Somthing wrong please login')
      },
    })
  },
})

//SignIn

/**
 * Handles a user signin, updates the user object with the new session, generates a refresh token, and returns the refresh token and the user object.
 * @param {object} user - The user object to signin.
 * @param {object} prisma - The prisma client.
 * @returns {object} - An object containing the refresh token, the user object, and the id of the created token.
 */
async function handeleSignIn(user, tokenId, prisma) {
  const { refreshToken } = getJwtRefreshToken(
    user.id,
    user,
    user?.user?.email,
    user.session.id,
  )

  const { accessToken } = getJwtAccessToken(user.id, user, user?.user?.email)

  // Check if the user or tokenId is invalid or any other condition that might cause an error
  if (!user || !tokenId) {
    return false
  }

  // Check if the userTeam record exists
  const userTeamRecord = await prisma.userTeam.findUnique({
    where: {
      id: user.id,
    },
  })

  if (!userTeamRecord) {
    return false
  }

  // Check if the token record exists
  const tokenRecord = await prisma.token.findUnique({
    where: {
      id: tokenId,
    },
  })

  if (!tokenRecord) {
    return false
  }

  try {
    const value = await prisma.userTeam.update({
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

    const token = await prisma.token.update({
      data: {
        expiresAt: getRefreshExpiry(),
        refreshToken: hashValue,
        user: {
          connect: {
            id: user.user.id,
          },
        },
      },
      where: {
        id: tokenId,
      },
    })

    return {
      accessToken,
      refreshToken,
      tokenId: token.id,
      accessTokenExpires: getAccessExpiry(),
      user,
      userTeamPrivilege: user.userTeamPrivilege,
      market: user.session.markets.map((m) => m.market),
    }
  } catch (error) {
    return new GraphQLError('Somthing wrong please login')
  }
}

/**
 * Generates an access token for a user.
 * @param {int} sub - The user ID.
 * @param {object} user - The user object.
 * @param {string} email - The user's email.
 * @param {int} type - The type of the user.
 * @param {boolean} isSecondFactorAuthenticated - Is the user 2FA authenticated?
 * @returns {object} - An object containing the access token.
 */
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
    // session,
    email,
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

/**
 * Generates a refresh token for a user.
 * @param {int} sub - The user ID.
 * @param {string} email - The user's email.
 * @returns {object} - An object containing the refresh token.
 */
function getJwtRefreshToken(sub, email) {
  const payload = { sub, email }
  const refreshToken = sign(payload, REFRECH_SECRET, {
    expiresIn: '30 days',
  })
  return {
    refreshToken,
  }
}

/**
 * Checks if a user is subscribed to the socket.
 * input an object --> The object containing the user ID.
 * @param {int} userId - The user ID.
 * @returns {Promise<boolean>} - Is the user subscribed?
 */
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
