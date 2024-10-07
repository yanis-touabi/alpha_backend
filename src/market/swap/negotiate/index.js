const { extendType, intArg, booleanArg, floatArg, arg, nonNull } = require("nexus");
const { prisma } = require("../../../context.js");
const { GraphQLError } = require("graphql");
const { getUserSessionId, getSession } = require("../../../utils/index.js");

/**
 * @namespace SwapNegotiate
 */

const NegotiateSwapQuery = extendType({
  type: "Query",
  definition(t) {
    /**
     * Retrieves a list of completed Negotiate swap transactions for a specific user.
     * @param {object} args - The input arguments for the query.
     * @param {boolean} args.transactionType - The type of transaction to filter (optional).
     * @returns {BlotterSwap[]} List of completed Negotiate swap transactions.
     * @throws {GraphQLError} Throws an error if the user session is invalid.
     * @memberOf SwapNegotiate
     * @name loadUserNegotiateSwap
     * @function
     */
    t.list.field("loadUserNegotiateSwap", {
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
        let loadNegotiateBlotterSwap;

        if (args.transactionType == null) {
          loadNegotiateBlotterSwap = await context.prisma.BlotterSwap.findMany({
            where: {
              method: "NEGOTIATE",
            },
          });
        } else if (args.transactionType) {
          loadNegotiateBlotterSwap = context.prisma.BlotterSwap.findMany({
            where: {
              method: "NEGOTIATE",
            },
          });
        } else {
          loadNegotiateBlotterSwap = context.prisma.BlotterSwap.findMany({
            where: {
              method: "NEGOTIATE",
            },
          });
        }

        return loadNegotiateBlotterSwap;
      },
    });
  },
});

