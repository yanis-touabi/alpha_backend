const { extendType, nonNull, intArg, arg } = require('nexus')
const { getSession, getUserTeamId } = require('../utils')
const { GraphQLError } = require('graphql')
const { getUserId } = require('../auth/jwt')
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
