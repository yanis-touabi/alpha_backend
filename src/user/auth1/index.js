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
const { IBANMock } = require('graphql-scalars')
const { stat } = require('fs')
const { get } = require('http')

const getAccessExpiry = () => dayjs().add(1, 'd').toDate()
const getRefreshExpiry = () => dayjs().add(30, 'd').toDate()

/**
 * @namespace UserAuth1Query
 */

const Query = extendType({
  type: 'Query',

  definition(t) {
    /**
     * Retrieve all sessions a user is in.
     *
     * @returns {Session[]} - A list of all sessions the user is in.
     * @memberOf UserAuth1Query
     * @name allUserSessions
     * @function
     */
    t.list.field('allUserSessions', {
      type: 'Session',
      resolve: async (_, args, context) => {
        const userId = getUserIdAuth(context)
        let sessionIds = []

        if (userId) {
          // get all the Teams Id where the user is in
          const userTeams = await context.prisma.userTeamDetails.findMany({
            where: {
              userId: userId,
            },
          })

          if (userTeams) {
            sessionIds = userTeams.map((v) => v.sessionId)
          }

          const sessions = await context.prisma.session.findMany({
            where: {
              id: {
                in: sessionIds,
              },
            },
          })

          return sessions
        } else {
          return new GraphQLError(`please you should login before this action`)
        }
      },
    })

    /**
     * Retrieve the total balance of a user in all sessions.
     *
     * @returns {Float} - The total balance of the user in all sessions.
     * @memberOf UserAuth1Query
     * @name totalBalance
     * @function
     */
    t.field('totalBalance', {
      type: 'Float',
      resolve: async (_, args, context) => {
        const userId = getUserIdAuth(context)

        if (!userId) {
          return new GraphQLError('login before doing this action')
        }

        // get all the userTeams of the user
        const userTeams = await context.prisma.userTeam.findMany({
          where: {
            userId: userId,
          },
          select: {
            id: true,
          },
        })

        let staticPnl = 0

        await Promise.all(
          userTeams.map(async (userTeam) => {
            // get the userPrivilege
            const userTeamPrivileges =
              await context.prisma.lastUserTeamPrivilege.findMany({
                where: {
                  userTeamId: userTeam.id,
                },
              })

            const spotPosition = await context.prisma.spotPosition.findFirst({
              where: {
                userTeamId: userTeam.id,
              },
            })

            if (spotPosition) {
              staticPnl = staticPnl + spotPosition.staticPnl
            }

            const mmkPosition = await context.prisma.mmkPosition.findFirst({
              where: {
                userTeamId: userTeam.id,
              },
            })

            if (mmkPosition) {
              staticPnl = staticPnl + mmkPosition.staticPnl
            }

            const fwdPosition = await context.prisma.fwdPosition.findFirst({
              where: {
                userTeamId: userTeam.id,
              },
            })

            if (fwdPosition) {
              staticPnl = staticPnl + fwdPosition.staticPnl
            }
          }),
        )

        return staticPnl
      },
    })
    // t.field('getUserTotalPnl', {
    //   type: 'Float',
    //   resolve: async (_, args, context) => {
    //     const userId = getUserIdAuth(context)

    //     // get all the userTeams of the user
    //     const userTeams = await context.prisma.userTeam.findMany({
    //       where: {
    //         userId: userId,
    //       },
    //       select: {
    //         id: true,
    //       },
    //     })

    //     let staticPnl = 0

    //     await Promise.all(
    //       userTeams.map(async (userTeam) => {
    //         // get the userPrivilege
    //         const userTeamPrivileges =
    //           await context.prisma.lastUserTeamPrivilege.findMany({
    //             where: {
    //               userTeamId: userTeam.id,
    //             },
    //           })

    //         const spotPosition = await context.prisma.spotPosition.findFirst({
    //           where: {
    //             userTeamId: userTeam.id,
    //           },
    //         })

    //         if (spotPosition) {
    //           staticPnl = staticPnl + spotPosition.staticPnl
    //         }

    //         const mmkPosition = await context.prisma.mmkPosition.findFirst({
    //           where: {
    //             userTeamId: userTeam.id,
    //           },
    //         })

    //         if (mmkPosition) {
    //           staticPnl = staticPnl + mmkPosition.staticPnl
    //         }

    //         const fwdPosition = await context.prisma.fwdPosition.findFirst({
    //           where: {
    //             userTeamId: userTeam.id,
    //           },
    //         })

    //         if (fwdPosition) {
    //           staticPnl = staticPnl + fwdPosition.staticPnl
    //         }

    //         staticPnl = staticPnl + 1
    //       }),
    //     )

    //     return staticPnl
    //   },
    // })
  },
})