const NegotiateSwapMutation = extendType({
  type: "Mutation",
  definition(t) {
    /**
     * Add a new Negotiate Swap.
     *
     * @param {float} args.amount - The amount for the negotiate swap.
     * @param {int} args.fwdSenderId - The ID of the sender's Forward Rate.
     * @param {int} args.tenorId - The ID of the tenor.
     * @param {int} args.currencyId - The ID of the currency.
     * @param {boolean} args.type - The type of the transaction (true for sell, false for buy).
     * @returns {object} - The created Negotiate Swap.
     * @memberOf SwapNegotiate
     * @name addNegotiateSwap
     * @function
     */
    t.field("addNegotiateSwap", {
      type: "NegotiateSwap",
      args: {
        amount: nonNull(floatArg()),
        fwdSenderId: nonNull(intArg()),
        tenorId: nonNull(intArg()),
        currencyId: nonNull(intArg()),
        type: nonNull(booleanArg()),
      },
      resolve: async (_, args, context) => {
        recipientId = parseInt(getUserSessionId(context), 10);

        const sessionRate = await prisma.sessionRate.findFirst({
          where: {
            currencyId: args.currencyId,
          },
        });

        if (!sessionRate) {
          // Return a new GraphQLError to create a GraphQL error
          return new GraphQLError("SessionRate element not found");
        }

        // Create a new Transaction
        const transaction = await prisma.Transaction.create({
          data: {
            type: args.type,
            sessionRateId: sessionRate.id, // Use the sessionRateId obtained from the previous step
          },
        });

        // get the fwdrate with the id of fwdRateSenderId
        const senderFwdRate = await prisma.FwdRateView.findUnique({
          where: {
            id: args.fwdSenderId,
          },
        });

        // throw an error if senderFwdRate is not found
        if (!senderFwdRate) {
          return new GraphQLError(
            "FwdRate element with the id " + args.fwdSenderId + " not found"
          );
        }

        // Find the FwdRate for the recipient
        const recipientFwdRate = await prisma.FwdRateView.findFirst({
          where: {
            userSessionId: recipientId,
            tenorId: senderFwdRate.tenorId,
            currencyId: senderFwdRate.currencyId,
          },
          orderBy: {
            id: "desc", // Order by 'id' column in descending order
          },
        });

        // throw an error if createdRecipientFwdRate is not found
        if (!recipientFwdRate) {
          throw new GraphQLError("RecipientFwdRate not found");
        }

        // Create a new NegotiateForward
        const createdNegotiateSwap = await prisma.NegotiateSwap.create({
          data: {
            amount: args.amount,
            fwdRecipientId: recipientFwdRate.id,
            fwdSenderId: args.fwdSenderId,
            tenorId: args.tenorId,
            transactionId: transaction.id,
            isFinished: false,
            type: args.type,
            currencyId: args.currencyId,
          },
        });

        const session = await prisma.currency.findUnique({
          where: {
            id: args.currencyId,
          },
        });

        context.pubsub.publish("NEGOTIATE_SWAP_ADDED", {
          negotiateSwapAdded: {
            negtiateSwap: createdNegotiateSwap,
            recipientId: recipientId,
            senderId: senderFwdRate.id,
            sessionId: session.sessionId,
          },
        });

        // Introduce a 60-second delay using a Promise
        setTimeout(async () => {
          const isdealaccepted = await context.prisma.NegotiateSwap.findUnique({
            where: {
              id: createdNegotiateSwap.id,
            },
          });

          if (!isdealaccepted.isFinished) {
            const lastNegociation = await context.prisma.NegotiateSwap.findFirst(
              {
                where: {
                  fwdRecipientId: createdNegotiateSwap.fwdRecipientId,
                  fwdSenderId: createdNegotiateSwap.fwdSenderId,
                  NOT: {
                    id: createdNegotiateSwap.id,
                  },
                  isFinished: false,
                },
                orderBy: {
                  id: "desc",
                },
              }
            );

            if (
              lastNegociation &&
              (lastNegociation.fwdBid === 0 || lastNegociation.fwdAsk === 0)
            ) {
              context.pubsub.publish("NEGOTIATE_SWAP_ADDED", {
                negotiateSwapAdded: {
                  negtiateSwap: lastNegociation,
                  recipientId: recipientId,
                  senderId: senderFwdRate.id,
                  sessionId: session.sessionId,
                },
              });
            }
          }
        }, 10000);

        return createdNegotiateSwap;
      },
    });
    /**
     * Accept a Negotiate Swap.
     *
     * @param {int} args.id - The ID of the negotiation to update.
     * @returns {object} - The updated negotiation.
     * @memberOf SwapNegotiate
     * @name acceptNegotiateSwap
     * @function
     */
    t.field("acceptSwap", {
      type: "NegotiateSwap",
      args: {
        id: nonNull(intArg()), // You should pass the ID of the negotiation to update
      },

      resolve: async (_, args, context) => {
        const session = getSession(context);
        // Check if the negotiation exists
        const existingNegotiation = await context.prisma.NegotiateSwap.findUnique(
          {
            where: {
              id: args.id,
              finished: false,
            },
          }
        );

        if (!existingNegotiation) {
          // Return a new GraphQLError to create a GraphQL error
          return new GraphQLError(
            "Negotiation element with id: " + args.id + " not found or finished"
          );
        }

        // Update the negotiation with finished: true
        const updatedNegotiation = await context.prisma.NegotiateSwap.update({
          where: {
            id: args.id,
          },
          data: {
            isFinished: true,
          },
        });

        const BlotterForward = await prisma.BlotterForward.findUnique({
          where: {
            transactionId: updatedNegotiation.transactionId,
            finished: true,
            method: "NEGOTIATE",
          },
        });

        if (!BlotterForward) {
          return new GraphQLError("Blotter Forward does not exist");
        }

        // set a publish function here
        context.pubsub.publish("NEGOTIATE_FORWARD_ACCEPT", {
          negotiateForwardAccept: {
            BlotterForward,
            sessionId: session.id,
          },
        });

        return updatedNegotiation;
      },
    });
  },
});

module.exports = {
  NegotiateSwapQuery,
  NegotiateSwapMutation,
};
