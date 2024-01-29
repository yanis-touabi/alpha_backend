const {
  mutationType,
  intArg,
  floatArg,
  booleanArg,
  extendType,
  queryType,
  nonNull,
} = require("nexus");
const { prisma } = require("../../../context.js");
const { getUserSessionId, getSession } = require("../../../utils/index.js");
const { GraphQLError } = require("graphql");

/**
 * @namespace DirectMmkQuery
 */

const DirectMmkQuery = extendType({
  type: "Query",
  definition(t) {
    /**
     * Retrieves a list of completed Direct Mmk transactions for a specific user.
     * @param {object} args - The input arguments for the query.
     * @param {boolean} args.transactionType - The type of transaction to filter (optional).
     * @returns {BlotterMmk[]} List of completed Direct Mmk transactions.
     * @throws {GraphQLError} Throws an error if the user session is invalid.
     * @memberOf DirectMmkQuery
     * @name loadUserDirectMmk
     * @function
     */
    t.list.field("loadUserDirectMmk", {
      type: "BlotterMmk",
      args: {
        transactionType: nonNull(booleanArg()),
      },
      resolve: async (_, args, context) => {
        // get the userSeesionId of the user
        const userSessionId = getUserSessionId(context);
        if (!userSessionId) {
          return new GraphQLError("invalid Token");
        }
        let loadDirectBlotterMmk;

        if (args.transactionType == null) {
          loadDirectBlotterMmk = await context.prisma.BlotterMmk.findMany({
            where: {
              OR: [
                {
                  senderId: userSessionId,
                },
                {
                  recipientId: userSessionId,
                },
              ],
              method: "DIRECT",
            },
          });
        } else if (args.transactionType) {
          loadDirectBlotterMmk = context.prisma.BlotterMmk.findMany({
            where: {
              AND: [
                {
                  recipientId: userSessionId,
                },
                {
                  finished: true,
                },
              ],
              method: "DIRECT",
            },
          });
        } else {
          loadDirectBlotterMmk = context.prisma.BlotterMmk.findMany({
            where: {
              AND: [
                {
                  senderId: userSessionId,
                },
                {
                  finished: true,
                },
              ],
              method: "DIRECT",
            },
          });
        }

        return loadDirectBlotterMmk;
      },
    });
  },
});

/**
 * @namespace MmkMutation
 */

const MmkMutation = extendType({
  type: "Mutation",
  definition(t) {
    /**
     * Add an MMK transaction.
     * @param {float} args.ask - The ask price for the MMK transaction.
     * @param {float} args.bid - The bid price for the MMK transaction.
     * @param {int} args.tenorId - The ID of the tenor.
     * @param {int} args.currencyId - The ID of the currency.
     * @returns {object} - The created MMK transaction.
     * @memberOf MmkMutation
     * @name addMmkTransaction
     * @function
     */
    t.field("addMmkTransaction", {
      type: "MmkTransaction",
      args: {
        ask: nonNull(floatArg()),
        bid: nonNull(floatArg()),
        tenorId: nonNull(intArg()),
        currencyId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        sessionId = getSession(context).id;
        // Create the MmkTransaction record using Prisma
        const mmkTransaction = await context.prisma.mmkTransaction.create({
          data: {
            ask: args.ask,
            bid: args.bid,
            tenorId: args.tenorId,
            currencyId: args.currencyId,
            sessionId: sessionId,
          },
        });

        // Publish a message to the "FAIR_VALUE_ADDED" channel
        context.pubsub.publish("MMK_TRANSACTION_ADDED", {
          mmkTransactionAdded: mmkTransaction,
        });

        return mmkTransaction;
      },
    });

    /**
     * Add a direct MMK transaction.
     * @param {float} args.amount - The amount for the direct MMK transaction.
     * @param {boolean} args.type - The type of the transaction (true for sell, false for buy).
     * @param {int} args.mmkUserRateId - The ID of the user rate.
     * @returns {object} - The created direct MMK transaction.
     * @memberOf MmkMutation
     * @name addMmkDirectTransaction
     * @function
     */
    t.field("addMmkDirectTransaction", {
      type: "BlotterMmk",
      args: {
        type: nonNull(booleanArg()),
        mmkUserRateId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        // fetch the recipient id
        const recipientId = parseInt(getUserSessionId(context), 10);
        // get the session id from userData in the context

        // Fetch the SessionRate associated with the sessionCurrencyId
        const sessionRate = await context.prisma.sessionMmkRate.findFirst({
          where: {
            currencyId: args.currencyId,
            tenorId: args.tenorId
          },
        });

        if (!sessionRate) {
          // Return a new GraphQLError to create a GraphQL error
          return new GraphQLError("SessionRate element not found");
        }

        // Create a new Transaction
        const transaction = await context.prisma.MTransaction.create({
          data: {
            type: args.type,
            sessionMmkRateId: sessionRate.id, // Use the sessionRateId obtained from the previous step
          },
        });

        // create the new mmkDirectTransaction
        const mmkDirectTransaction =
          await context.prisma.mmkDirectTransaction.create({
            data: {
              mmkUserRateId: args.mmkUserRateId,
              recipientId: recipientId,
              transactionId: transaction.id,
            },
          });

        const BlotterMmk = await context.prisma.BlotterMmk.findUnique({
          where: {
            transactionId: mmkDirectTransaction.transactionId,
          },
        });

        context.pubsub.publish("DIRECT_MMK_ADDED", {
          directMmkAdded: BlotterMmk,
          senderId: BlotterMmk.senderId
        });

        return BlotterMmk;
      },
    });
  },
});

module.exports = {
  MmkMutation,
  DirectMmkQuery,
};