/**
 * @namespace UserAuth1Mutation
 */

const Mutation = extendType({
  type: 'Mutation',
  definition(t) {
    /**
     * Sign up a new user.
     *
     * @param {Object} args - Input arguments for signing up a new user.
     * @param {UserCreateInput} args.data - The new user's information.
     * @returns {User} - The newly signed-up user.
     * @memberOf UserAuth1Mutation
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
     * Update user information.
     *
     * @param {Object} args - Input arguments for updating user information.
     * @param {UserCreateInput} args.data - The new user information.
     * @returns {AuthPayloadV2} - The updated user information.
     * @memberOf UserAuth1Mutation
     * @name updateUserAccount
     * @function
     */
    t.field('updateUserAccount', {
      type: 'AuthPayloadV2',
      args: {
        data: nonNull(
          arg({
            type: 'UserCreateInput',
          }),
        ),
      },
      resolve: async (_parent, args, context) => {
        try {
          const id = getUserId(context)
          if (!id) {
            return new GraphQLError(
              `please you should login before this action`,
            )
          }
          const hashedPassword = args.data.pass
          // const hashedPassword = await hash(args.data.pass, 10)
          const { userId } = await context.prisma.userTeam.findUnique({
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
              userTeam: true,
            },
          })
          const tokenId = context.req.headers['token-id']

          await context.prisma.token.delete({
            where: {
              id: tokenId,
            },
          })

          return {
            user,
          }
        } catch (e) {
          return new GraphQLError(`something went wrong while updating a user`)
        }
      },
    })

    t.field('adminUpdateUserAccount', {
      type: 'AuthPayloadV2',
      args: {
        data: nonNull(
          arg({
            type: 'UserCreateInput',
          }),
        ),
        userId: nonNull(intArg()),
      },
      resolve: async (_parent, args, context) => {
        try {
          // const hashedPassword = args.data.pass
          const hashedPassword = await hash(args.data.pass, 10)
          // check if the user is connected or not
          const isConnected = await context.prisma.userTeam.findMany({
            where: {
              userId: args.userId,
              isLoggedIn: true,
            },
          })
          if (isConnected.length > 0) {
            return new GraphQLError('User is already connected')
          }
          const user = await context.prisma.user.update({
            where: {
              id: args.userId,
            },
            data: {
              fullname: args.data.fullname,
              email: args.data.email,
              pass: hashedPassword,
              phone: args.data.phone,
            },
            include: {
              userTeam: true,
            },
          })
          // const tokenId = context.req.headers['token-id']

          // await context.prisma.token.delete({
          //   where: {
          //     id: tokenId,
          //   },
          // })

          return {
            user,
          }
        } catch (e) {
          return new GraphQLError(`something went wrong while updating a user`)
        }
      },
    })

    t.field('banUser', {
      type: 'Boolean',
      args: {
        userId: nonNull(intArg()), // User ID argument
      },
      resolve: async (_parent, args, context) => {
        try {
          const user = await context.prisma.user.update({
            where: { id: args.userId },
            data: { baned: true }, // Update the user to set `baned` to true
          })

          context.pubsub.publish('UPDATE_USER_STATUS', {
            data: user,
          })

          return !!user // Return true if the update was successful
        } catch (error) {
          console.error('Error banning user:', error)
          return new GraphQLError('Error banning user')
        }
      },
    })

    t.field('unBanUser', {
      type: 'Boolean',
      args: {
        userId: nonNull(intArg()), // User ID argument
      },
      resolve: async (_parent, args, context) => {
        try {
          const user = await context.prisma.user.update({
            where: { id: args.userId },
            data: { baned: false }, // Update the user to set `baned` to false
          })

          return !!user // Return true if the update was successful
        } catch (error) {
          console.error('Error unbanning user:', error)
          return new GraphQLError('Error unbanning user')
        }
      },
    })

    t.field('banUserTeam', {
      type: 'Boolean',
      args: {
        userTeamId: nonNull(intArg()), // User ID argument
      },
      resolve: async (_parent, args, context) => {
        try {
          const user = await context.prisma.userTeam.update({
            where: { id: args.userTeamId },
            data: { isbanned: true }, // Update the user to set `baned` to true
          })
          return !!user // Return true if the update was successful
        } catch (error) {
          console.error('Error banning user:', error)
          return new GraphQLError('Error banning user')
        }
      },
    })

    t.field('unBanUserTeam', {
      type: 'Boolean',
      args: {
        userTeamId: nonNull(intArg()), // User ID argument
      },
      resolve: async (_parent, args, context) => {
        try {
          const user = await context.prisma.userTeam.update({
            where: { id: args.userTeamId },
            data: { isbanned: false }, // Update the user to set `baned` to false
          })

          return !!user // Return true if the update was successful
        } catch (error) {
          console.error('Error unbanning user:', error)
          return new GraphQLError('Error unbanning user')
        }
      },
    })

    /**
     * Sign out a user.
     *
     * @returns {Token} - The token of the signed-out user.
     * @memberOf UserAuth1Mutation
     * @name signOutUserAccount
     * @function
     */
    t.field('signOutUserAccount', {
      type: 'Token',
      resolve: async (_parent, args, context) => {
        try {
          const tokenId = context.req.headers['token-id']

          if (!tokenId) {
            return new GraphQLError(
              'Token Not Found, unable to deconnect the user',
            )
          }

          // get the token with the id=tokenId
          const token = await context.prisma.token.findFirst({
            where: { id: tokenId },
          })

          if (!token) {
            return {}
          }

          const value = await context.prisma.token.delete({
            where: {
              id: tokenId,
            },
          })

          return value
        } catch (e) {
          console.log('something went wrong while signing out the user')
        }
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
     * @returns {AuthPayloadV2} - The signed-in user's information.
     * @memberOf UserAuth1Mutation
     * @name signInUserAccount
     * @function
     */
    t.field('signInUserAccount', {
      type: 'AuthPayloadV2',
      args: {
        email: nonNull(stringArg()),
        password: nonNull(stringArg()),
      },
      resolve: async (_parent, { email, password }, context) => {
        try {
          // get the user from the email
          const user = await context.prisma.user.findFirst({
            where: {
              email: email,
              role: true,
            },
          })

          if (!user) {
            return new GraphQLError(`No user found for email: ${email}`)
          }

          if (user.baned) {
            return new GraphQLError('you are banned')
          }

          // check password
          const passwordValid = password == user.pass
          // const passwordValid = await compare(password, user.user.pass)
          if (!passwordValid) {
            return new GraphQLError('Invalid password')
          }

          // check if the user has a socket token
          const userTeamDetails =
            await context.prisma.userTeamDetails.findFirst({
              where: {
                userId: user.id,
                OR: [{ login: true }, { isLoggedIn: true }],
              },
            })

          if (!userTeamDetails) {
            // check if the user has a token
            const token = await context.prisma.token.findFirst({
              where: {
                userId: user.id,
              },
            })

            if (token) {
              // delete the token so that the user can login again
              await context.prisma.token.delete({
                where: {
                  id: token.id,
                },
              })
            }

            const value = await handeleAccountSignIn(user, context.prisma)

            return value
          }

          const socketToken = await context.prisma.socketToken.findFirst({
            where: { userId: userTeamDetails.id },
          })

          // check if the user is already logged in
          const token = await context.prisma.token.findFirst({
            where: {
              userId: user.id,
            },
          })

          if (socketToken && token) {
            // the userTeam is already playing and are in the session
            return new GraphQLError('user already logged in')
          }

          if (!socketToken && token) {
            // update the userTeam and set the login and logout to false
            await context.prisma.userTeam.update({
              data: { login: false, isLoggedIn: false },
              where: { id: userTeamDetails.id },
            })

            // delete the token so that the user can login again
            await context.prisma.token.delete({
              where: {
                id: token.id,
              },
            })
          }

          // send the user info to save them in the token
          const value = await handeleAccountSignIn(user, context.prisma)

          return value
        } catch (e) {
          console.log('something went wrong while signing the user')
          return new GraphQLError('something went wrong while signing the user')
        }
      },
    })

    /**
     * Refresh a user's access token.
     *
     * @returns {AuthPayloadV2} - The refreshed access token.
     * @memberOf UserAuth1Mutation
     * @name refrechUserAccountToken
     * @function
     */
    t.field('refrechUserAccountToken', {
      type: 'AuthPayloadV2',
      resolve: async (_parent, args, context) => {
        try {
          const id = getUserIdAuth(context)

          let user = await context.prisma.user.findUnique({
            where: {
              id: id,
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

          const value = await handeleAccountSignIn(
            user,
            tokenId,
            context.prisma,
          )

          return value
        } catch (error) {
          return new GraphQLError('Somthing wrong please login')
        }
      },
    })
  },
})

//SignIn
/**
 * Handles a user signin, generates a refresh token, and returns the refresh token and the user object.
 * @param {object} user - The user object to signin.
 * @param {object} prisma - The prisma client.
 * @returns {object} - An object containing the refresh token, the user object, and the id of the created token.
 * @memberOf UserAuth1Mutation
 * @name handeleAccountSignIn
 * @function
 */
async function handeleAccountSignIn(user, prisma) {
  const { refreshToken } = getJwtRefreshToken(user.id, user.email)

  // save the userId, userObject and the email inside the payload
  const { accessToken } = getJwtAccessToken(user, user.email)

  try {
    const hashValue = await hash(refreshToken, 10)
    const token = await prisma.token.create({
      data: {
        expiresAt: getRefreshExpiry(),
        refreshToken: hashValue,
        user: {
          connect: {
            id: user.id,
          },
        },
      },
    })

    return {
      accessToken,
      refreshToken,
      tokenId: token.id,
      accessTokenExpires: getAccessExpiry(),
      user: user,
    }
  } catch (error) {}
}

/**
 * Generates an access token for a user.
 * @param {object} user - The user object.
 * @param {string} email - The user's email.
 * @returns {object} - An object containing the access token.
 * @memberOf UserAuth1Mutation
 * @name getJwtAccessToken
 * @function
 */
function getJwtAccessToken(user, email) {
  const payload = {
    user: {
      userId: user.id,
    },
    email: email,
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
 * @param {number} userId - The user's ID.
 * @param {string} email - The user's email.
 * @returns {object} - An object containing the refresh token.
 * @memberOf UserAuth1Mutation
 * @name getJwtRefreshToken
 * @function
 */
function getJwtRefreshToken(userId, email) {
  const payload = { userId, email }
  const refreshToken = sign(payload, REFRECH_SECRET, {
    expiresIn: '30 days',
  })
  return {
    refreshToken,
  }
}

module.exports = {
  getJwtRefreshToken,
  getJwtAccessToken,
  Mutation,
  Query,
}
