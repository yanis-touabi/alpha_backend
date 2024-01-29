const { extendType, intArg, booleanArg, floatArg, nonNull } = require("nexus");
const TRANSACTION_TYPES = process.env.TRANSACTION_TYPES;
const { GraphQLError } = require("graphql");
const { getUserSessionId, getSession } = require("../../../utils/index.js");

/**
 * @namespace DirectFwd
 */

const DirectForwardQuery = extendType({
  type: "Query",
  definition(t) {
    /**
     * Retrieves a list of completed Direct Forward transactions.
     * @param {boolean} [transactionType] - Filter by transaction type.
     * @returns {BlotterForward[]} List of completed Direct Forward transactions.
     * @throws {GraphQLError} Throws an error if the user session is invalid.
     * @memberOf DirectFwd
     * @name loadUserDirectForward
     * @function
     */
    t.list.field("loadUserDirectForward", {
      type: "BlotterForward",
      args: {
        transactionType: nonNull(booleanArg()),
      },
      resolve: async (_, args, context) => {
        // get the userSeesionId of the user
        const userSessionId = getUserSessionId(context);
        if (!userSessionId) {
          return new GraphQLError("invalid Token");
        }
        let loadDirectBlotterFwd;

        if (args.transactionType == null) {
          loadDirectBlotterFwd = await context.prisma.BlotterForward.findMany({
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
          loadDirectBlotterFwd = context.prisma.BlotterForward.findMany({
            where: {
              AND: [
                {
                  recipient: userSessionId,
                },
                {
                  finished: true,
                },
              ],
              method: "DIRECT",
            },
          });
        } else {
          loadDirectBlotterFwd = context.prisma.BlotterForward.findMany({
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

        return loadDirectBlotterFwd;
      },
    });
  },
});

const DirectForwardMutation = extendType({
  type: "Mutation",
  definition(t) {
    /**
     * Adds a new Direct Forward transaction to the system.
     *
     * @param {object} args - The input arguments for creating a Direct Forward transaction.
     * @param {boolean} args.type - The type of the Direct Forward transaction (true = SELL, false = BUY).
     * @param {float} args.amount - The amount associated with the Direct Forward transaction.
     * @param {int} args.ForwardRateId - The ID of the Forward Rate associated with the transaction.
     *
     * @returns {DirectForward} The newly created Direct Forward transaction.
     * @throws {GraphQLError} Throws an error if the ForwardRateView or SessionRate is not found.
     *
     * @memberOf DirectFwd
     * @name addDirectForward
     * @function
     */
    t.field("addDirectForward", {
      type: "BlotterForward",
      args: {
        type: nonNull(booleanArg()),
        ForwardRateId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        // fetch the recipient id
        const recipientId = getUserSessionId(context);

        // Fetch currencyId based on ForwardRateId
        const fwdRate = await context.prisma.fwdRatesView.findUnique({
          where: { id: args.ForwardRateId },
        });

        if (!fwdRate) {
          // Return a new GraphQLError to create a GraphQL error
          return new GraphQLError(
            "FwdRatesView element with the id " +
            args.ForwardRateId +
            " not found"
          );
        }

        const currency = await context.prisma.currency.findFirst({
          where: {
            id: fwdRate.currencyIdCv,
          },
        });

        // Fetch the SessionRate associated with the currencyId


        // Create a new Transaction
        const transaction = await context.prisma.fwdTransaction.create({
          data: {
            type: args.type,
          },
        });

        // Create a new DirectForward associated with the Transaction
        const createdDirectForward = await context.prisma.DirectForward.create({
          data: {
            type: args.type,
            FwdRatesId: args.ForwardRateId,
            recipientId: recipientId,
            transactionId: transaction.id,
          }
        });

        const BlotterForward = await context.prisma.BlotterForward.findUnique({
          where: {
            transactionId: createdDirectForward.transactionId,
          },
        });

        context.pubsub.publish("DIRECT_FORWARD_ADDED", {
          directForwardAdded: BlotterForward,
          senderId: BlotterForward.senderId
        });

        return BlotterForward;
      },
    });
  },
});

module.exports = {
  DirectForwardMutation,
  DirectForwardQuery,
};
