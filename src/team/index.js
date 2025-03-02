const {
  nonNull,
  extendType,
  arg,
  intArg,
  stringArg,
  list,
  booleanArg,
} = require('nexus')
const { GraphQLError } = require('graphql')
const {
  SPOT_MARKET_ID,
  MMK_MARKET_ID,
  FWD_MARKET_ID,
} = require('../constant/index')

/**
 * @namespace TeamMutation
 */

const Mutation = extendType({
  type: 'Mutation',
  definition(t) {
    /**
     * Create a new team with users and their privileges.
     * @param {string} name - The name of the team.
     * @param {int} sessionId - The ID of the session.
     * @param {UserTeamInput[]} data - The list of users and their privileges.
     * @returns {UserTeam[]} - The created team and users with their privileges.
     * @throws {GraphQLError} - If the team already exists.
     * @throws {GraphQLError} - If the session does not exist.
     * @throws {GraphQLError} - If the user is not found.
     * @throws {GraphQLError} - If the user is already in the team.
     * @throws {GraphQLError} - If the user privileges are not valid.
     * @memberOf TeamMutation
     * @name createTeam
     * @function
     */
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
        const session = await context.prisma.session.findUnique({
          where: {
            id: args.sessionId,
          },
          include: {
            markets: {
              include: {
                market: true,
              },
            },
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
          return new GraphQLError('team already exists')
        }

        // create the team
        const team = await context.prisma.team.create({
          data: {
            name: args.name,
            sessionId: args.sessionId,
          },
        })

        if (!team) {
          return new GraphQLError('cant create the Team')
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
          return new GraphQLError('cant find the dafault Team of the session')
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

            await initUserPrivileges({
              prisma: context.prisma,
              userTeamId: userTeam.id,
            })

            // init userPrivileges
            await initGame({
              prisma: context.prisma,
              userTeamId: userTeam.id,
              sessionId: session.id,
              markets: session.markets.map((v) => v.market),
            })

            return userTeam.id
          }),
        )

        let userPrivileges = []

        await Promise.all(
          users.map(async (user, index) => {
            // get the userTeamId
            let userTeam = await context.prisma.userTeam.findUnique({
              where: {
                userId_teamId: {
                  userId: user.userId,
                  teamId: team.id,
                },
              },
            })
            await Promise.all(
              user.data.map(async (v) => {
                const userPrivilege = {
                  marketId: v.marketId,
                  userTeamId: userTeam.id,
                  isPlayer: v.isPlayer,
                  canDirect: v.canDirect,
                  canNegotiate: v.canNegotiate,
                  canCorporate: v.canCorporate,
                }

                await context.prisma.userTeamPrivilege.update({
                  where: {
                    marketId_userTeamId: {
                      userTeamId: userPrivilege.userTeamId,
                      marketId: userPrivilege.marketId,
                    },
                  },
                  data: {
                    isPlayer: userPrivilege.isPlayer,
                    canDirect: userPrivilege.canDirect,
                    canNegotiate: userPrivilege.canNegotiate,
                    canCorporate: userPrivilege.canCorporate,
                  },
                })
              }),
            )
          }),
        )

        // await context.prisma.userTeamPrivilege.createMany({
        //   data: userPrivileges,
        // })

        const createdUserTeam = await context.prisma.userTeam.findMany({
          where: { id: { in: list_userTeam } },
          include: {
            userTeamPrivilege: true,
          },
        })

        return createdUserTeam.length ? createdUserTeam : [{ teamId: team.id }]
      },
    })
    /**
     * Update user team.
     *
     * @param {int} teamId - The ID of the team.
     * @param {int} sessionId - The ID of the session.
     * @param {Array<UserTeamInput>} args.data - The data to update the user team.
     * @returns {Array<UserTeam>} - The updated user team.
     * @throws {GraphQLError} - If the default team of the session is not found.
     * @throws {GraphQLError} - If the user is not found.
     * @throws {GraphQLError} - If the user is already in the team.
     * @throws {GraphQLError} - If the user is not in the default team.
     * @memberOf TeamMutation
     * @name updateUserTeam
     * @function
     */
    t.nonNull.list.field('updateUserTeam', {
      type: 'UserTeam',
      args: {
        data: arg({
          type: list('UserTeamInput'),
        }),
        teamId: nonNull(intArg()),
        sessionId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        // get the session info from the sessionId
        const session = await context.prisma.session.findUnique({
          where: {
            id: args.sessionId,
          },
          include: {
            markets: {
              include: {
                market: true,
              },
            },
          },
        })

        const users = args.data

        // get the default team and delete the users from it if exists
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

        for (const user of users) {
          for (const v of user.data) {
            let isplayerAlreadyExist

            // check the unicity of the spot and mmk market
            if (v.marketId == 1 && v.isPlayer) {
              isplayerAlreadyExist =
                await context.prisma.lastUserTeamPrivilege.findFirst({
                  where: {
                    sessionId: args.sessionId,
                    teamId: args.teamId,
                    marketId: v.marketId,
                    isPlayer: true,
                  },
                })

              if (
                isplayerAlreadyExist &&
                isplayerAlreadyExist.userId != user.userId
              ) {
                return new GraphQLError(
                  'Only one trader is allowed in spot and mmk market',
                )
              }
            }

            if (v.marketId == 3 && v.isPlayer) {
              isplayerAlreadyExist =
                await context.prisma.lastUserTeamPrivilege.findFirst({
                  where: {
                    sessionId: args.sessionId,
                    teamId: args.teamId,
                    marketId: v.marketId,
                    isPlayer: true,
                  },
                })

              if (
                isplayerAlreadyExist &&
                isplayerAlreadyExist.userId != user.userId
              ) {
                return new GraphQLError(
                  'Only one trader is allowed in spot and mmk market',
                )
              }
            }
          }
        }

        await Promise.all(
          users.map(async (user) => {
            const userInDefaultTeam = await context.prisma.userTeam.findUnique({
              where: {
                userId_teamId: {
                  userId: user.userId,
                  teamId: defaultTeam.id,
                },
              },
            })

            if (userInDefaultTeam) {
              // delete the user from the default team
              const deleted_userTeam = await context.prisma.userTeam.delete({
                where: {
                  userId_teamId: {
                    userId: user.userId,
                    teamId: defaultTeam.id,
                  },
                },
              })

              if (!deleted_userTeam) {
                return new GraphQLError('unable to delete users')
              }

              // insert the user inside the new team
              const userTeam = await context.prisma.userTeam.create({
                data: {
                  userId: user.userId,
                  teamId: args.teamId,
                },
              })

              await initUserPrivileges({
                prisma: context.prisma,
                userTeamId: userTeam.id,
              })

              await initGame({
                prisma: context.prisma,
                userTeamId: userTeam.id,
                sessionId: session.id,
                markets: session.markets.map((v) => v.market),
              })
            }
          }),
        )

        await Promise.all(
          users.map(async (user, index) => {
            // get the userTeamId
            let userTeam = await context.prisma.userTeam.findUnique({
              where: {
                userId_teamId: {
                  userId: user.userId,
                  teamId: args.teamId,
                },
              },
            })
            await Promise.all(
              user.data.map(async (v) => {
                const userPrivilege = {
                  marketId: v.marketId,
                  userTeamId: userTeam.id,
                  isPlayer: v.isPlayer,
                  canDirect: v.isPlayer ? v.canDirect : false,
                  canNegotiate: v.isPlayer ? v.canNegotiate : false,
                  canCorporate: v.isPlayer ? v.canCorporate : false,
                }

                context.pubsub.publish('UPDATE_USER_PRIVILEGE', {
                  data: userPrivilege,
                })

                await context.prisma.userTeamPrivilege.update({
                  where: {
                    marketId_userTeamId: {
                      userTeamId: userPrivilege.userTeamId,
                      marketId: userPrivilege.marketId,
                    },
                  },
                  data: {
                    isPlayer: userPrivilege.isPlayer,
                    canDirect: userPrivilege.canDirect,
                    canNegotiate: userPrivilege.canNegotiate,
                    canCorporate: userPrivilege.canCorporate,
                  },
                })
              }),
            )
          }),
        )

        // await context.prisma.userTeamPrivilege.updateMany({
        //   where: {
        //     userTeamId: { in: list_userTeam },
        //   },
        //   data: userPrivileges,
        // })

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
    t.field('updateSessionTeam', {
      type: 'Boolean',
      args: {
        sessionId: nonNull(intArg()),
        marketId: nonNull(intArg()),
        data: nonNull(
          arg({
            type: list('SessionTeamInput'),
          }),
        ),
      },
      resolve: async (_, args, context) => {
        // get all userTeam that are playing in the session
        let userTeamDetails = await context.prisma.userTeamDetails.findMany({
          where: {
            sessionId: args.sessionId,
          },
        })

        userTeamDetailsId = userTeamDetails.map((v) => v.id)

        if (!userTeamDetails) {
          return new GraphQLError('there is no user inside the market')
        }

        const lastUserTeamPrivilege =
          await context.prisma.lastUserTeamPrivilege.findMany({
            where: {
              userTeamId: { in: userTeamDetailsId },
              marketId: args.marketId,
              isPlayer: true,
            },
          })

        await Promise.all(
          lastUserTeamPrivilege.map(async (v) => {
            const updates = args.data.reduce((acc, entry) => {
              if (entry.action === 'canDirect') {
                acc.canDirect = entry.privilege
              } else if (entry.action === 'canNegotiate') {
                acc.canNegotiate = entry.privilege
              } else if (entry.action === 'canCorporate') {
                acc.canCorporate = entry.privilege
              }
              return acc
            }, {})

            const userPrivilege = {
              marketId: v.marketId,
              userTeamId: v.userTeamId,
              isPlayer: v.isPlayer,
              ...updates,
            }

            // Publish updates to the pubsub channel
            context.pubsub.publish('UPDATE_USER_PRIVILEGE', {
              data: userPrivilege,
            })

            // Update the database with the new privileges
            await context.prisma.userTeamPrivilege.update({
              where: {
                marketId_userTeamId: {
                  userTeamId: userPrivilege.userTeamId,
                  marketId: userPrivilege.marketId,
                },
              },
              data: {
                isPlayer: userPrivilege.isPlayer,
                canDirect: userPrivilege.canDirect,
                canNegotiate: userPrivilege.canNegotiate,
                canCorporate: userPrivilege.canCorporate,
              },
            })
          }),
        )

        return true
      },
    })
    /**
     * Updates the status of a team.
     * @param {int} sessionId - The ID of the session.
     * @param {int} teamId - The ID of the team.
     * @param {boolean} status - The status of the team.
     * @returns {Team} The updated team.
     * @throws {GraphQLError} If there is a user that is already logged in.
     * @memberOf TeamMutation
     * @name updateTeamStatus
     * @function
     */
    t.field('updateTeamStatus', {
      type: 'Team',
      args: {
        sessionId: nonNull(intArg()),
        teamId: nonNull(intArg()),
        status: nonNull(booleanArg()),
      },
      resolve: async (_, args, context) => {
        const userTeams = await context.prisma.userTeam.findMany({
          where: {
            teamId: args.teamId,
          },
        })

        if (userTeams.length === 0) {
          const updateTeamStatus = await context.prisma.team.delete({
            where: { id: args.teamId },
          })
          return updateTeamStatus
        }

        for (const userTeam of userTeams) {
          if (userTeam.isLoggedIn) {
            return new GraphQLError(
              'Cannot delete the team because there is a user that is already logged in.',
            )
          }
        }

        const update_team_status = await context.prisma.team.update({
          where: { id: args.teamId },
          data: {
            status: args.status,
          },
        })

        return update_team_status
      },
    })
  },
})

