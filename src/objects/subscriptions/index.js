const { pipe, map, filter } = require("graphql-yoga");
const { objectType } = require("nexus");
const { prisma } = require("../../../context.js");
const { getUserSessionId, getSession } = require("../../utils/index.js");
const { getSocketUserSession } = require("../../auth/jwt.js");

const Subscription = objectType({
  name: "Subscription",
  definition(t) {
    t.field("forwardCorporateAdded", {
      type: "ForwardCorporate",
      subscribe: async (payload, args, ctx) => {
        const session = getSession(ctx, getSocketUserSession);
        return pipe(
          ctx.pubsub.asyncIterator("FORWARD_CORPORATE_ADDED"),
          map((payload) => payload.forwardCorporateAdded),
          filter((forwardCorporateAdded) => {
            return forwardCorporateAdded.sessionId === session.id;
          })
        );
      },
      resolve: (payload) => {
        return payload.createdForwardCorporate;
      },
    });

    t.field("forwardCorporateFinished", {
      type: "ForwardCorporateBestDealer",
      subscribe: (payload, args, ctx) => {
        const id = parseInt(getUserSessionId(ctx, getSocketUserSession), 10);
        const session = getSession(ctx, getSocketUserSession);
        return pipe(
          ctx.pubsub.asyncIterator("FORWARD_CORPORATE_FINISHED"),
          map((payload) => payload.forwardCorporateFinished),
          filter((forwardCorporateFinished) => {
            return (
              forwardCorporateFinished.ForwardCorporateBestDealer.dealerId ===
              id && forwardCorporateFinished.sessionId === session.id
            );
          })
        );
      },
      resolve: (payload) => {
        return payload.ForwardCorporateBestDealer;
      },
    });

    t.field("forwardCorporateDealAdded", {
      type: "ForwardCorporateDeal",
      subscribe: async (payload, args, ctx) => {
        const session = getSession(ctx, getSocketUserSession);
        return pipe(
          ctx.pubsub.asyncIterator("FORWARD_CORPORATE_DEAL_ADDED"),
          map((payload) => payload.forwardCorporateDealAdded),
          filter((forwardCorporateDealAdded) => {
            return forwardCorporateDealAdded.sessionId === session.id;
          })
        );
      },
      resolve: (payload) => {
        return payload.createdForwardCorporateDeal;
      },
    });

    t.field("directForwardAdded", {
      type: "BlotterForward",
      subscribe: (payload, args, ctx) => {
        const id = getUserSessionId(ctx, getSocketUserSession);
        return pipe(
          ctx.pubsub.asyncIterator("DIRECT_FORWARD_ADDED"),
          map((payload) => payload.directForwardAdded),
          filter((directForwardAdded) => {
            return (
              directForwardAdded.recipient === id ||
              directForwardAdded.sender === id
            );
          })
        );
      },
      resolve: (payload) => {
        return payload;
      },
    });

    t.field("negotiateForwardAdded", {
      type: "NegotiateForward",
      subscribe: (payload, args, ctx) => {
        const id = getUserSessionId(ctx, getSocketUserSession);
        const session = getSession(ctx, getSocketUserSession);
        return pipe(
          ctx.pubsub.asyncIterator("NEGOTIATE_FORWARD_ADDED"),
          map((payload) => {
            return payload.negotiateForwardAdded;
          }),
          filter((negotiateForwardAdded) => {
            return (
              negotiateForwardAdded.createdNegotiateForward.senderId == id &&
              negotiateForwardAdded.sessionId == session.id
            );
          })
        );
      },
      resolve: (payload) => {
        return payload.createdNegotiateForward;
      },
    });

    t.field("negotiateForwardAccept", {
      type: "BlotterForward",
      subscribe: (payload, args, ctx) => {
        const id = parseInt(getUserSessionId(ctx, getSocketUserSession), 10);
        const session = getSession(ctx, getSocketUserSession);
        return pipe(
          ctx.pubsub.asyncIterator("NEGOTIATE_FORWARD_ACCEPT"),
          map((payload) => {
            return payload.negotiateForwardAccept;
          }),
          filter((negotiateForwardAccept) => {
            return (
              (negotiateForwardAccept.BlotterForward.recipient === id ||
                negotiateForwardAccept.BlotterForward.sender === id) &&
              negotiateForwardAccept.sessionId == session.id
            );
          })
        );
      },
      resolve: (payload) => {
        return payload.BlotterForward;
      },
    });

    t.field("fwdRates", {
      type: "FwdRates",
      subscribe: (payload, args, ctx) => {
        const session = getSession(ctx, getSocketUserSession);
        return pipe(
          ctx.pubsub.asyncIterator("FWD_RATES"),
          filter((payload) => {
            return payload.sessionId == session.id;
          })
        );
      },
      resolve: (payload) => {
        return payload.fwdRateToInsert;
      },
    });

    t.field("BestFwdRates", {
      type: "BestFwdRatesView",
      subscribe: (payload, args, ctx) => {
        const session = getSession(ctx, getSocketUserSession);
        return pipe(
          ctx.pubsub.asyncIterator("BEST_FWD_RATES"),
          map((payload) => {
            return payload.bestFwdRates;
          }),
          filter((bestFwdRates) => {
            return bestFwdRates.sessionId === session.id;
          })
        );
      },
      resolve: (payload) => {
        return payload.bestFwdRates;
      },
    });

    t.field("mmkTransactionAdded", {
      type: "MmkTransaction",
      subscribe: (payload, args, ctx) => {
        return pipe(
          ctx.pubsub.asyncIterator("MMK_TRANSACTION_ADDED"),
          map((payload) => payload.mmkTransactionAdded),
          filter((mmkTransactionAdded) => {
            return mmkTransactionAdded.sessionId === session.id;
          })
        );
      },
      resolve: async (payload) => {
        const mmkFairValue = await context.prisma.FairValue.findMany({
          where: {
            currencyId: args.currencyId,
            tenorId: args.tenorId,
          },
        });

        // Publish a message to the "FAIR_VALUE_ADDED" channel
        context.pubsub.publish("FAIR_VALUE", {
          fairValue: mmkFairValue,
        });
        return payload;
      },
    });



    t.list.field("fairValue", {
      type: "MmkFairValue",
      subscribe: async (payload, args, ctx) => {
        const session = getSession(ctx, getSocketUserSession);
        return pipe(
          ctx.pubsub.asyncIterator("FAIR_VALUE"),
          map((payload) => payload.fairValue),
          filter((fairValue) => {
            const doesAnyElementMatch = fairValue.some((element) => {
              return element.sessionId === session.id;
            });
            return doesAnyElementMatch;
          })
        );
      },
      resolve: (payload) => {
        return payload;
      },
    });

    // t.field("blotterFwdAdded", {
    //   type: "BlotterForward",
    //   subscribe: async (payload, args, ctx) => {
    //     const id = getUserSessionId(ctx,getSocketUserSession);
    //     return pipe(
    //       ctx.pubsub.asyncIterator("BLOTTER_FWD"),
    //       map((payload) => payload.BlotterForward),
    //       filter((BlotterForward) => {})
    //     );
    //   },
    //   resolve: (payload) => {
    //     return payload;
    //   },
    // });

    /* ************************* SWAP SUBSCRIPTIONS **************************** */

    t.field("directSwapAdded", {
      type: "BlotterSwap",
      subscribe: (payload, args, ctx) => {
        const id = parseInt(getUserSessionId(ctx, getSocketUserSession), 10);
        return pipe(
          ctx.pubsub.asyncIterator("DIRECT_SWAP_ADDED"),
          map((payload) => payload.directSwapAdded),
          filter((directSwapAdded) => {
            return (
              directSwapAdded.recipient === id || directSwapAdded.sender === id
            );
          })
        );
      },
      resolve: (payload) => {
        return payload.blotterSwap;
      },
    });

    t.field("negotiateSwapAdded", {
      type: "NegotiateSwap",
      subscribe: (payload, args, ctx) => {
        const id = parseInt(getUserSessionId(ctx, getSocketUserSession), 10);
        const session = getSession(ctx, getSocketUserSession);
        return pipe(
          ctx.pubsub.asyncIterator("NEGOTIATE_SWAP_ADDED"),
          map((payload) => {
            return payload.negotiateSwapAdded;
          }),
          filter((negotiateSwapAdded) => {
            return (
              (negotiateSwapAdded.recipientId === id ||
                negotiateSwapAdded.senderId === id) &&
              negotiateSwapAdded.sessionId === session.id
            );
          })
        );
      },
      resolve: (payload) => {
        return payload.negtiateSwap;
      },
    });

    t.field("corporateSwapAdded", {
      type: "CorporateSwap",
      subscribe: async (payload, args, ctx) => {
        const session = getSession(ctx, getSocketUserSession);
        return pipe(
          ctx.pubsub.asyncIterator("SWAP_CORPORATE_ADDED"),
          map((payload) => payload.swapCorporateAdded),
          filter((swapCorporateAdded) => {
            return swapCorporateAdded.sessionId === session.id;
          })
        );
      },
      resolve: (payload) => {
        return payload.createdSwapCorporate;
      },
    });

    t.field("swapCorporateDealAdded", {
      type: "SwapCorporateDeal",
      subscribe: async (payload, args, ctx) => {
        const session = getSession(ctx, getSocketUserSession);
        return pipe(
          ctx.pubsub.asyncIterator("SWAP_CORPORATE_DEAL_ADDED"),
          map((payload) => payload.swapCorporateDealAdded),
          filter((swapCorporateDealAdded) => {
            return swapCorporateDealAdded.sessionId === session.id;
          })
        );
      },
      resolve: (payload) => {
        return payload.createdSwapCorporateDeal;
      },
    });
    t.list.field("fairValue", {
      type: "MmkFairValue",
      subscribe: (payload, args, ctx) => {
        const id = parseInt(getUserSessionId(ctx, getSocketUserSession), 10);
        const session = getSession(ctx, getSocketUserSession);
        return pipe(
          ctx.pubsub.asyncIterator("FairValue"),
          map((payload) => payload.fairValue),
          filter((fairValue) => {
            return fairValue[0].sessionId === session.id;
          })
        );
      },
      resolve: (fairValue) => {
        return fairValue;
      },
    });
    /* *************************************** HEDGED SUBSCRIPTIONS ************************************************** */

    t.field("hedged", {
      type: "Hedged",
      subscribe: async (payload, args, ctx) => {
        const session = getSession(ctx, getSocketUserSession);
        return pipe(
          ctx.pubsub.asyncIterator("HEDGED"),
          filter((payload) => {
            return payload.sessionId === session.id;
          })
        );
      },
      resolve: (payload) => {
        return payload.createdHedged;
      },
    });
  },
});

module.exports = { Subscription };
