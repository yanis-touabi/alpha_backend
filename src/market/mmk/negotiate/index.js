const { extendType, intArg, booleanArg, floatArg, nonNull } = require("nexus");
const { prisma } = require("../../../context.js");
const { GraphQLError } = require("graphql");
const { getSession, getUserSessionId } = require("../../../utils/index.js");

/**
 * @namespace NegotiateMmkQuery
 */

const NegotiateMmkQuery = extendType({
  type: "Query",
  definition(t) {
    /**
     * Retrieves a list of completed Negotiate Mmk transactions for a specific user.
     * @param {object} args - The input arguments for the query.
     * @param {boolean} args.transactionType - The type of transaction to filter (optional).
     * @returns {BlotterMmk[]} List of completed Negotiate Mmk transactions.
     * @throws {GraphQLError} Throws an error if the user session is invalid.
     * @memberOf NegotiateMmkQuery
     * @name loadUserNegotiateMmk
     * @function
     */
    t.list.field("loadUserNegotiateMmk", {
      type: "NegotiateMmk",
      resolve: async (_, args, context) => {
        // get the userSeesionId of the user
        const userSessionId = getUserSessionId(context);
        if (!userSessionId) {
          return new GraphQLError("invalid Token");
        }

        loadNegotiateMmk = await context.prisma.negotiateMmk.findMany(
          {
            where: {
              OR: [
                {
                  senderId: userSessionId,
                  deposit: 0,
                  loan: 0
                },
                {
                  recipientId: userSessionId,
                },
              ],
              finished: false,
            },
            orderBy: {
              id: "desc"
            }
          }
        );

        return loadNegotiateMmk;
      },
    });
  },
});

/**
 * @namespace NegociateMmkMutation
 */

const NegociateMmkMutation = extendType({
  type: "Mutation",
  definition(t) {
    /**
     * Add a negotiated MMK transaction.
     * @param {float} args.amount - The amount for the negotiated MMK transaction.
     * @param {int} args.recipientId - The ID of the recipient.
     * @param {int} args.senderId - The ID of the sender.
     * @param {int} args.tenorId - The ID of the tenor.
     * @param {int} args.sessionCurrencyId - The ID of the session currency.
     * @param {boolean} args.type - The type of the transaction (true for sell, false for buy).
     * @returns {object} - The created negotiated MMK transaction.
     * @memberOf NegociateMmkMutation
     * @name addNegotiateMmk
     * @function
     */
    t.field("addNegotiateMmk", {
      type: "NegotiateMmk",
      args: {
        amount: nonNull(floatArg()),
        senderId: nonNull(intArg()),
        tenorId: nonNull(intArg()),
        currencyId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        session = getSession(context);
        recipientId = getUserSessionId(context);
        senderId = args.senderId;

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
            sessionMmkRateId: sessionRate.id, // Use the sessionRateId obtained from the previous step
          },
        });

        // Create a new NegotiateMmk
        const createdNegotiateMmk = await context.prisma.NegotiateMmk.create({
          data: {
            amount: args.amount,
            recipientId: recipientId,
            senderId: senderId,
            tenorId: args.tenorId,
            transactionId: transaction.id,
          },
        });

        context.pubsub.publish("NEGOTIATE_MMK_ADDED", {
          negotiateMmkAdded: createdNegotiateMmk,
          id: createdNegotiateMmk.senderId,
        });

        // Introduce a 60-second delay using a Promise
        setTimeout(async () => {

          const isdealaccepted = await context.prisma.negotiateMmk.findUnique({
            where: {
              id: createdNegotiateMmk.id,
            },
          });
          if (isdealaccepted.loan == 0 && isdealaccepted.deposit == 0) {

            const rate = await context.prisma.lastMmkUserQotation.findFirst({
              where: {
                tenorId: args.tenorId,
                userSessionId: senderId,
                currencyId: args.currencyId,
              },
              select: {
                deposit: true,
                loan: true
              }
            })

            const newNego = await context.prisma.negotiateMmk.update({
              data: {
                deposit: rate.deposit,
                loan: rate.loan,
              },
              where: {
                id: isdealaccepted.id
              }
            })
            context.pubsub.publish("NEGOTIATE_MMK_ADDED", {
              negotiateMmkAdded: newNego,
              id: createdNegotiateMmk.recipientId,
            });
          }
        }, 60000);

        return createdNegotiateMmk;
      },
    });

    t.field("setNegotiateMmk", {
      type: "NegotiateMmk",
      args: {
        id: nonNull(intArg()), // You should pass the ID of the negotiation to update
        deposit: nonNull(floatArg()),
        loan: nonNull(floatArg())
      },
      resolve: async (_, args, context) => {

        // Check if the negotiation exists
        const existingNegotiation = await context.prisma.negotiateMmk.findUnique(
          {
            where: {
              id: args.id,
            },
          }
        );

        if (!existingNegotiation) {
          // Return a new GraphQLError to create a GraphQL error
          return new GraphQLError(
            "Negotiation element with id: " + args.id + " not found or finished"
          );
        }
        if (existingNegotiation.deposit == 0 && existingNegotiation.loan == 0) {
          // Update the negotiation with finished: true
          const newNego = await context.prisma.negotiateMmk.update(
            {
              where: {
                id: args.id,
              },
              data: {
                deposit: args.deposit,
                loan: args.loan
              },
            }
          );

          context.pubsub.publish("NEGOTIATE_MMK_ADDED", {
            negotiateMmkAdded: newNego,
            id: newNego.recipientId
          });
          return newNego;
        }
        // set a publish function here


        return existingNegotiation;
      },
    });


    /**
     * Accept a negotiated MMK transaction.
     * @param {int} args.id - The ID of the negotiation to update.
     * @returns {object} - The updated negotiated MMK transaction.
     * @memberOf NegociateMmkMutation
     * @name accept
     * @function
     */
    t.field("acceptMmk", {
      type: "BlotterMmk",
      args: {
        id: nonNull(intArg()), // You should pass the ID of the negotiation to update
        type: nonNull(booleanArg()),
      },
      resolve: async (_, args, context) => {
        session = getSession(context);

        // Check if the negotiation exists
        const existingNegotiation = await context.prisma.negotiateMmk.findUnique({
          where: {
            id: args.id,
          },
        });

        if (!existingNegotiation) {
          // Return a new GraphQLError to create a GraphQL error
          return new GraphQLError(
            "Negotiation element with id: " + args.id + " not found or finished"
          );
        }

        const updatedTransaction = await context.prisma.mTransaction.update({
          where: {
            id: existingNegotiation.transactionId,
          },
          data: {
            type: args.type,
          },
        });

        // Update the negotiation with finished: true
        const updatedNegotiation = await context.prisma.negotiateMmk.update({
          where: {
            id: args.id,
          },
          data: {
            finished: true,
          },
        });

        const BlotterMmk = await context.prisma.BlotterMmk.findUnique({
          where: {
            transactionId: updatedNegotiation.transactionId
          },
        });

        if (!BlotterMmk) {
          return new GraphQLError("Blotter Mmk Forward does not exist");
        }
        // set a publish function here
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
  NegociateMmkMutation,
  NegotiateMmkQuery,
};
