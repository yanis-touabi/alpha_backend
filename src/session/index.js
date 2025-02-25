const { extendType, nonNull, intArg, arg } = require('nexus')
const { getSession, getUserTeamId } = require('../utils')
const { GraphQLError } = require('graphql')
const { getUserId } = require('../auth/jwt')
const { addTeams } = require('../../prisma/seed_team')
const {
  SPOT_MARKET_ID,
  MMK_MARKET_ID,
  FWD_MARKET_ID,
} = require('../constant/index.js')
const { initGame } = require('../team/index.js')
///////////
/**
 * @namespace SessionQuery
 */

const Query = extendType({
  type: 'Query',
  definition(t) {
    /**
     * Load a session by ID.
     *
     * @param {int} id - The ID of the session to load.
     * @returns {Session | null} - The loaded session or null if not found.
     * @memberOf SessionQuery
     * @name loadSession
     * @function
     */
    t.field('loadSession', {
      type: 'Session',
      args: {
        id: intArg(),
      },
      resolve: async (_, args, context) => {
        const value = await context.prisma.session.findFirst({
          where: {
            id: args.id,
          },
        })
        return value
      },
    })
    /**
     * Load the current user's session.
     *
     * @returns {Session | null} - The current user's session or null if not found.
     * @memberOf SessionQuery
     * @name loadMySession
     * @function
     */
    t.field('loadMySession', {
      type: 'Session',
      resolve: async (_, args, context) => {
        const session = getSession(context)
        const value = await context.prisma.session.findFirst({
          where: {
            id: session.id,
          },
        })
        return value
      },
    })
    /**
     * Get a list of all tenors.
     *
     * @returns {Array<Tenor>} - A list of all tenors.
     * @memberOf SessionQuery
     * @name getTenors
     * @function
     */
    t.nonNull.list.nonNull.field('getTenors', {
      type: 'Tenor',
      resolve: (_, args, context) => {
        return context.prisma.tenor.findMany()
      },
    })
    /**
     * Get session rates by session ID.
     *
     * @param {int} sessionId - The ID of the session to get rates for.
     * @returns {Array<SessionRate>} - A list of session rates for the specified session.
     * @memberOf SessionQuery
     * @name getSessionRate
     * @function
     */
    t.nonNull.list.nonNull.field('getSessionRate', {
      type: 'SessionRate',
      args: {
        sessionId: intArg(),
      },
      resolve: (_, args, context) => {
        return context.prisma.sessionRate.findMany({
          where: { sessionId: args.sessionId },
        })
      },
    })
    t.int('loadGlobalSessionRank', {
      resolve: async (_, args, context) => {
        const userId = getUserId(context)
        // get the userTeam element so we can extract the teamId
        const userTeam = await context.prisma.userTeam.findUnique({
          where: {
            id: userId,
          },
        })
        const item = await context.prisma.globalRank.findFirst({
          where: {
            teamId: userTeam.teamId,
          },
          select: {
            globalRank: true,
          },
        })
        return item?.globalRank ?? 0
      },
    })
  },
})

/**
 * @namespace SessionMutation
 */

