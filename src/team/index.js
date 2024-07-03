const { nonNull, extendType, arg, intArg, stringArg, list } = require('nexus')
const { GraphQLError } = require('graphql')

/**
 * @namespace SpotRate
 */

const Mutation = extendType({
  type: 'Mutation',
  definition(t) {
    t.nonNull.list.field('createTeam', {
      type: 'UserTeam',
      args: {
        data: arg({
          type: list('UserTeamInput'),
        }),
        name: nonNull(stringArg()),
        sessionId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        console.log('args', args)

        // get the session info from the sessionId
        const session = await context.prisma.session.findUnique({
          where: {
            id: args.sessionId,
          },
        })

        // check if the team already exist or not
        const isTeamExist = await context.prisma.team.findFirst({
          where: {
            name: args.name,
            sessionId: args.sessionId,
          },
        })

        if (isTeamExist) {
          return new GraphQLError('team already exist')
        }

        // create the team
        const team = await context.prisma.team.create({
          data: {
            name: args.name,
            sessionId: args.sessionId,
          },
        })

        if (!team) {
          return new GraphQLError('cant create the team')
        }

        // create the user inside the team with their priviliges
        const users = args.data

        // get the default team and delete the users from it
        const defaultTeam = await context.prisma.team.findUnique({
          where: {
            name_sessionId: {
              name: session.name,
              sessionId: session.id,
            },
          },
        })

        if (!defaultTeam) {
          return new GraphQLError('cant find the dafault team of the session')
        }

        const list_userTeam = await Promise.all(
          users.map(async (user) => {
            // delete the user from the default team
            const deleted_userTeam = await context.prisma.userTeam.delete({
              where: {
                userId_teamId: {
                  teamId: defaultTeam.id,
                  userId: user.userId,
                },
              },
            })

            if (!deleted_userTeam) {
              return new GraphQLError('unable to delete users')
            }

            // insert the user inside the new team
            const userTeam = await context.prisma.userTeam.create({
              data: {
                teamId: team.id,
                userId: user.userId,
              },
            })

            return userTeam.id
          }),
        )

        let userPrivileges = []

        await Promise.all(
          users.map(async (user, index) => {
            await Promise.all(
              user.data.map(async (v) => {
                const userPrivilege = {
                  marketId: v.marketId,
                  userTeamId: list_userTeam[index],
                  canDirect: v.canDirectAndNegotiate,
                  canNegotiate: v.canDirectAndNegotiate,
                  canCorporate: v.canCorporate,
                }

                userPrivileges.push(userPrivilege)
              }),
            )
          }),
        )

        await context.prisma.userTeamPrivilege.createMany({
          data: userPrivileges,
        })

        const createdUserTeam = await context.prisma.userTeam.findMany({
          where: { id: { in: list_userTeam } },
          include: {
            userTeamPrivilege: true,
          },
        })

        return createdUserTeam
      },
    })
    t.list.field('addUsersInTeam', {
      type: 'UserTeam',
      args: {
        data: nonNull(
          arg({
            type: list('UserTeamInput'),
          }),
        ),
        teamId: nonNull(intArg()),
        sessionId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        // get the session info from the sessionId
        const session = await context.prisma.session.findUnique({
          where: {
            id: args.sessionId,
          },
        })

        // add users inside an existing team
        const users = args.data

        // get the default team and delete the users from it
        const defaultTeam = await context.prisma.team.findUnique({
          where: {
            name_sessionId: {
              name: session.name,
              sessionId: session.id,
            },
          },
        })

        if (!defaultTeam) {
          return new GraphQLError('cant find the dafault team of the session')
        }

        const list_userTeam = await Promise.all(
          users.map(async (user) => {
            // delete the user from the default team
            const deleted_userTeam = await context.prisma.userTeam.delete({
              where: {
                userId_teamId: {
                  teamId: defaultTeam.id,
                  userId: user.userId,
                },
              },
            })

            if (!deleted_userTeam) {
              return new GraphQLError('unable to delete users')
            }

            // insert the user inside the new team
            const userTeam = await context.prisma.userTeam.create({
              data: {
                teamId: args.teamId,
                userId: user.userId,
              },
            })

            return userTeam.id
          }),
        )

        let userPrivileges = []

        await Promise.all(
          users.map(async (user, index) => {
            await Promise.all(
              user.data.map(async (v) => {
                const userPrivilege = {
                  marketId: v.marketId,
                  userTeamId: list_userTeam[index],
                  canDirect: v.canDirectAndNegotiate,
                  canNegotiate: v.canDirectAndNegotiate,
                  canCorporate: v.canCorporate,
                }

                userPrivileges.push(userPrivilege)
              }),
            )
          }),
        )

        await context.prisma.userTeamPrivilege.createMany({
          data: userPrivileges,
        })

        const userTeam = await context.prisma.userTeam.findMany({
          where: {
            teamId: args.teamId,
          },
          include: {
            user: true,
            team: true,
            userTeamPrivilege: true,
          },
        })

        return userTeam
      },
    })
    t.field('updateUserTeam', {
      type: 'UserTeam',
      args: {
        data: nonNull(
          arg({
            type: 'UserTeamInput',
          }),
        ),
        teamId: nonNull(intArg()),
        sessionId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const userTeam = await context.prisma.userTeam.findFirst({
          data: {
            teamId: args.teamId,
            userId: user.userId,
          },
        })

        if (!userTeam) {
          return new GraphQLError('user or team not found')
        }

        const updateUserPrivilege = await context.prisma.userPrivilege.update({
          data: {
            marketId: user.data.marketId,
            canDirect: user.data.canDirectAndNegotiate,
            canNegotiate: user.data.canDirectAndNegotiate,
            canCorporate: user.data.canCorporate,
          },
          where: {
            userTeamId: userTeam.id,
          },
          include: {
            market: true,
            userTeam: {
              include: {
                team: true,
                user: true,
              },
            },
          },
        })

        return updateUserPrivilege
      },
    })
    t.field('deleteTeam', {
      type: 'Team',
      args: {
        teamId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const userTeams = await context.prisma.userTeam.findMany({
          where: {
            teamId: args.teamId,
          },
        })

        if (!userTeams) {
          const deleted_team = await context.prisma.team.delete({
            where: { teamId: args.teamId },
          })
          return deleted_team
        }

        userTeams.map(async (userTeam) => {
          if (userTeam.isLoggedIn) {
            return new GraphQLError(
              'can not delete the team cause they are user that is already loggedIn',
            )
          } else {
            await context.prisma.userTeam.delete({
              where: {
                id: userTeam.id,
              },
            })
          }
        })

        return await context.prisma.team.delete({
          where: { id: args.teamId },
        })
      },
    })
  },
})

