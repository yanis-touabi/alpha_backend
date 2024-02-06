const {
  inputObjectType,
  extendType,
  intArg,
  booleanArg,
  nonNull,
  arg,
  list,
} = require("nexus");
const { prisma } = require("../../context.js");
const { GraphQLError } = require("graphql");
const { getSession, getUserSessionId } = require("../../utils/index.js");

const TableFieldsInput = inputObjectType({
  name: "TableFieldsInput",
  definition(t) {
    t.nonNull.boolean("isDeposit");
    t.nonNull.boolean("isLoan");
    t.nonNull.boolean("isSpot");
    t.nonNull.int("id");
  },
});

/**
 * @namespace HedgedQuery
 */

HedgedQuery = extendType({
  type: "Query",
  definition(t) {
    /**
     * Represents the loadBlotterForwardHedged field in GraphQL.
     *
     * @typedef {object} LoadBlotterForwardHedgedField
     * @returns {Array.<BlotterForward>} - List of BlotterForwardHedged records.
     * @memberOf HedgedQuery
     * @name loadBlotterForwardHedged
     * @function
     */
    t.list.field("loadBlotterForwardHedged", {
      type: "BlotterForward",
      resolve: async (_, args, context) => {
        // get the userSeesionId of the user
        const userSessionId = getUserSessionId(context);
        if (!userSessionId) {
          return new GraphQLError("invalid Token");
        }

        const loadBlotterForward = await context.prisma.BlotterForward.findMany(
          {
            where: {
              OR: [
                { senderId: userSessionId },
                {
                  recipientId: userSessionId,
                },
              ],
              isHedged: false,
            },
            orderBy: {
              transactionId: "desc",
            },
          }
        );

        return loadBlotterForward;
      },
    });

    t.field("bestSpotRate", {
      type: "SpotRate",
      args: {
        currencyId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        // get the userSeesionId of the user
        const userSessionId = getUserSessionId(context);
        if (!userSessionId) {
          return new GraphQLError("invalid Token");
        }

        // query the best spot rate from the database
        const bestSpotRate = await context.prisma.BestMarketRate.findFirst({
          where: {
            currencyId: args.currencyId,
            userSessionId: userSessionId,
          },
        });

        return bestSpotRate;
      },
    });

    t.list.field("loadBestMmkTransactions", {
      type: "BestMmkRatesView",
      args: {
        currencyId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        const session = getSession(context);
        if (!session) {
          return new GraphQLError("invalid Token");
        }
        return context.prisma.BestMmkRatesView.findMany({
          where: {
            sessionId: session.id,
            currencyId: args.currencyId,
          },
        });
      },
    });
  },
});

/**
 * @namespace HedgedMutation
 */