const Mutation = extendType({
  type: 'Mutation',
  definition(t) {
    /**
     * Add a new session.
     *
     * @param {SessionCreateInput} data - The data for the new session.
     * @returns {Session | GraphQLError} - The new session added or a validation error if insertion is not performed.
     * @memberOf SessionMutation
     * @name addSession
     * @function
     */
    t.field('addSession', {
      type: 'Session',
      args: {
        data: nonNull(
          arg({
            type: 'SessionCreateInput',
          }),
        ),
      },
      resolve: async (_, args, context) => {
        // Begin change
        // get all sessions that already exist
        const sessions = await context.prisma.session.findMany({
          select: { name: true },
        })

        for (const session of sessions) {
          if (session.name === args.data.name) {
            return new GraphQLError('Session name already exists')
          }
        }

        try {
          const checkSessionCreation = await customSessionValidation(context) // Check for validation errors
          if (checkSessionCreation instanceof GraphQLError) {
            return checkSessionCreation
          }

          const { sessionRate, ...sessionData } = args.data

          const { adminId, type } = checkSessionCreation

          const sessionCreated = await context.prisma.session.create({
            data: sessionData,
          })

          const listSessionRate = Object.values(sessionRate.create).map(
            (obj) => ({
              ...obj,
            }),
          )

          const data = []

          const listSessionCurrency = await listSessionRate.map((item) => {
            data.push({
              baseCurrencyId: args.data.defaultCurrencyId,
              currencyId: item.currencyId,
              sessionId: sessionCreated.id,
            })
          })

          await context.prisma.sessionCurrency.createMany({
            data: data,
          })

          const currencies = await context.prisma.sessionCurrency.findMany({
            where: {
              sessionId: sessionCreated.id,
            },
          })

          const sessionRateToInsert = listSessionRate
            .map((sessionRate) => {
              const currency = currencies.find(
                (currency) => currency.currencyId === sessionRate.currencyId,
              )
              if (currency) {
                return {
                  sessionId: sessionCreated.id,
                  sessionCurrencyId: currency.id,
                  rate: sessionRate.rate,
                }
              } else {
                return null
              }
            })
            .filter((item) => item !== null)

          await context.prisma.sessionRate.createMany({
            data: sessionRateToInsert,
          })

          const adminSession = await context.prisma.adminSession.create({
            data: {
              sessionId: sessionCreated.id,
              adminId: adminId,
              type: type,
            },
          })

          if (!adminSession) {
            return new GraphQLError('Could not create the admin Session')
          }

          // create a default team for the new session session created
          // name of the team will have a convention like (sessionName_team)
          const team = await context.prisma.team.create({
            data: {
              name: sessionCreated.name,
              sessionId: sessionCreated.id,
            },
          })

          if (!team) {
            return new GraphQLError('default team of the session not created')
          }

          return sessionCreated
        } catch (e) {
          return new GraphQLError(e)
        }
        return new GraphQLError('Please Use different Name')
        const { maxSession } = await context.prisma.superUser.findFirst()
        const { _count } = await context.prisma.session.aggregate({
          _count: {
            _all: true,
          },
        })
        //
        if (_count._all < maxSession) {
          try {
            //console.log(args.data.sessionRate)
            let urlForArray = fileRenamer('alfa_')
            const tenors = await context.prisma.tenor.findMany()
            const sessionMmkRate = []
            args.data.sessionCurrency.map((v) =>
              tenors.map((val) => {
                sessionMmkRate.push({
                  rate: 1,
                  tenorId: val.id,
                  currencyId: v.currencyId,
                })
              }),
            )
            tenors.map((val) => {
              sessionMmkRate.push({
                rate: 1,
                tenorId: val.id,
                currencyId: args.data.defaultCurrencyId,
              })
            })
            const session = await context.prisma.session.create({
              data: {
                name: args.data.name,
                code: args.data.code,
                numComp: args.data.numComp,
                startedPos: args.data.startedPos,
                limit: args.data.limit,
                sessionLimit: args.data.sessionLimit,
                direct: args.data.direct,
                starting: args.data.starting,
                interval: args.data.interval,
                defaultCurrencyId: args.data.defaultCurrencyId,
                config: {
                  create: {},
                },
                spread: {
                  create: args.data.spread,
                },
                sessionCurrency: {
                  create: args.data.sessionCurrency,
                },
                sessionRate: {
                  create: args.data.sessionRate,
                },
                sessionMmkRate: {
                  create: sessionMmkRate,
                },
                graph: {
                  create: {
                    graphsId: args.data.graph,
                  },
                },
              },
              include: {
                spread: true,
                config: true,
                sessionCurrency: true,
                graph: true,
              },
            })
            return session
          } catch (e) {
            //console.log(e)
            new GraphQLError('Please Use different Name')
          }
        } else {
          return Promise.reject(
            new GraphQLError('Not allowed u Reached Max Sessions'),
          )
        }
      },
    })

    /**
     * Pause or resume a session.
     *
     * @param {int} id - The ID of the session to pause.
     * @returns {boolean} - The new pause state of the session.
     * @memberOf SessionMutation
     * @name pauseSession
     * @function
     */
    t.nonNull.boolean('pauseSession', {
      args: {
        id: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const config = await context.prisma.sessionConfig.findFirst({
          where: {
            sessionId: args.id,
          },
        })
        const value = await context.prisma.sessionConfig.update({
          data: {
            pause: !config.pause,
          },
          where: {
            sessionId: args.id,
          },
        })

        // send notification to each trader to tell them that the session has been paused
        context.pubsub.publish('PAUSE_SESSION', {
          data: value.pause,
          sessionId: args.id,
        })

        return value.pause
      },
    })

    /**
     * Close a session.
     *
     * @param {CloseSessionRate} data - The data for closing the session rates.
     * @param {int} id - The ID of the session to close.
     * @returns {SessionCloseRate | GraphQLError} - The closed session rates or an error if closing fails.
     * @memberOf SessionMutation
     * @name closeSession
     * @function
     */
    t.nonNull.field('closeSession', {
      type: 'SessionCloseRate',
      args: {
        data: nonNull(
          arg({
            type: 'CloseSessionRate',
          }),
        ),
        id: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        let sessionRate, sessionMmkRate
        try {
          // get the session config
          const config = await context.prisma.sessionConfig.findFirst({
            where: {
              sessionId: args.id,
            },
          })

          // get the spot close session rate and mmk close session rate from the input data
          const {
            spotCloseSesisonRate: spotCloseSesisonRates,
            mmkCloseSessionRate: mmkCloseSessionRates,
          } = args.data

          let valItem = null

          // test if the session has the market spot
          if (spotCloseSesisonRates) {
            const dataSpotToInsert = []

            // loop over the spot session rate
            spotCloseSesisonRates.map((spotCloseSessionRate) => {
              const { sessionCurrencyId: sessionCurrencyId, rate: spotRateId } =
                spotCloseSessionRate

              // insert each element inside the dataSpotToInsert
              dataSpotToInsert.push({
                sessionCurrencyId: sessionCurrencyId,
                rate: spotRateId,
                sessionId: args.id,
                state: config.closed ? 1 : 2,
              })
            })

            // insert data to session Rate
            sessionRate = await context.prisma.sessionRate.createMany({
              data: dataSpotToInsert,
            })

            // get all the current user that are in the spot market
            const users =
              await context.prisma.userTeamPrivilegeDetails.findMany({
                where: {
                  marketId: 1,
                  sessionId: args.id,
                },
              })

            let val = []

            if (users && config.closed) {
              users.map((user) => {
                spotCloseSesisonRates.map((spotCloseSessionRate) => {
                  val.push({
                    userTeamId: user.id,
                    buy: spotCloseSessionRate.rate,
                    sell: spotCloseSessionRate.rate,
                    sessionCurrencyId: spotCloseSessionRate.sessionCurrencyId,
                  })
                })
              })

              // insert data to user spotRate
              const newUserSpotRate = await context.prisma.spotRate.createMany({
                data: val,
              })

              // // update the user score of all the player inside the session
              // let queries = []
              // spotCloseSesisonRates.map((spotCloseSessionRate) => {
              //   queries.push(
              //     context.prisma.spotUserScore.updateMany({
              //       data: {
              //         avgBuy: spotCloseSessionRate.rate,
              //         avgSell: spotCloseSessionRate.rate,
              //         buyCount: 0,
              //         sellCount: 0,
              //       },
              //       where: {
              //         userTeamId: {
              //           in: users.map((user) => user.id),
              //         },
              //         sessionCurrencyId: spotCloseSessionRate.sessionCurrencyId,
              //       },
              //     }),
              //   )
              // })
            }
          }

          if (mmkCloseSessionRates) {
            const dataMmkToInsert = []
            const tenors = await context.prisma.tenor.findMany({
              orderBy: {
                tenor: 'asc',
              },
            })
            const periods = [...tenors]
            const first_tenor = tenors.shift()
            const last_tenor = tenors.pop()
            // loop over the mmk session rate
            mmkCloseSessionRates.map(async (mmkCloseSessionRate) => {
              const {
                currencyId: mmkCurrencyId,
                value_1,
                value_360,
              } = mmkCloseSessionRate

              dataMmkToInsert.push({
                currencyId: mmkCurrencyId,
                rate: value_1,
                sessionId: args.id,
                state: 1,
                tenorId: first_tenor.id,
                state: config.closed ? 1 : 2,
              })

              tenors.map((tenor, i) => {
                dataMmkToInsert.push({
                  currencyId: mmkCurrencyId,
                  rate:
                    dataMmkToInsert[i].rate *
                    (value_360 / last_tenor.tenor) *
                    tenor.tenor,
                  sessionId: args.id,
                  state: 1,
                  tenorId: tenor.id,
                  state: config.closed ? 1 : 2,
                })
              })

              dataMmkToInsert.push({
                currencyId: mmkCurrencyId,
                rate: value_360,
                sessionId: args.id,
                state: 1,
                tenorId: last_tenor.id,
                state: config.closed ? 1 : 2,
              })
            })

            // insert data to session Mmk Rate
            await context.prisma.sessionMmkRate.createMany({
              data: dataMmkToInsert,
            })

            const users =
              await context.prisma.userTeamPrivilegeDetails.findMany({
                where: {
                  marketId: 3,
                  sessionId: args.id,
                },
              })

            if (users && config.closed) {
              mmkCloseSessionRates.map(async (mmkCloseSessionRate) => {
                let val = []
                const lastSessionMmkRate =
                  await context.prisma.mmkLastSessionRate.findMany({
                    where: {
                      currencyId: mmkCloseSessionRate.currencyId,
                      sessionId: args.id,
                    },
                    orderBy: {
                      tenorId: 'asc',
                    },
                  })
                users.map((user) => {
                  periods.map((period, i) => {
                    val.push({
                      userTeamId: user.id,
                      loan: lastSessionMmkRate[i].rate,
                      deposit: lastSessionMmkRate[i].rate,
                      tenorId: period.id,
                      currencyId: mmkCloseSessionRate.currencyId,
                    })
                  })
                })

                // insert data to user spotRate
                const newUserMmkRate = await context.prisma.mmkRate.createMany({
                  data: val,
                })

                // context.pubsub.publish('MMK_BEST_MARKET', {
                //   data: [
                //     {
                //       sessionId: args.id,
                //       currencyId: mmkCloseSessionRate.currencyId,
                //     },
                //   ],
                // })
              })
            }
          }

          const value = await context.prisma.sessionConfig.update({
            data: {
              closed: !config.closed,
            },
            where: {
              sessionId: args.id,
            },
          })

          let spotValue, mmkValue

          // get the spot last session rate
          spotValue = await context.prisma.spotLastSessionRate.findMany({
            where: {
              sessionId: args.id,
            },
          })

          // get the spot last session rate
          mmkValue = await context.prisma.mmkLastSessionRate.findMany({
            where: {
              sessionId: args.id,
            },
          })

          // send notification to each trader to tell them that the session has been paused
          let data = {
            closed: value.closed,
            sessionRate: spotValue ? spotValue : [],
            sessionMmkRate: mmkValue ? mmkValue : [],
          }

          context.pubsub.publish('CLOSE_SESSION', {
            data: data,
            id: args.id,
          })

          return data
        } catch (e) {
          console.log('e', e)
          return new GraphQLError('something Wrong please try again')
        }
      },
    })
    /**
     * Load a session by ID.
     *
     * @returns {Session | null} - The loaded session or null if not found.
     * @memberOf SessionMutation
     * @name loadSessionById
     * @function
     */
    t.field('loadSessionById', {
      type: 'Session',
      resolve: async (_, args, context) => {
        const session = getSession(context)
        return context.prisma.session.findUnique({
          where: {
            id: session.id,
          },
        })
      },
    })
    /**
     * Check if a session is closed.
     *
     * @param {int} id - The ID of the session to check.
     * @returns {SessionConfig} - The session configuration indicating if the session is closed.
     * @memberOf SessionMutation
     * @name isClosedSession
     * @function
     */
    t.nonNull.field('isClosedSession', {
      type: 'SessionConfig',
      args: {
        id: nonNull(intArg()),
      },
      resolve: (_, args, context) => {
        return context.prisma.sessionConfig
          .findUnique({
            where: {
              sessionId: args.id,
            },
          })
          .sessionConfig()
      },
    })

    t.nonNull.field('deleteUserTeam', {
      type: 'UserTeam',
      args: {
        userTeamId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const userTeamId = args.userTeamId

        // delete the userTeam
        const userTeam = await context.prisma.userTeam.findUnique({
          where: {
            id: userTeamId,
          },
        })

        if (!userTeam) {
          return new GraphQLError('userTeam not found')
        }

        // check if the user had already played in the session

        // check if he is a spot player
        const hasSpotRate = await context.prisma.spotRate.findFirst({
          where: {
            userTeamId: userTeamId,
          },
        })

        if (hasSpotRate) {
          return new GraphQLError('user had already played in the session')
        }

        const hasSpotTransaction = await context.prisma.spotBlotter.findFirst({
          where: {
            OR: [{ senderId: userTeamId }, { recipientId: userTeamId }],
          },
        })

        if (hasSpotTransaction) {
          return new GraphQLError('user had already played in the session')
        }

        // check if he is a mmk player
        const hasMmkRate = await context.prisma.mmkRate.findFirst({
          where: {
            userTeamId: userTeamId,
          },
        })

        if (hasMmkRate) {
          return new GraphQLError('user had already played in the session')
        }

        const hasMmkTransaction = await context.prisma.mmkBlotter.findFirst({
          where: {
            OR: [{ senderId: userTeamId }, { recipientId: userTeamId }],
          },
        })

        if (hasMmkTransaction) {
          return new GraphQLError('user had already played in the session')
        }

        // check if the user is a fwd player
        const hasFwdRate = await context.prisma.fwdRate.findFirst({
          where: {
            userTeamId: userTeamId,
          },
        })

        if (hasFwdRate) {
          return new GraphQLError('user had already played in the session')
        }

        const hasFwdTransaction = await context.prisma.fwdBlotter.findFirst({
          where: {
            OR: [{ senderId: userTeamId }, { recipientId: userTeamId }],
          },
        })

        if (hasFwdTransaction) {
          return new GraphQLError('user had already played in the session')
        }

        //delete the userScore in everyMarket

        // delete the spot score for the user in the team
        await context.prisma.spotUserScore.deleteMany({
          where: {
            userTeamId: userTeamId,
          },
        })

        // delete the mmk score for the user in the team
        await context.prisma.mmkUserScore.deleteMany({
          where: {
            userTeamId: userTeamId,
          },
        })

        // delete the fwd score for the user in the team
        await context.prisma.fwdUserScore.deleteMany({
          where: {
            userTeamId: userTeamId,
          },
        })

        // delete the userTeam privilege
        await context.prisma.userTeamPrivilege.deleteMany({
          where: {
            userTeamId: userTeamId,
          },
        })

        // delete the userTeam
        await context.prisma.userTeam.delete({
          where: {
            id: userTeamId,
          },
        })

        return userTeam
      },
    })

    t.nonNull.field('deleteTeam', {
      type: 'Team',
      args: {
        sessionId: nonNull(intArg()),
        teamId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const teamId = args.teamId
        const sessionId = args.sessionId

        // verify if the team exist in the userTeam table
        const userTeam = await context.prisma.userTeam.findFirst({
          where: {
            teamId: teamId,
          },
        })

        if (userTeam) {
          return new GraphQLError('team has users and cant be deleted')
        }

        // if the team has no user then we could delete it from the team table

        // check if the team exist in the team table
        const team = await context.prisma.team.findUnique({
          where: {
            id: teamId,
          },
        })

        if (!team) {
          return new GraphQLError('team not found')
        }

        await context.prisma.team.delete({
          where: {
            id: teamId,
          },
        })

        return team
      },
    })

    //! this function can be optimized and generalized for other markets
    t.nonNull.field('autoGenerateTeam', {
      type: 'Boolean',
      args: {
        sessionId: nonNull(intArg()),
        nbrUser: nonNull(intArg()),
        nbrTeam: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        // get the current session information
        const session = await context.prisma.session.findUnique({
          where: {
            id: args.sessionId,
          },
        })

        // get the default team and delete the users from it
        const defaultTeam = await context.prisma.team.findUnique({
          where: {
            name_sessionId: {
              name: session.name,
              sessionId: session.id,
            },
          },
        })

        // check if the session has already teams or not
        const sessionHasTeam = await context.prisma.userTeamDetails.findFirst({
          where: {
            sessionId: args.sessionId,
            teamId: { not: defaultTeam.id },
          },
        })

        if (sessionHasTeam) {
          return new GraphQLError('cannot generate teams')
        }

        for (let i = 1; i <= args.nbrUser; i++) {
          let fullname = `Trader${('0' + i).slice(-2)}` // 'Trader01' to 'Trader20'
          let email = `t${fullname.slice(1)}@gmail.com`

          await context.prisma.user.upsert({
            where: { email: email },
            update: {}, // No update needed if the user already exists
            create: {
              fullname: fullname,
              email: email,
              pass: '12345678',
              phone: 669788086,
              role: true,
            },
          })
        }

        // create the teams included the default team
        await addTeams(args.sessionId, args.nbrTeam)

        // get the existing userTeamDetails
        const userTeamDetails = await context.prisma.userTeam.findMany({
          where: {
            AND: [
              { team: { sessionId: args.sessionId } },
              { team: { name: { not: session.name } } },
            ],
          },
        })

        // Get all user and team IDs
        let allUsers = await context.prisma.user.findMany({
          where: {
            fullname: { startsWith: 'Trader' },
            role: true,
            AND: {
              id: {
                notIn: userTeamDetails.map((v) => v.userId),
              },
            },
          },
          select: { id: true },
          take: args.nbrUser,
        })
        let allTeams = await context.prisma.team.findMany({
          where: {
            AND: [
              {
                sessionId: args.sessionId,
              },
              {
                name: {
                  not: session.name, // Exclude team name equal to session name
                },
              },
              {
                id: {
                  notIn: userTeamDetails.map((v) => v.teamId),
                },
              },
            ],
          },
          select: { id: true },
          take: args.nbrTeam,
        })

        // get the default session Team
        let defaultSessionTeam = await context.prisma.team.findUnique({
          where: {
            name_sessionId: {
              name: session.name,
              sessionId: session.id,
            },
          },
        })

        // Ensure we have enough teams for users or vice versa
        let minCount = Math.min(allUsers.length, allTeams.length)

        // Generate userTeam data
        let userTeamData = []

        for (let i = 0; i < minCount; i++) {
          if (defaultSessionTeam) {
            const existingUserTeam = await context.prisma.userTeam.findUnique({
              where: {
                userId_teamId: {
                  teamId: defaultSessionTeam.id,
                  userId: allUsers[i].id,
                },
              },
            })
            if (existingUserTeam) {
              const deletedUserTeam = await context.prisma.userTeam.delete({
                where: {
                  userId_teamId: {
                    teamId: defaultSessionTeam.id,
                    userId: allUsers[i].id,
                  },
                },
              })
              if (!deletedUserTeam) {
                return new GraphQLError('Error deleting userTeam')
              }
            }
          }

          userTeamData.push({
            userId: allUsers[i].id,
            teamId: allTeams[i].id,
            isLoggedIn: false,
            login: false,
            isBanned: false,
          })
        }

        // Insert userTeam data
        let userTeams = await context.prisma.userTeam.createMany({
          data: userTeamData,
        })

        // Get all userTeam IDs
        const userTeamIds = await context.prisma.userTeam.findMany({
          where: {
            team: {
              sessionId: args.sessionId,
            },
            NOT: {
              userTeamPrivilege: {
                some: {}, // Ensures there is no privilege associated
              },
            },
          },
          select: { id: true },
        })

        let userTeamPrivilegeData = []
        for (let userTeam of userTeamIds) {
          userTeamPrivilegeData.push(
            {
              marketId: SPOT_MARKET_ID,
              userTeamId: userTeam.id,
              isPlayer: true,
              canDirect: true,
              canNegotiate: true,
              canCorporate: true,
            },
            {
              marketId: MMK_MARKET_ID,
              userTeamId: userTeam.id,
              isPlayer: false,
              canDirect: false,
              canNegotiate: false,
              canCorporate: false,
            },
            {
              marketId: FWD_MARKET_ID,
              userTeamId: userTeam.id,
              isPlayer: false,
              canDirect: false,
              canNegotiate: false,
              canCorporate: false,
            },
          )
        }

        // Insert userTeamPrivilege data
        await context.prisma.userTeamPrivilege.createMany({
          data: userTeamPrivilegeData,
        })

        // Get all userTeam entries for the session
        userTeams = await context.prisma.userTeamDetails.findMany({
          where: {
            sessionId: args.sessionId,
          },
        })

        for (let userTeam of userTeams) {
          // init userTeam Score
          await initGame({
            prisma: context.prisma,
            markets: [{ id: SPOT_MARKET_ID }],
            userTeamId: userTeam.id,
            sessionId: args.sessionId,
          })
        }

        return true
      },
    })

    // function that delete a session
    t.nonNull.field('deleteSession', {
      type: 'Session',
      args: {
        sessionId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        // get the adminId
        const adminId = getUserId(context)

        // check if the userId is a superUser
        const isSuperUser = await context.prisma.superUser.findFirst({
          where: {
            adminId: adminId,
          },
        })

        // check if the userId is the session owner
        const isSessionOwner = await context.prisma.adminSession.findUnique({
          where: {
            adminId_sessionId: {
              adminId: adminId,
              sessionId: args.sessionId,
            },
          },
        })

        if (isSuperUser || isSessionOwner) {
          // first check if no user is inside a session
          const userInsideSession =
            await context.prisma.userTeamDetails.findMany({
              where: {
                sessionId: args.sessionId,
                login: true,
              },
            })

          if (userInsideSession.length > 0) {
            return new GraphQLError('there are users inside the session')
          }

          // if no user found, delete the session
          const deletedSession = await context.prisma.session.delete({
            where: {
              id: args.sessionId,
            },
          })

          if (!deletedSession) {
            return new GraphQLError('Error deleting session')
          }

          return deletedSession
        } else {
          return new GraphQLError(
            'You dont have privileges to delete a session',
          )
        }
      },
    })
  },
})

