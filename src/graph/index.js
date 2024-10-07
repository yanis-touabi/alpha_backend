const {
  inputObjectType,
  extendType,
  nonNull,
  arg,
  intArg,
  floatArg,
} = require('nexus')
const { combineAndUpdateLists } = require('../utils/types')
const dayjs = require('dayjs')
var utc = require('dayjs/plugin/utc')
var timezone = require('dayjs/plugin/timezone')
dayjs.extend(utc)
dayjs.extend(timezone)
dayjs.tz.setDefault('Africa/Algiers')

const { getUserId, getTokenData } = require('../auth/jwt')
const { GraphQLError } = require('graphql')
// const { generator } = require('series-generator')
const Mutation = extendType({
  type: 'Mutation',
  definition(t) {
    t.nonNull.int('addCheckPoint', {
      type: 'CustomCount',
      args: {
        id: nonNull(intArg()),
        value: floatArg(),
        date: arg({
          type: 'DateTime',
        }),
      },
      resolve: async (_, args, context) => {
        const graph = await context.prisma.graph.findUnique({
          where: {
            id: args.id,
          },
        })
        const data = await context.prisma.session.findUnique({
          where: {
            id: graph.sessionId,
          },
          select: {
            starting: true,
          },
        })
        var start = await context.sqlite.alfaGraph.findFirst({
          where: {
            idGraph: graph.graphsId,
          },
          orderBy: {
            id: 'asc',
          },
        })
        // console.log(args.date)
        if (!start) {
          return new GraphQLError('somthing wrong')
        }
        start = dayjs(start.dateIndex)
        var sessiondate = dayjs(data.starting).startOf('d')
        sessiondate = sessiondate.diff(start, 'd') + 1
        var val = dayjs(args.date).subtract(sessiondate, 'd').format()
        var prev = dayjs(args.date)
          .subtract(sessiondate, 'd')
          .subtract(5, 'minute')
          .format()
        var aftert = dayjs(args.date)
          .subtract(sessiondate, 'd')
          .add(1, 'minute')
          .format()
        var after = dayjs(args.date)
          .subtract(sessiondate, 'd')
          .add(6, 'minute')
          .format()
        let values = await context.sqlite.alfaGraph.findMany({
          where: {
            idGraph: graph.graphsId,
            dateIndex: {
              lte: after,
              gte: prev,
            },
          },
          orderBy: {
            id: 'asc',
          },
        })

        // console.log(values.length,prev,after)
        // return new GraphQLError("somthing wrong")

        let dataGraph = []
        let first = values.shift()
        let middle = args.value
        let last = values.pop()

        let left = 0
        let right = 0
        values.map((v) => {
          if (dayjs(val).diff(dayjs(v.dateIndex)) > 0) {
            left += 1
          } else if (dayjs(aftert).diff(dayjs(v.dateIndex)) > 0) {
            //
          } else {
            right += 1
          }
        })
        if (left > 0) {
          left = (middle - first.value) / left
        }
        if (right) {
          right = (last.value - middle) / right
        }
        let randomValue = first.value + left
        let value = -1
        values.map((v) => {
          if (dayjs(val).diff(dayjs(v.dateIndex)) > 0) {
            dataGraph.push({
              date: v.dateIndex,
              value: randomValue,
              graphId: args.id,
              gid: v.id,
            })
            value = {
              date: v.dateIndex,
              value: randomValue,
              graphId: args.id,
              gid: v.id,
            }
            randomValue += left
          } else if (dayjs(aftert).diff(dayjs(v.dateIndex)) > 0) {
            if (value == -1) {
              value = {
                date: v.dateIndex,
                value: args.value,
                graphId: args.id,
                gid: v.id,
              }
            }
            dataGraph.push({
              date: v.dateIndex,
              value: args.value,
              index: true,
              graphId: args.id,
              gid: v.id,
            })
          } else {
            dataGraph.push({
              date: v.dateIndex,
              value: randomValue,
              graphId: args.id,
              gid: v.id,
            })
            randomValue += right
          }
        })

        // console.log(values.length)
        // let dataGraph = []
        // let first = values.shift()
        // let last = args.value
        // let diff = values.length

        // let variance = 0.001

        // console.log(generator)
        // const seriesGen = generator(first.value,last,variance)

        // const seriesData = seriesGen(diff)
        // values.map((v,i) => {
        //   if (dayjs(val).diff(dayjs(v.dateIndex)) > 0) {
        //     dataGraph.push({
        //       date: v.dateIndex,
        //       value: seriesData[i],
        //       graphId: args.id,
        //       gid: v.id
        //     })
        //   }
        //   else {
        //     dataGraph.push({
        //       date: v.dateIndex,
        //       value: seriesData[i],
        //       index: true,
        //       graphId: args.id,
        //       gid: v.id
        //     })
        //   }
        // })
        // console.log(args.value)
        //console.log(values.length, prev, after);
        const xdata = await context.prisma.graphCheckPoint.createMany({
          data: dataGraph,
        })
        if (value != -1) {
          context.prisma.fullCheckPoint
            .create({
              data: value,
            })
            .then((data) => {
              // console.log(data)
            })
        }
        if (dataGraph.length == 0) {
          return new GraphQLError('no available data')
        }
        // console.log(dataGraph)
        if (xdata.count > 0) {
          let custom = dataGraph.map((v) => {
            if (v.index) {
              if (val == null) {
                val = v
                return {
                  id: v.gid,
                  dateIndex: dayjs(v.date).add(sessiondate, 'd').format(),
                  value: v.value,
                  graphId: v.graphId,
                }
              }
              return {
                id: v.gid,
                dateIndex: dayjs(v.date).add(sessiondate, 'd').format(),
                value: v.value,
                graphId: v.graphId,
                isFinal: true,
              }
            } else {
              val = null
              return {
                id: v.gid,
                dateIndex: dayjs(v.date).add(sessiondate, 'd').format(),
                value: v.value,
                graphId: v.graphId,
              }
            }
          })
          context.pubsub.publish('allgraph', {
            data: custom,
            sid: graph.sessionId,
          })
        }

        return xdata
      },
    })

    t.nonNull.field('createGraph', {
      type: 'Graph',
      args: {
        sid: nonNull(intArg()),
        gid: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const graph = await context.prisma.graph.create({
          data: {
            sessionId: args.sid,
            graphsId: args.gid,
          },
        })
        await context.pubsub.publish('GRAPH', {
          data: graph,
        })
        return graph
      },
    })

    t.nonNull.field('removeGraph', {
      type: 'Graph',
      args: {
        id: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        return context.prisma.graph.delete({
          where: {
            id: args.id,
          },
        })
      },
    })
  },
})