/**
 * @namespace TeamQuery
 */

const Query = extendType({
  type: 'Query',
  definition(t) {
    /**
     * Retrieve the default team of a session.
     *
     * @param {Object} args - Input arguments for retrieving the default team of a session.
     * @param {number} args.sessionId - The ID of the session.
     * @returns {UserTeam[]} - A list of user teams that are in the default team of the session.
     * @memberOf TeamQuery
     * @name loadUserDefaultTeam
     * @function
     */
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
        let users = await context.prisma.userTeam.findMany({
          where: {
            teamId: team?.id,
          },
          include: {
            user: true,
          },
        })

        return users ? users : []
      },
    })

    /**
     * @description Get the user teams in the session.
     * @param {int} sessionId - The ID of the session.
     * @param {int} teamId - The ID of the team.
     * @returns {UserTeam[]} - The list of user teams.
     * @memberOf TeamQuery
     * @name loadUserTeam
     * @function
     */
    t.nonNull.list.nonNull.field('loadUserTeam', {
      type: 'UserTeam',
      args: {
        sessionId: nonNull(intArg()),
        teamId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        // get the session from the sessionId
        const session = await context.prisma.session.findUnique({
          where: {
            id: args.sessionId,
          },
        })

        // // get the default team of the session
        // const team = await context.prisma.team.findUnique({
        //   where: {
        //     name_sessionId: {
        //       name: session.name,
        //       sessionId: session.id,
        //     },
        //   },
        // })

        // // get the users that are in the default team inside the session
        // return await context.prisma.userTeam.findMany({
        //   where: {
        //     OR: [{ teamId: team.id }, { teamId: args.teamId }],
        //   },
        //   include: {
        //     team: true,
        //     user: true,
        //     userTeamPrivilege: true,
        //   },
        // })

        return await context.prisma.userTeam.findMany({
          where: {
            teamId: args.teamId,
          },
          include: {
            team: true,
            user: true,
            userTeamPrivilege: true,
          },
        })
      },
    })

    /**
     * @description Get all the teams in the session.
     * @param {int} sessionId - The ID of the session.
     * @returns {TeamInfo[]} - The list of teams.
     * @memberOf TeamQuery
     * @name loadTeams
     * @function
     */
    t.nonNull.list.nonNull.field('loadTeams', {
      type: 'TeamInfo',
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

        if (!session) {
          return new GraphQLError('Session not found')
        }

        // get the default of the session
        const defaultTeam = await context.prisma.team.findUnique({
          where: {
            name_sessionId: {
              sessionId: args.sessionId,
              name: session.name,
            },
          },
        })

        if (!defaultTeam) {
          return new GraphQLError('Default team not found')
        }

        const teams = await context.prisma.teamInfo.findMany({
          where: {
            AND: [
              { sessionId: args.sessionId },
              { teamId: { not: defaultTeam?.id } },
            ],
          },
        })

        // const marketSession = await context.prisma.marketSession.findMany({
        //   where: {
        //     sessionId: session.id,
        //   },
        //   include: {
        //     market: true,
        //   },
        // })

        return teams
      },
    })

    t.nonNull.list.nonNull.field('loadTeamMembers', {
      type: 'UserTeamDetails',
      args: {
        userTeamId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const userTeamDetails = await context.prisma.userTeamDetails.findUnique(
          {
            where: {
              id: args.userTeamId,
            },
          },
        )
        if (!userTeamDetails) {
          return new GraphQLError("you don't have team")
        }

        const teamMembers = await context.prisma.userTeamDetails.findMany({
          where: {
            sessionId: userTeamDetails.sessionId,
            teamId: userTeamDetails.teamId,
          },
        })

        const team = await Promise.all(
          teamMembers.map(async (userTeam) => {
            const market = await context.prisma.lastUserTeamPrivilege.findFirst(
              {
                where: {
                  userTeamId: userTeam.id,
                  isPlayer: true,
                },
                select: {
                  marketId: true,
                },
              },
            )

            return { ...userTeam, marketId: market?.marketId }
          }),
        )

        return team
      },
    })

    t.field('checkUsersPrivilege', {
      type: 'LastUserTeamPrivilege',
      args: {
        sessionId: nonNull(intArg()),
        marketId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        // get all userTeam that are playing in the session
        let userTeamDetails = await context.prisma.userTeamDetails.findMany({
          where: {
            sessionId: args.sessionId,
          },
        })

        userTeamDetailsId = userTeamDetails.map((v) => v.id)

        if (!userTeamDetails) {
          return new GraphQLError('there is no user inside the market')
        }

        const lastUserTeamPrivilege =
          await context.prisma.lastUserTeamPrivilege.findMany({
            where: {
              userTeamId: { in: userTeamDetailsId },
              marketId: args.marketId,
              isPlayer: true,
            },
          })

        if (lastUserTeamPrivilege.length === 0) {
          return new GraphQLError(
            'No privileges found for the given session and market',
          )
        }

        // Extract the common privileges (set to true only if all users have them set to true)
        const allCanDirect = lastUserTeamPrivilege.every(
          (priv) => priv.canDirect === true,
        )
        const allCanNegotiate = lastUserTeamPrivilege.every(
          (priv) => priv.canNegotiate === true,
        )
        const allCanCorporate = lastUserTeamPrivilege.every(
          (priv) => priv.canCorporate === true,
        )

        // Return the object with marketId, sessionId, and aggregated privileges
        return {
          marketId: args.marketId,
          sessionId: args.sessionId,
          canDirect: allCanDirect,
          canNegotiate: allCanNegotiate,
          canCorporate: allCanCorporate,
        }
      },
    })
  },
})

