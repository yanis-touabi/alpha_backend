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
  list,
  objectType,
} = require('nexus')
const {
  APP_SECRET,
  getUserId,
  REFRECH_SECRET,
  getUserType,
  getUserIdRefresh,
} = require('../auth/jwt')
const { getJwtAccessToken, getJwtRefreshToken } = require('../user')
const { GraphQLError } = require('graphql')

const getAccessExpiry = () => dayjs().add(1, 'd').toDate()
const getRefreshExpiry = () => dayjs().add(20, 'd').toDate()

const Query = extendType({
  type: 'Query',
  definition(t) {
    t.nullable.field('meAdmin', {
      type: 'UserAdminWithType',
      resolve: async (parent, args, context) => {
        const userId = getUserId(context)
        const userType = getUserType(context)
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
    t.nonNull.list.nonNull.field('allAdmins', {
      type: 'UserAdmin',
      resolve: async (_, args, context) => {
        const value = await context.prisma.user.findMany({
          where: {
            role: false,
            admin: {
              superUser: null,
            },
          },
        })
        return value
      },
    })
  },
})

const Mutation = extendType({
  type: 'Mutation',
  definition(t) {
    //Admin
    t.field('logoutAdmin', {
      type: 'Token',
      resolve: async (_parent, args, context) => {
        const userId = getUserId(context)

        //
        //
        await context.prisma.admin.update({
          data: {
            isAdminLogged: false,
          },
          where: {
            id: userId,
          },
        })
        const tokenId = context.req.headers['token-id']
        try {
          const value = await context.prisma.token.delete({
            where: {
              id: tokenId,
            },
          })
          return value
        }
        catch (e) {
          return null
        }
      },
    })
    t.field('loginAdmin', {
      type: 'AuthAdminPayload',
      args: {
        email: nonNull(stringArg()),
        password: nonNull(stringArg()),
      },
      resolve: async (_parent, { email, password }, context) => {
        //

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
        context.pubsub.publish('')
        return value
      },
    })
    t.field('refrechAdmin', {
      type: 'AuthAdminPayload',
      resolve: async (_parent, args, context) => {
        try {
          const id = getUserIdRefresh(context)
          let admin = await context.prisma.admin.findUnique({
            where: {
              id: id,
            },
            include: {
              user: true
            }
          })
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
          return new GraphQLError('Somthing wrong please login')
        }
      },
    })

    t.nonNull.field('createAdmin', {
      type: 'UserAdmin',
      args: {
        data: nonNull(
          arg({
            type: 'AdminCreateInput',
          }),
        ),
      },
      resolve: (_, args, context) => {
        return context.prisma.user.create({
          data: {
            fullname: args.data.fullname,
            email: args.data.email,
            pass: args.data.pass,
            phone: args.data.phone,
            role: false,
            admin: {
              create: {
                permissionLevel: args.data.permissionLevel,
              },
            },
          },
        })
      },
    })

    t.field('modifyAdmin', {
      type: 'Admin',
      args: {
        data: nonNull(
          arg({
            type: 'AdminModifyInput',
          }),
        ),
        permissionLevel: intArg(),
        sessions: list(intArg()),
        id: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        //
        // throw "hello"
        const value = await context.prisma.admin.update({
          where: {
            id: args.id,
          },
          data: {
            permissionLevel: args.permissionLevel,
            user: {
              update: args.data,
            },
          },
        })
        await context.prisma.adminSession.deleteMany({
          where: {
            adminId: args.id,
          },
        })
        const data = []
        args.sessions.map((v, i) => {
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
        return value
      },
    })
  },
})

async function handeleAdminSigin(user, prisma, type) {
  const { refreshToken } = getJwtRefreshToken(
    user.id,
    user.user.id,
    user?.user?.email,
  )
  const { accessToken } = getJwtAccessToken(user.id, user, user?.user?.email, type)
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
  } catch (error) { }
}

// const AdminCreateInput = inputObjectType({
//   name: 'AdminCreateInput',
//   definition(t) {
//     t.string('fullname')
//     t.string('email')
//     t.string('pass')
//     t.int('phone')
//     t.int('permissionLevel')
//     t.field('created', { type: 'DateTime' })
//     t.field('lastLogin', { type: 'DateTime' })
//   },
// })

// const AdminModifyInput = inputObjectType({
//   name: 'AdminModifyInput',
//   definition(t) {
//     t.string('fullname')
//     t.string('email')
//     t.string('pass')
//     t.int('phone')
//     t.int('permissionLevel')
//   },
// })

// const UserAdminWithType = objectType({
//   name: 'UserAdminWithType',
//   definition(t) {
//     t.field('value', { type: 'UserAdmin' })
//     t.int('type')
//   },
// })

module.exports = {
  Mutation,
  // UserAdminWithType,
  // AdminModifyInput,
  // AdminCreateInput,
  Query,
}