const Query = extendType({
  type: 'Query',
  definition(t) {
    t.nonNull.list.nonNull.field('graphBySessionId', {
      type: 'Graph',
      args: {
        id: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const response = await context.prisma.graph.findMany({
          where: {
            sessionId: args.id,
          },
          include: {
            graphs: true,
          },
        })
        const data = []
        response.map((v, i) => {
          data.push({
            sessionId: v.sessionId,
            id: v.id,
            graphsId: v.graphs.id,
            title: v.graphs.title,
          })
        })
        return data
      },
    })

    t.nonNull.list.nonNull.field('alfaGraphs', {
      type: 'Graphs',
      resolve: (_, args, context) => {
        return context.prisma.graphs.findMany()
      },
    })

    t.nonNull.field('intervalGraph', {
      type: 'MinMax',
      args: {
        id: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const value = await context.sqlite.alfaGraph.aggregate({
          where: {
            idGraph: args.id,
          },
          _max: {
            value: true,
          },
          _min: {
            value: true,
          },
        })
        //console.log(value)
        return {
          max: value._max.value,
          min: value._min.value,
        }
      },
    })

    t.nonNull.list.nonNull.field('graphsById', {
      type: 'GraphCheckPoint',
      args: {
        id: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const graph = await context.prisma.graph.findUnique({
          where: {
            id: args.id,
          },
        })

        const data = await context.prisma.session.findUnique({
          where: {
            id: graph.sessionId,
          },
        })

        var start = await context.sqlite.alfaGraph.findFirst({
          where: {
            idGraph: graph.graphsId,
          },
          orderBy: {
            id: 'asc',
          },
        })

        let value = await context.prisma.fullCheckPoint.findMany({
          where: {
            graphId: args.id,
          },
        })
        // console.log(value)
        start = dayjs(start.dateIndex)
        var sessiondate = dayjs(data.starting)
        sessiondate = sessiondate.diff(start, 'd')
        value = value.map((v) => ({
          ...v,
          date: dayjs(v.date).add(sessiondate, 'd').format(),
        }))
        value = value.sort((v1, v2) => dayjs(v1.date).diff(dayjs(v2.date)))

        return value
      },
    })

    t.nonNull.list.nonNull.field('graphById', {
      type: 'GraphData',
      args: {
        id: nonNull(intArg()),
        gid: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        if (args.id == 0) {
          return []
        }
        try {
          const userId = getUserId(context)
          const data = await context.prisma.userTeamDetails.findUnique({
            where: {
              id: userId,
            },
          })
          var start = await context.sqlite.alfaGraph.findFirst({
            where: {
              idGraph: args.id,
            },
            orderBy: {
              id: 'asc',
            },
          })
          if (!start) {
            throw 'Problem'
          }
          //
          start = dayjs(start.dateIndex)
          var sessiondate = dayjs(data.starting)
          sessiondate = sessiondate.diff(start, 'd')
          var vall = dayjs().subtract(sessiondate, 'd').format()
          let values = await context.sqlite.alfaGraph.findMany({
            where: {
              idGraph: args.id,
              dateIndex: {
                lte: vall,
              },
            },
          })

          let custom = await context.prisma.graphCheckPoint.findMany({
            where: {
              graphId: args.gid,
              date: {
                lte: vall,
              },
            },
            orderBy: {
              id: 'asc',
            },
          })
          let val = null
          custom = custom.map((v) => {
            if (v.index) {
              if (val == null) {
                val = v
                return {
                  id: v.gid,
                  dateIndex: v.date,
                  value: v.value,
                  graphId: v.graphId,
                }
              }
              return {
                id: v.gid,
                dateIndex: v.date,
                value: v.value,
                graphId: v.graphId,
                isFinal: true,
              }
            } else {
              val = null
              return {
                id: v.gid,
                dateIndex: v.date,
                value: v.value,
                graphId: v.graphId,
              }
            }
          })

          //
          // TO REVIEW FOR MORE OPTIMISATION
          const itemVal = []
          // let items = values
          let items = combineAndUpdateLists(values, custom)
          // console.log(values.length)
          // console.log(items[items.length - 1])
          items = items.filter((v) => !isNaN(Number(v.id)))
          // console.log(items[items.length - 1])
          // console.log(custom[0],items.filter((v => custom[0].i)))
          // items = items.sort(((v1, v2) => dayjs(v1.dateIndex).unix() - dayjs(v2.dateIndex).unix()))

          items.map((v, i) => {
            itemVal.push({
              ...v,
              dateIndex: dayjs.utc(v.dateIndex).add(sessiondate, 'd').format(),
            })
          })
          return itemVal
        } catch (e) {
          // console.log(e)
          return []
        }
      },
    })

    // USED_GRAPHS
    t.nonNull.list.nonNull.field('graphByIdUpdate', {
      type: 'GraphData',
      args: {
        id: nonNull(intArg()),
        gid: nonNull(intArg()),
        skip: nonNull(intArg()),
        take: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        if (args.id == 0) {
          return []
        }
        try {
          const userId = getUserId(context)
          const data = await context.prisma.userSession.findUnique({
            where: {
              id: userId,
            },
            select: {
              session: {
                select: {
                  starting: true,
                },
              },
            },
          })

          var start = await context.sqlite.alfaGraph.findFirst({
            where: {
              idGraph: args.id,
            },
            orderBy: {
              id: 'asc',
            },
          })

          if (!start) {
            throw 'Problem'
          }
          // console.log(context.time.format())
          start = dayjs(start.dateIndex)
          var sessiondate = dayjs(data.session.starting)
          sessiondate = sessiondate.diff(start, 'd')

          let values = await context.sqlite.alfaGraph.findMany({
            where: {
              idGraph: args.id,
              dateIndex: {
                lte: context.time.subtract(sessiondate, 'd').format(),
              },
            },
            skip: args.skip,
            take: args.take,
            orderBy: {
              id: 'desc',
            },
          })
          let custom = await context.prisma.graphCheckPoint.findMany({
            where: {
              graphId: args.gid,
              gid: {
                lte: values.length > 0 ? values[0].id : 0,
              },
            },
            orderBy: {
              id: 'asc',
            },
          })
          let val = null
          custom = custom.map((v) => {
            if (v.index) {
              if (val == null) {
                val = v
                return {
                  id: v.gid,
                  dateIndex: v.date,
                  value: v.value,
                  graphId: v.graphId,
                }
              }
              return {
                id: v.gid,
                dateIndex: v.date,
                value: v.value,
                graphId: v.graphId,
                isFinal: true,
              }
            } else {
              val = null
              return {
                id: v.gid,
                dateIndex: v.date,
                value: v.value,
                graphId: v.graphId,
              }
            }
          })

          // TO REVIEW FOR MORE OPTIMISATION

          // let items = values
          let items = combineAndUpdateLists(values, custom)
          // console.log(values.length)
          // console.log(items[items.length - 1])
          items = items.filter((v) => !isNaN(Number(v.id)))
          // console.log(items[items.length - 1])
          // console.log(custom[0],items.filter((v => custom[0].i)))
          // items = items.sort(((v1, v2) => dayjs(v1.dateIndex).unix() - dayjs(v2.dateIndex).unix()))

          const itemVal = items.map((v, i) => {
            return {
              ...v,
              dateIndex: dayjs.utc(v.dateIndex).add(sessiondate, 'd').format(),
            }
          })

          // return itemVal
          return itemVal
        } catch (e) {
          // console.log(e)
          return []
        }
      },
    })

    t.nonNull.list.nonNull.field('loadGraphNewValues', {
      type: 'GraphData',
      args: {
        id: nonNull(intArg()),
        gid: nonNull(intArg()),
        skip: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        if (args.id == 0) {
          return []
        }
        try {
          const userId = getUserId(context)
          const data = await context.prisma.userTeamDetails.findUnique({
            where: {
              id: userId,
            },
          })

          var start = await context.sqlite.alfaGraph.findFirst({
            where: {
              idGraph: args.id,
            },
            orderBy: {
              id: 'asc',
            },
          })

          if (!start) {
            throw 'Problem'
          }

          start = dayjs(start.dateIndex)
          var sessiondate = dayjs(data.starting)
          sessiondate = sessiondate.diff(start, 'd')

          let values = await context.sqlite.alfaGraph.findMany({
            where: {
              idGraph: args.id,
              dateIndex: {
                lte: dayjs().subtract(sessiondate, 'd').format(),
              },
            },
            orderBy: {
              id: 'asc',
            },
            skip: args.skip,
          })
          // return []
          let custom = await context.prisma.graphCheckPoint.findMany({
            where: {
              graphId: args.gid,
              gid: {
                in: values.map((v) => v.id),
              },
            },
            orderBy: {
              id: 'asc',
            },
          })
          let val = null
          custom = custom.map((v) => {
            if (v.index) {
              if (val == null) {
                val = v
                return {
                  id: v.gid,
                  dateIndex: v.date,
                  value: v.value,
                  graphId: v.graphId,
                }
              }
              return {
                id: v.gid,
                dateIndex: v.date,
                value: v.value,
                graphId: v.graphId,
                isFinal: true,
              }
            } else {
              val = null
              return {
                id: v.gid,
                dateIndex: v.date,
                value: v.value,
                graphId: v.graphId,
              }
            }
          })

          // TO REVIEW FOR MORE OPTIMISATION
          const itemVal = []
          // let items = values
          let items = combineAndUpdateLists(values, custom)
          // console.log(values.length)
          // console.log(items[items.length - 1])
          items = items.filter((v) => !isNaN(Number(v.id)))
          // console.log(items[items.length - 1])
          // console.log(custom[0],items.filter((v => custom[0].i)))
          // items = items.sort(((v1, v2) => dayjs(v1.dateIndex).unix() - dayjs(v2.dateIndex).unix()))

          items.map((v, i) => {
            itemVal.push({
              ...v,
              dateIndex: dayjs.utc(v.dateIndex).add(sessiondate, 'd').format(),
            })
          })

          return itemVal
        } catch (e) {
          return []
        }
      },
    })

    //END_USED_GRAPHS
    t.nonNull.list.nonNull.field('graphByIdFinal', {
      type: 'GraphData',
      args: {
        id: nonNull(intArg()),
        sid: nonNull(intArg()),
        gid: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        if (args.id == 0) {
          return []
        }
        try {
          const data = await context.prisma.session.findUnique({
            where: {
              id: args.sid,
            },
            select: {
              starting: true,
            },
          })
          var start = await context.sqlite.alfaGraph.findFirst({
            where: {
              idGraph: args.id,
            },
            orderBy: {
              id: 'asc',
            },
          })
          if (!start) {
            throw 'Problem'
          }
          start = dayjs(start.dateIndex)
          var sessiondate = dayjs(data.starting)
          sessiondate = sessiondate.diff(start, 'd')

          let values = await context.sqlite.alfaGraph.findMany({
            where: {
              idGraph: args.id,
            },
            orderBy: {
              id: 'asc',
            },
          })

          let custom = await context.prisma.graphCheckPoint.findMany({
            where: {
              graphId: args.gid,
            },
            orderBy: {
              id: 'asc',
            },
          })
          let val = null
          custom = custom.map((v) => {
            if (v.index) {
              if (val == null) {
                val = v
                return {
                  id: v.gid,
                  dateIndex: v.date,
                  value: v.value,
                  graphId: v.graphId,
                }
              }
              return {
                id: v.gid,
                dateIndex: v.date,
                value: v.value,
                graphId: v.graphId,
                isFinal: true,
              }
            } else {
              val = null
              return {
                id: v.gid,
                dateIndex: v.date,
                value: v.value,
                graphId: v.graphId,
              }
            }
          })

          // TO REVIEW FOR MORE OPTIMISATION
          const itemVal = []
          // let items = values
          let items = combineAndUpdateLists(values, custom)
          // console.log(values.length)
          // console.log(items[items.length - 1])
          items = items.filter((v) => !isNaN(Number(v.id)))
          // console.log(items[items.length - 1])
          // console.log(custom[0],items.filter((v => custom[0].i)))
          // items = items.sort(((v1, v2) => dayjs(v1.dateIndex).unix() - dayjs(v2.dateIndex).unix()))

          items.map((v, i) => {
            itemVal.push({
              ...v,
              dateIndex: dayjs.utc(v.dateIndex).add(sessiondate, 'd').format(),
            })
          })
          return itemVal
        } catch (e) {
          return []
        }
      },
    })
  },
})
// const GraphCreateInput = inputObjectType({
//   name: 'GraphCreateInput',
//   definition(t) {
//     t.int('sessionId')
//     t.string('title')
//     t.field('url', { type: 'Upload' })
//     t.boolean('generate', { default: false })
//   },
// })

module.exports = { Mutation, Query }
