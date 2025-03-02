const { hash, compare } = require('bcryptjs')
const dayjs = require('dayjs')
var utc = require('dayjs/plugin/utc')
//dayjs.extend(utc)

const { sign } = require('jsonwebtoken')
const { arg, intArg, nonNull, stringArg, extendType, list } = require('nexus')
const {
  APP_SECRET,
  getUserId,
  REFRECH_SECRET,
  getUserType,
  getUserIdRefresh,
} = require('../../auth/jwt')
const { getJwtAccessToken, getJwtRefreshToken } = require('../../user/auth2')
const { GraphQLError } = require('graphql')

const getAccessExpiry = () => dayjs().add(1, 'd').toDate()
const getRefreshExpiry = () => dayjs().add(20, 'd').toDate()

/**
 * @namespace AdminQueries
 */

const Query = extendType({
  type: 'Query',
  definition(t) {
    /**
     * Retrieves information about the currently authenticated admin user.
     * @returns {UserAdminWithType|null} Information about the admin user, or null if not authenticated.
     * @memberOf AdminQueries
     * @name meAdmin
     * @function
     */
    t.nullable.field('meAdmin', {
      type: 'UserAdminWithType',
      resolve: async (parent, args, context) => {
        const userId = getUserId(context)
        const userType = getUserType(context)
        if (!userId || !userType) {
          return new GraphQLError('Unauthorized, please login again')
        }
        const value = await context.prisma.user.findFirst({
          where: {
            admin: {
              id: Number(userId),
            },
          },
        })
        return {
          value,
          type: userType,
        }
      },
    })
    /**
     * Retrieves a list of all non-superuser admin users.
     * @returns {UserAdmin[]} List of non-superuser admin users.
     * @memberOf AdminQueries
     * @name allAdmins
     * @function
     */
    t.nonNull.list.nonNull.field('allAdmins', {
      type: 'User',
      resolve: async (_, args, context) => {
        const adminType = getUserType(context)
        const adminId = getUserId(context)
        if (!adminType || !adminId) {
          return new GraphQLError('Unauthorized, please login again')
        }
        if (adminType == 2) {
          const value = await context.prisma.user.findMany({
            where: {
              role: false,
              admin: {
                id: {
                  not: adminId,
                },
              },
            },
          })
          return value
        }
        return []
      },
    })
  },
})

/**
 * @namespace AdminMutations
 */

