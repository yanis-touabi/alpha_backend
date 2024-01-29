const { intArg, booleanArg, floatArg, extendType, nonNull } = require("nexus");
const { prisma } = require("../../../context.js");
const { GraphQLError } = require("graphql");
const { getUserSessionId, getSession } = require("../../../utils/index.js");

/**
 * @namespace CorporateMmkQuery
 */

const CorporateMmkQuery = extendType({
  type: "Query",
  definition(t) {
    /**
     * Retrieves a list of completed Corporate Mmk transactions for a specific user.
     * @param {object} args - The input arguments for the query.
     * @param {boolean} args.transactionType - The type of transaction to filter (optional).
     * @returns {BlotterMmk[]} List of completed Corporate Mmk transactions.
     * @throws {GraphQLError} Throws an error if the user session is invalid.
     * @memberOf CorporateMmkQuery
     * @name loadUserCorporateMmk
     * @function
     */
    t.list.field("loadUserCorporateMmk", {
      type: "BlotterMmk",
      resolve: async (_, args, context) => {
        // get the userSeesionId of the user
        const userSessionId = getUserSessionId(context);
        if (!userSessionId) {
          return new GraphQLError("invalid Token");
        }
        const loadCorporateBlotterMmk =
          await context.prisma.BlotterMmk.findMany({
            where: {
              OR: [
                {
                  senderId: userSessionId,
                },
                {
                  recipientId: userSessionId,
                },
              ],
              method: "CORPORATE",
            },
          });
        return loadCorporateBlotterMmk;
      },
    });

    t.list.field("allGamesCalls", {
      type: "BlotterMmk",
      resolve: async (_, args, context) => {
        const session = getSession(context);

        const loadGamesCall = await context.prisma.BlotterMmk.findMany({
          where: {
            method: "CORPORATE",
            sessionId: session.id,
            finished: true,
          },
        });
        return loadGamesCall;
      },
    });
  },
});

/**
 * @namespace CorporateMutation
 */

const CorporateMutation = extendType({
  type: "Mutation",
  definition(t) {
    /**
     * Create a new MMK Corporate.
     * @param {int} args.amount - The amount for the mmk.
     * @param {int} args.tenorId - The ID of the tenor.
     * @param {int} args.sessionCurrencyId - The ID of the session currency.
     * @param {boolean} args.type - The type of the transaction (true for sell, false for buy).
     * @param {boolean} args.finished - Whether the mmk is finished (optional, defaults to false).
     * @returns {object} - The created MMK Corporate.
     * @memberOf CorporateMutation
     * @name createMmkCorporate
     * @function
     */
    t.field("createMmkCorporate", {
      type: "MmkCorporate",
      args: {
        amount: nonNull(intArg()),
        tenorId: nonNull(intArg()),
        currencyId: nonNull(intArg()),
        type: nonNull(booleanArg()),
      },
      resolve: async (_, args, context) => {
        // get the session id from headers in the context
        const session = getSession(context);

        const sessionRate = await prisma.sessionMmkRate.findFirst({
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
        const transaction = await prisma.MTransaction.create({
          data: {
            sessionMmkRateId: sessionRate.id, // Use the sessionRateId obtained from the previous step
          },
        });
        // Use Prisma to create a new MmkCorporate record
        const createdMmkCorporate = await context.prisma.mmkCorporate.create({
          data: {
            amount: args.amount,
            finished: args.finished || false,
            tenorId: args.tenorId,
            transactionId: transaction.id,
          },
        });

        // Publish a message to the "MMK_CORPORATE_ADDED" channel
        context.pubsub.publish("MMK_CORPORATE_ADDED", {
          mmkCorporateAdded: {
            createdMmkCorporate,
            sessionId: session.id,
          },
        });

        // Set a delay and then update the "finished" field
        const delayInMilliseconds = 10000; // 60 seconds

        setTimeout(async () => {
          // Update the "finished" field to true after the delay
          await context.prisma.mmkCorporate.update({
            where: {
              id: createdMmkCorporate.id,
            },
            data: { finished: true },
          });

          const MmkCorporateBestDealer =
            await prisma.mmkCorporateBestDealer.findUnique({
              where: {
                id: createdMmkCorporate.id,
                transactionId: createdMmkCorporate.transactionId,
                finished: true,
              },
            });

          if (MmkCorporateBestDealer) {
            context.pubsub.publish("MMK_CORPORATE_FINISHED", {
              mmkCorporateFinished: {
                MmkCorporateBestDealer,
                sessionId: session.id,
              },
            });
          }
        }, delayInMilliseconds);

        return createdMmkCorporate;
      },
    });
    /**
     * Create a new MMK Corporate deal.
     * @param {float} args.price - The price for the mmk corporate deal.
     * @param {int} args.corporateId - The ID of the corporate.
     * @returns {object} - The created MMK Corporate deal.
     * @memberOf CorporateMutation
     * @name createMmkCorporateDeal
     * @function
     */
    t.field("createMmkCorporateDeal", {
      type: "MmkCorporateDeal",
      args: {
        price: nonNull(floatArg()),
        corporateId: nonNull(intArg()),
      },
      resolve: async (_, args, context) => {
        // fetch the dealerId
        const dealerId = parseInt(getUserSessionId(context), 10);

        // Use Prisma to query the ForwardCorporate record with the provided corporateId
        const mmkCorporate = await context.prisma.mmkCorporate.findUnique({
          where: {
            id: args.corporateId,
          },
        });

        if (!mmkCorporate) {
          // Return a new GraphQLError to create a GraphQL error
          return new GraphQLError(
            "MmkCorporate with id " + args.corporateId + " not found"
          );
        }

        if (mmkCorporate.finished) {
          // Return a new GraphQLError to create a GraphQL error
          return new GraphQLError("This MmkCorporate is finished");
        }

        // Use Prisma to create a new MmkCorporateDeal record
        const createdMmkCorporateDeal =
          await context.prisma.mmkCorporateDeal.create({
            data: {
              price: args.price,
              dealerId: dealerId,
              corporateId: args.corporateId,
            },
          });

        const MmkCorporateCurrentBestDealer =
          await context.prisma.MmkCorporateCurrentBestDealer.findFirst({
            where: {
              corporateId: args.corporateId,
            },
            orderBy: {
              id: "desc",
            },
          });

        const userSession = await context.prisma.userSession.findUnique({
          where: {
            id: createdMmkCorporateDeal.dealerId,
          },
        });

        if (
          userSession &&
          createdMmkCorporateDeal.price === MmkCorporateCurrentBestDealer.price
        ) {
          context.pubsub.publish("MMK_CORPORATE_DEAL_ADDED", {
            mmkCorporateDealAdded: {
              createdMmkCorporateDeal,
              sessionId: userSession.sessionId,
            },
          });
        }

        return createdMmkCorporateDeal;
      },
    });
  },
});

module.exports = {
  CorporateMutation,
  CorporateMmkQuery,
};
