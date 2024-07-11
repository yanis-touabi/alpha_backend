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
  getUserAccount,
} = require('../../auth/jwt')
const { GraphQLError } = require('graphql')
const { getSession } = require('../../utils')
const { IBANMock } = require('graphql-scalars')

const getAccessExpiry = () => dayjs().add(1, 'd').toDate()
const getRefreshExpiry = () => dayjs().add(30, 'd').toDate()

/**
 * @namespace UserAuthQuery
 */

const Query = extendType({
  type: 'Query',

  /** Admin Function */
  definition(t) {
    t.list.field('allUserSessions', {
      type: 'Team',
      resolve: async (_, args, context) => {
        const { userId } = getUserAccount(context)

        if (userId) {
          // get all the Teams Id where the user is in
          const userTeams = await context.prisma.userTeam.findMany({
            where: {
              userId: userId,
            },
          })

          if (userTeams) {
            teamIds = userTeams.map((v) => v.teamId)
          }

          const sessions = await context.prisma.team.findMany({
            where: {
              id: {
                in: teamIds,
              },
            },
          })

          return sessions
        } else {
          return new GraphQLError(`please you should login before this action`)
        }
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
     * Update user information.
     *
     * @param {Object} args - Input arguments for updating user information.
     * @param {UserCreateInput} args.data - The new user information.
     * @returns {AuthPayload} - The updated user information.
     * @memberOf UserAuthMutation
     * @name updateUser
     * @function
     */
    t.field('updateUserAccount', {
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
        return {
          user,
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
    t.field('signOutUserAccount', {
      type: 'Token',
      resolve: async (_parent, args, context) => {
        const tokenId = context.req.headers['token-id']

        console.log('tokenId', tokenId)

        const value = await context.prisma.token.delete({
          where: {
            id: tokenId,
          },
        })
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
    t.field('signInUserAccount', {
      type: 'AuthPayload',
      args: {
        email: nonNull(stringArg()),
        password: nonNull(stringArg()),
      },
      resolve: async (_parent, { email, password, session, code }, context) => {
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

        // check password
        const passwordValid = password == user.pass
        // const passwordValid = await compare(password, user.user.pass)
        if (!passwordValid) {
          return new GraphQLError('Invalid password')
        }

        const tokenId = await context.req.headers['token-id']

        if (tokenId) {
          await context.prisma.token.delete({
            where: {
              id: tokenId,
            },
          })
        }

        // send the user info to save them in the token
        const value = await handeleAccountSigin(user, context.prisma)

        return value
      },
    })
  },
})

//SignIn
async function handeleAccountSigin(user, prisma) {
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
      user,
    }
  } catch (error) {}
}

function getJwtAccessToken(user, email) {
  const payload = {
    user,
    email,
  }
  const accessToken = sign(payload, APP_SECRET, {
    expiresIn: '1d',
  })
  return {
    accessToken,
  }
}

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
