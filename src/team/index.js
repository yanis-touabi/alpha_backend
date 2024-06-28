const { nonNull, extendType, arg, intArg, stringArg, list } = require('nexus')
const { GraphQLError } = require('graphql')

/**
 * @namespace SpotRate
 */

const Mutation = extendType({
  type: 'Mutation',
  definition(t) {
    t.nonNull.field('createTeam', {
      type: 'Team',
      args: {
        data: nonNull(
          arg({
            type: list('UserTeamInput'),
          }),
        ),
        name: nonNull(stringArg()),
        sessionId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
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

        const list_userTeam = await Promise.all(
          users.map(async (user) => {
            const userTeam = await context.prisma.userTeam.create({
              data: {
                teamId: team.id,
                userId: user.userId,
              },
            })

            console.log('userTeam', userTeam)

            return userTeam.id
          }),
        )

        let userPrivileges = []

        await users.map(async (user, index) => {
          const userPrivilege = {
            marketId: user.data.marketId,
            userTeamId: list_userTeam[index],
            canDirect: user.data.isAll ? true : user.data.canDirectAndNegotiate,
            canNegotiate: user.data.isAll
              ? true
              : user.data.canDirectAndNegotiate,
            canCorporate: user.data.isAll ? true : user.data.canCorporate,
          }

          userPrivileges.push(userPrivilege)
        })

        await context.prisma.userTeamPrivilege.createMany({
          data: userPrivileges,
        })

        return team
      },
    })
  },
})

const Query = extendType({
  type: 'Query',
  definition(t) {
    t.nonNull.list.nonNull.field('loadTeams', {
      type: 'SpotMarketRate',
      resolve: async (_, args, context) => {
        const userId = getUserId(context)

        return value
      },
    })
  },
})

module.exports = { Mutation, Query }