const HedgedMutation = extendType({
  type: "Mutation",
  definition(t) {
    /**
     * Hedge the value of a transaction based on market rates.
     * @param {int} args.transactionId - The ID of the transaction to hedge.
     * @returns {Hedged} The newly created hedged transaction.
     * @memberOf HedgedMutation
     * @name HedgeValue
     * @function
     */

    t.list.field("hedgeValue", {
      type: "Hedged",
      args: {
        data: arg({ type: list(TableFieldsInput) }),
      },
      resolve: async (_, args, context) => {
        // Accessing the list of 'data' parameters
        const ids = []
        args.data.map((v) => {
          ids.push(v.id)
        })

        const blotter = await context.prisma.blotterForward.findMany({
          where: {
            transactionId: {
              in: ids
            }
          }
        })

        const fairValue = await context.prisma.fairValue.findFirst({
          where: {
            currencyId: blotter[0].currencyId,
            sessionId: blotter[0].sessionId
          }
        })
        const toUpdate = []
        const toCreate = []
        blotter.map((v) => {
          let type = v.transactionType;
          let value = {
            transactionId: v.transactionId
          }
          let item = args.data.find((val) => v.transactionId == val.id);
          if (!v.isHedged) {
            if (type) {
              if (!v.isSpot && item.isSpot) {
                value.bestMarketId = fairValue.spotAskId
              }
              if (!v.isDeposit && item.isDeposit) {
                value.bestmmkUserRateDepositId = fairValue.defDepoId
              }
              if (!v.isLoan && item.isLoan) {
                value.bestmmkUserRateLoanId = fairValue.cvLoanId
              }
            }
            else {
              if (!v.isSpot && item.isSpot) {
                value.bestMarketId = fairValue.spotBidId
              }
              if (!v.isDeposit && item.isDeposit) {
                value.bestmmkUserRateDepositId = fairValue.cvDepoId
              }
              if (!v.isLoan && item.isLoan) {
                value.bestmmkUserRateLoanId = fairValue.defLoanId
              }
            }
            if (Object.keys(value).length > 1)
              if (v.hedgedId) {
                toUpdate.push({
                  id: v.hedgedId,
                  ...value
                })
              }
              else {
                toCreate.push(value)
              }
          }
        })

        const promises = toUpdate.map((v, i) => {
          let id = v.id
          delete v.id
          return context.prisma.hedged.update({
            where: {
              id: id
            },
            data: v
          })
        })
        await context.prisma.hedged.createMany({
          data: toCreate
        })
        await Promise.all(promises)
        return [];
      },
    });
    t.list.field("hedgeValueOld", {
      type: "Hedged",
      args: {
        data: arg({ type: list(TableFieldsInput) }),
      },
      resolve: async (_, args, context) => {
        const session = getSession(context);
        // Accessing the list of 'data' parameters
        const inputDataList = args.data;
        const listHedged = [];

        // Loop through the list and log values
        for (const inputData of inputDataList) {
          // check if the market is not already hedged
          const blotterForward = await prisma.BlotterForward.findFirst({
            where: {
              AND: [
                {
                  transactionId: inputData.transactionId,
                },
                {
                  isHedged: {
                    not: true,
                  },
                },
              ],
            },
          });

          // send an error message if the blotter doesn't exist
          if (!blotterForward) {
            // Return a new GraphQLError to create a GraphQL error
            return new GraphQLError(
              "BlotterForward element with the id " +
              inputData.transactionId +
              " not found or is already hedged"
            );
          }

          // fetch the transaction
          const transaction = await prisma.spotTransaction.findUnique({
            where: {
              id: inputData.transactionId,
            },
            include: {
              sessionRate: {
                include: {
                  currency: true, // Include the currency information
                },
              },
            },
          });

          if (!transaction) {
            // Return a new GraphQLError to create a GraphQL error
            return new GraphQLError(
              "Transaction element with the id " +
              inputData.transactionId +
              " not found"
            );
          }

          // initializing our variables
          type = transaction.type;
          currencyId = transaction.sessionRate.currencyId;
          tenorId = inputData.tenorId;
          let bestMarket;
          let bestFwdRateDeposit;
          let bestFwdRateLoan;

          if (inputData.spotBestMarketRate) {
            bestMarket = await context.prisma.BestMarketRate.findFirst({
              where: {
                type: type ? 1 : 0,
                currencyId: currencyId,
              },
            });
          }

          // check if the deposit is provided
          if (inputData.deposit) {
            bestFwdRateDeposit = await context.prisma.BestMmkRatesView.findFirst(
              {
                where: {
                  type: type,
                  currencyId: currencyId,
                  tenorId: tenorId,
                },
                orderBy: {
                  id: "desc",
                },
              }
            );
          }

          // check if the loan is provided
          if (inputData.loan) {
            bestFwdRateLoan = await context.prisma.BestMmkRatesView.findFirst({
              where: {
                type: type,
                currencyId: currencyId,
                tenorId: tenorId,
              },
              orderBy: {
                id: "desc",
              },
            });
          }

          // creating the hedged value
          const createdHedged = await prisma.Hedged.create({
            data: {
              mmkUserRateDepositId: bestFwdRateDeposit
                ? bestFwdRateDeposit.id
                : null,
              mmkUserRateLoanId: bestFwdRateLoan ? bestFwdRateLoan.id : null,
              transactionId: inputData.transactionId,
              bestMarketId: bestMarket ? bestMarket.id : null,
            },
          });

          // Publish a message to the "FWD_RATES_ADDED" channel
          context.pubsub.publish("HEDGED", {
            createdHedged,
            sessionId: session.id,
          });

          listHedged.push(createdHedged);
        }

        return listHedged;
      },
    });
  },
});

module.exports = {
  HedgedQuery,
  HedgedMutation,
};