// Begin Change
/**
 * Validate if the user has enough sessions to create a new one.
 * @param {Context} context - The GraphQL context object.
 * @returns {Promise<SessionValidation|GraphQLError>} - The validation result, or a GraphQLError if the user has no sessions left.
 * @function
 */
async function customSessionValidation(context) {
  // get the userId
  const adminId = getUserId(context)

  // Check if the user is an admin
  const isAdmin = await context.prisma.admin.findFirst({
    where: {
      id: adminId,
    },
    select: {
      maxSession: true,
    },
  })

  const isSuperUser = await context.prisma.superUser.findFirst({
    where: {
      adminId: adminId,
    },
    select: {
      maxSession: true,
    },
  })

  const adminSessionCount = await context.prisma.adminSession.count({
    where: {
      adminId: adminId,
      // type: true,
    },
  })

  // check if the admin is a super user
  if (isSuperUser) {
    if (adminSessionCount < isSuperUser.maxSession) {
      // return { adminId: adminId, type: true }
      return { adminId: adminId }
    }
  }

  // check if the admin is an admin that has permission to create
  if (isAdmin) {
    if (adminSessionCount < isAdmin.maxSession) {
      // return { adminId: adminId, type: true }
      return { adminId: adminId }
    }
  }

  return new GraphQLError('you consume all your sessions')
}
// End Change

module.exports = {
  Query,
  Mutation,
}