const Mutation = extendType({
  type: 'Mutation',
  definition(t) {
    //Admin
    /**
     * Logs out the admin user by updating the 'isAdminLogged' status to false and deleting the token used for authentication.
     * @returns {Token|null} The deleted token if successful, or null if an error occurs.
     * @memberOf AdminMutations
     * @name logoutAdmin
     * @function
     */
    t.field('logoutAdmin', {
      type: 'Token',
      resolve: async (_parent, args, context) => {
        try {
          const userId = getUserId(context)

          if (!userId) {
            return new GraphQLError('Unauthorized, please login again')
          }

          await context.prisma.admin.update({
            data: {
              isAdminLogged: false,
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
          return value
        } catch (e) {
          console.error('Error in logoutAdmin resolver:', error)

          // Return a more specific error message based on the error type
          if (error.code === 'P2025') {
            // Prisma error code for "Record not found"
            return new GraphQLError('Token not found. Please login again.')
          } else {
            return new GraphQLError('Something went wrong. Please login again.')
          }
        }
      },
    })

    /**
     * Logs in an admin user by checking the provided email and password, and returns an authentication token if successful.
     * @param {string} email - The email of the admin user.
     * @param {string} password - The password of the admin user.
     * @returns {AuthAdminPayload} The authentication payload containing the token and user information.
     * @memberOf AdminMutations
     * @name loginAdmin
     * @function
     */
    t.field('loginAdmin', {
      type: 'AuthAdminPayload',
      args: {
        email: nonNull(stringArg()),
        password: nonNull(stringArg()),
      },
      resolve: async (_parent, { email, password }, context) => {
        try {
          const admin = await context.prisma.admin.findFirst({
            where: {
              user: {
                email: email,
                role: false,
              },
            },
            include: {
              user: true,
            },
          })
          if (!admin) {
            return new GraphQLError(`No Admin found for email: ${email}`)
          }
          if (admin.user.baned) {
            return new GraphQLError(`you are baned`)
          }
          const passwordValid = password == admin.user.pass
          // const passwordValid = await compare(password, user.user.pass)
          if (!passwordValid) {
            return new GraphQLError('Invalid password')
          }

          const type = await context.prisma.superUser.findUnique({
            where: {
              adminId: admin.id,
            },
          })

          const value = await handeleAdminSigin(
            admin,
            context.prisma,
            type ? 2 : 1,
          )
          return value
        } catch (error) {
          console.error('Error in loginAdmin resolver:', error)

          // Return a generic error message to the client
          return new GraphQLError(
            'An unexpected error occurred. Please try again.',
          )
        }
      },
    })

    /**
     * Refreshes the authentication token for the currently logged-in admin user.
     * @returns {AuthAdminPayload} The refreshed authentication payload containing the new token and user information.
     * @memberOf AdminMutations
     * @name refreshAdmin
     * @function
     */
    t.field('refrechAdmin', {
      type: 'AuthAdminPayload',
      resolve: async (_parent, args, context) => {
        try {
          try {
            const id = getUserIdRefresh(context)
          } catch (error) {
            console.log('error', error)
          }
          let admin = await context.prisma.admin.findUnique({
            where: {
              id: id,
            },
            include: {
              user: true,
            },
          })

          const type = await context.prisma.superUser.findUnique({
            where: {
              adminId: admin.id,
            },
          })

          // we have to delete the actual tokenId to create a new one
          const tokenId = context.req.headers['token-id']

          const deleteActualToken = await context.prisma.token.delete({
            where: {
              id: tokenId,
            },
          })

          if (!deleteActualToken) {
            return new GraphQLError('something went wrong, please login again')
          }

          const value = await handeleAdminSigin(
            admin,
            context.prisma,
            type ? 2 : 1,
          )
          return value
        } catch (error) {
          return new GraphQLError('Somthing wrong please login')
        }
      },
    })

    /**
     * Creates a new admin user with the provided data.
     * @param {AdminCreateInput} data - The data for creating the new admin user.
     * @returns {UserAdmin} The newly created admin user.
     * @memberOf AdminMutations
     * @name createAdmin
     * @function
     */
    t.nonNull.field('createAdmin', {
      type: 'UserAdmin',
      args: {
        data: nonNull(
          arg({
            type: 'AdminCreateInput',
          }),
        ),
      },
      resolve: async (_, args, context) => {
        try {
          const admin = await context.prisma.user.create({
            data: {
              fullname: args.data.fullname,
              email: args.data.email,
              pass: args.data.pass,
              phone: args.data.phone,
              role: false,
              admin: {
                create: {
                  permissionLevel: args.data.permissionLevel,
                  maxSession: args.data.maxSessions,
                },
              },
            },
            include: {
              admin: true, // Include the admin relation in the result
            },
          })

          const data = []

          for (const sessionId of args.data.sessions) {
            data.push({
              sessionId: sessionId,
              adminId: admin.admin.id,
            })
          }

          if (data.length > 0) {
            await context.prisma.adminSession.createMany({
              data: data,
            })
          }
          return admin
        } catch (error) {
          console.error('Error in createAdmin resolver:', error)
          return new GraphQLError('Something went wrong, please try again.')
        }
      },
    })

    /**
     * Modifies an existing admin user with the provided data.
     * @param {AdminModifyInput} data - The data for modifying the existing admin user.
     * @param {int} permissionLevel - The new permission level for the admin user.
     * @param {list[]} sessions - The list of session IDs for the admin user.
     * @param {int} id - The ID of the admin user to modify.
     * @returns {Admin} The modified admin user.
     * @memberOf AdminMutations
     * @name modifyAdmin
     * @function
     */
    t.field('modifyAdmin', {
      type: 'Admin',
      args: {
        data: nonNull(
          arg({
            type: 'AdminCreateInput',
          }),
        ),
        id: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        try {
          // check if the give email is unique before processing to the update
          const checkEmail = isEmailUnique(
            context.prisma,
            args.data.email,
            args.id,
          )

          if (!checkEmail) {
            return new GraphQLError('Email already exists')
          }

          // args.data.pass = await hash(args.data.pass, 10)

          const user_to_update = {
            fullname: args.data.fullname,
            email: args.data.email,
            pass: args.data.pass,
            phone: args.data.phone,
          }

          const admin = await context.prisma.admin.findUnique({
            where: {
              id: args.id,
            },
            include: {
              user: true,
            },
          })

          if (!admin.user) {
            return new GraphQLError('Admin not found')
          }

          const value = await context.prisma.admin.update({
            where: {
              id: args.id,
            },
            data: {
              permissionLevel: args.data.permissionLevel,
              maxSession: args.data.maxSessions,
              user: {
                update: user_to_update,
              },
            },
          })
          await context.prisma.adminSession.deleteMany({
            where: {
              adminId: args.id,
            },
          })
          const data = []
          if (args.data.sessions?.length) {
            args.data.sessions.map((v, i) => {
              data.push({
                sessionId: v,
                adminId: value.id,
              })
            })
            if (data.length > 0) {
              await context.prisma.adminSession.createMany({
                data: data,
              })
            }
          }
          return value
        } catch (error) {
          return new GraphQLError(
            'something went wrong, refresh the page please',
          )
        }
      },
    })

    t.field('banAdmin', {
      type: 'Boolean',
      args: {
        adminId: nonNull(intArg()), // User ID argument
      },
      resolve: async (_parent, args, context) => {
        const adminType = getUserType(context)
        if (adminType == 2) {
          const { userId } = await context.prisma.admin.findFirst({
            where: {
              id: args.adminId,
            },
          })
          if (!userId) {
            return new GraphQLError('User not found')
          }
          const user = await context.prisma.user.update({
            where: { id: userId },
            data: { baned: true }, // Update the user to set `baned` to true
            include: { admin: true },
          })

          context.pubsub.publish('UPDATE_ADMIN_STATUS', {
            data: user,
          })

          return !!user // Return true if the update was successful
        } else {
          return new GraphQLError('You cant do this action')
        }
      },
    })

    t.field('unBanAdmin', {
      type: 'Boolean',
      args: {
        adminId: nonNull(intArg()), // User ID argument
      },
      resolve: async (_parent, args, context) => {
        const adminType = getUserType(context)
        if (adminType == 2) {
          const { userId } = await context.prisma.admin.findFirst({
            where: {
              id: args.adminId,
            },
          })
          if (!userId) {
            return new GraphQLError('User not found')
          }
          const user = await context.prisma.user.update({
            where: { id: userId },
            data: { baned: false }, // Update the user to set `baned` to true
            include: {
              admin: true,
            },
          })

          context.pubsub.publish('UPDATE_ADMIN_STATUS', {
            data: user,
          })

          return !!user // Return true if the update was successful
        } else {
          return new GraphQLError('You cant do this action')
        }
      },
    })
  },
})

/**
 * Handles an admin signin, updates the admin object with the new session, generates a refresh token, and returns the refresh token and the user object.
 * @param {object} user - The user object to signin.
 * @param {object} prisma - The prisma client.
 * @param {int} type - The type of signin. 0 1 2
 * @returns {object} - An object containing the refresh token, the user object, and the id of the created token.
 */
async function handeleAdminSigin(user, prisma, type) {
  const { refreshToken } = getJwtRefreshToken(
    user.id,
    user.user.id,
    user?.user?.email,
  )
  const { accessToken } = getJwtAccessToken(
    user.id,
    user,
    user?.user?.email,
    type,
  )
  try {
    await prisma.admin.update({
      data: {
        isAdminLogged: true,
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
  } catch (error) {
    console.error('Error in handeleAdminSigin:', error)
  }
}

const isEmailUnique = async (prisma, email, adminId = null) => {
  try {
    // Search for a user with the same email
    const existingUser = await prisma.user.findUnique({
      where: {
        email: email,
      },
    })

    // If a user is found and adminId is provided
    if (existingUser && adminId) {
      // Fetch the Admin record based on adminId
      const admin = await prisma.admin.findUnique({
        where: {
          id: adminId,
        },
        select: {
          userId: true, // Only select the userId field to compare
        },
      })

      // Check if the existing user's id matches the admin's userId
      if (existingUser.id !== admin?.userId) {
        return false // Email is not unique for this admin
      }
    } else if (existingUser) {
      return false // Email is not unique
    }

    return true // Email is unique
  } catch (error) {
    console.error('Error checking email uniqueness:', error)
    return false
  }
}

module.exports = {
  Mutation,
  Query,
}