const Query = extendType({
  type: 'Query',
  definition(t) {
    t.nonNull.list.nonNull.field('loadUserDefaultTeam', {
      type: 'UserTeam',
      args: {
        sessionId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        // get the session from the sessionId
        const session = await context.prisma.session.findUnique({
          where: {
            id: args.sessionId,
          },
        })

        // get the default team of the session
        const team = await context.prisma.team.findUnique({
          where: {
            name_sessionId: {
              name: session.name,
              sessionId: session.id,
            },
          },
        })

        // get the users that are in the default team inside the session
        const users = await context.prisma.userTeam.findMany({
          where: {
            teamId: team.id,
          },
          include: {
            user: true,
          },
        })

        return users
      },
    })
    t.nonNull.list.nonNull.field('loadUserTeam', {
      type: 'UserTeam',
      args: {
        teamId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        // get the users that are in the default team inside the session
        return await context.prisma.userTeam.findMany({
          where: {
            teamId: team.id,
          },
          include: {
            team: true,
            user: true,
          },
        })
      },
    })
    t.nonNull.list.nonNull.field('loadTeams', {
      type: 'TeamInfo',
      args: {
        sessionId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const teams = await context.prisma.teamInfo.findMany({
          where: {
            sessionId: args.sessionId,
          },
        })

        return teams
      },
    })
  },
})

module.exports = { Mutation, Query }