/**
 * Initializes a game session for the given user and session.
 * It creates a record in the `SpotUserScore` table for each user and session.
 * The initial values are the last rate of the session.
 * input --> An object containing the database client, the markets to initialize the game for, the user team ID to initialize the game for, and the session ID to initialize the game for.
 * @param {object} prisma - The database client.
 * @param {int[]} markets - The markets to initialize the game for.
 * @param {int} userTeamId - The ID of the user team to initialize the game for.
 * @param {int} sessionId - The ID of the session to initialize the game for.
 * @returns {Promise<void>}
 */
const initGame = async ({ prisma, markets = [], userTeamId, sessionId }) => {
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
            userTeamId: userTeamId,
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
            userTeamId: userTeamId,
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
        userTeamId: userTeamId,
        tenorId: v.tenorId,
      }))
      data.push(
        prisma.mmkUserScore.createMany({
          data: item,
        }),
      )
      // if (!markets[i - 1]) {
      //   const rate = await prisma.fwdLastSessionRate.findMany({
      //     where: {
      //       sessionId: sessionId,
      //     },
      //   })
      //   let item = rate
      //     .map((v, i) => {
      //       return {
      //         avgAsk: v.rate,
      //         avgBid: v.rate,
      //         sessionCurrencyId: v.sessionCurrencyId,
      //         userTeamId: userTeamId,
      //         tenorId: v.tenorId,
      //       }
      //     })
      //     .filter(Boolean) // Filter out undefined values
      //   if (item.length > 0) {
      //     data.push(
      //       prisma.fwdUserScore.createMany({
      //         data: item,
      //       }),
      //     )
      //   }
      // }
    }
  }
  if (data.length > 0) {
    await prisma.$transaction(data)
  }
}

/**
 * Initializes the user team privileges for a given user team id.
 * input --> An object with the following properties:
 * @param {PrismaClient} prisma - The Prisma client.
 * @param {int} userTeamId - The ID of the user team.
 */
const initUserPrivileges = async ({ prisma, userTeamId }) => {
  const dataToInsert = [
    {
      userTeamId: userTeamId,
      marketId: SPOT_MARKET_ID,
      isPlayer: false,
      canDirect: false,
      canNegotiate: false,
      canCorporate: false,
    },
    {
      userTeamId: userTeamId,
      marketId: FWD_MARKET_ID,
      isPlayer: false,
      canDirect: false,
      canNegotiate: false,
      canCorporate: false,
    },
    {
      userTeamId: userTeamId,
      marketId: MMK_MARKET_ID,
      isPlayer: false,
      canDirect: false,
      canNegotiate: false,
      canCorporate: false,
    },
  ]

  // create the default privileges for the userTeamId
  await prisma.userTeamPrivilege.createMany({
    data: dataToInsert,
  })
}

module.exports = { Mutation, Query, initGame }
