const { extendType, intArg, booleanArg, floatArg, nonNull } = require("nexus");
const { prisma } = require("../../../context.js");
const { GraphQLError } = require("graphql");
const { getUserSessionId, getSession } = require("../../../utils/index.js");

/**
 * @namespace SwapDirect
 */

const DirectSwapQuery = extendType({
  type: "Query",
  definition(t) {
    /**
     * Retrieves a list of completed Direct swap transactions for a specific user.
     * @param {object} args - The input arguments for the query.
     * @param {boolean} args.transactionType - The type of transaction to filter (optional).
     * @returns {BlotterSwap[]} List of completed Direct swap transactions.
     * @throws {GraphQLError} Throws an error if the user session is invalid.
     * @memberOf SwapDirect
     * @name loadUserDirectSwap
     * @function
     */
    t.list.field("loadUserDirectSwap", {
      type: "BlotterSwap",
      args: {
        transactionType: nonNull(booleanArg()),
      },
      resolve: async (_, args, context) => {
        // get the userSeesionId of the user
        const userSessionId = getUserSessionId(context);
        if (!userSessionId) {
          return new GraphQLError("invalid Token");
        }
        let loadDirectBlotterSwap;

        if (args.transactionType == null) {
          loadDirectBlotterSwap = await context.prisma.BlotterSwap.findMany({
            where: {
              method: "DIRECT",
            },
          });
        } else if (args.transactionType) {
          loadDirectBlotterSwap = context.prisma.BlotterSwap.findMany({
            where: {
              method: "DIRECT",
            },
          });
        } else {
          loadDirectBlotterSwap = context.prisma.BlotterSwap.findMany({
            where: {
              method: "DIRECT",
            },
          });
        }

        return loadDirectBlotterSwap;
      },
    });
  },
});

const DirectSwapMutation = extendType({
  type: "Mutation",
  definition(t) {
    /**
     * Adds a new DirectSwap to the system.
     * @param {boolean} args.type - The type of the DirectSwap (0 = BUY, 1 = SELL).
     * @param {int} args.forwardRateSenderId - The ID of the sender's Forward Rate.
     * @param {float} args.amount - The amount of the swap.
     * @returns {DirectSwap} The newly created DirectSwap.
     * @memberOf SwapDirect
     * @name addDirectSwap
     * @function
     */
    t.field("addDirectSwap", {
      type: "DirectSwap",
      args: {
        type: nonNull(booleanArg()),
        forwardRateSenderId: nonNull(intArg()),
        amount: nonNull(floatArg()),
      },

      resolve: async (_, args, context) => {
        // fetch the recipient id
        const recipientId = getUserSessionId(context);

        // get the session id from headers in the context
        const session = getSession(context);

        // Fetch currencyId based on ForwardRateId
        const fwdRate = await prisma.FwdRateView.findUnique({
          where: {
            id: args.forwardRateSenderId,
          },
          include: {
            Currency: true,
          },
        });

        if (!fwdRate) {
          // Return a new GraphQLError to create a GraphQL error
          return new GraphQLError(
            "FwdRate element with the id " + args.ForwardRateId + " not found"
          );
        }

        const currency = fwdRate.Currency;

        // Fetch the SessionRate associated with the currencyId
        const sessionRate = await prisma.sessionRate.findFirst({
          where: {
            currencyId: currency.id,
          },
        });

        if (!sessionRate) {
          // Return a new GraphQLError to create a GraphQL error
          return new GraphQLError("SessionRate record not found");
        }

        // Create a new Transaction
        const transaction = await prisma.Transaction.create({
          data: {
            type: args.type,
            sessionRateId: sessionRate.id, // Use the sessionRateId obtained from the previous step
          },
        });

        // // get the fwdrate with the id of fwdRateSenderId
        // const senderFwdRate = await prisma.FwdRateView.findUnique({
        //   where: {
        //     id: args.forwardRateSenderId,
        //   },
        // });

        // // throw an error if senderFwdRate is not found
        // if (!senderFwdRate) {
        //   return new GraphQLError(
        //     "FwdRate element with the id " + fwdRateSenderId + " not found"
        //   );
        // }

        // Find the FwdRate for the recipient
        const recipientFwdRate = await prisma.FwdRateView.findFirst({
          where: {
            userSessionId: recipientId,
            tenorId: fwdRate.tenorId,
            currencyId: fwdRate.currencyId,
          },
          orderBy: {
            id: "desc", // Order by 'id' column in descending order
          },
        });

        // throw an error if createdRecipientFwdRate is not found
        if (!recipientFwdRate) {
          throw new GraphQLError("RecipientFwdRate not found");
        }

        // Create a new DirectSwap associated with the Transaction
        const createdDirectSwap = await prisma.DirectSwap.create({
          data: {
            type: args.type,
            amount: args.amount,
            fwdRateSenderId: args.forwardRateSenderId,
            fwdRateRecipientId: recipientFwdRate.id,
            transactionId: transaction.id,
          },
        });

        const BlotterSwap = await context.prisma.BlotterSwap.findUnique({
          where: {
            transactionId: createdDirectSwap.transactionId,
            finished: true,
            method: "DIRECT",
          },
        });

        if (!BlotterSwap) {
          return createdDirectSwap;
        } else {
          context.pubsub.publish("DIRECT_SWAP_ADDED", {
            directSwapAdded: {
              blotterSwap: BlotterSwap,
              recipient: recipientId,
              sender: senderFwdRate.id,
            },
          });

          return createdDirectSwap;
        }
      },
    });
  },
});

module.exports = {
  DirectSwapMutation,
  DirectSwapQuery,
};
