const { objectType } = require("nexus");

/**
 * Represents Forward Rates in GraphQL.
 * @typedef {object} FwdRates
 * @property {int} id - The ID of the Forward Rates.
 * @property {int} mmkTransactionId - The related mmkTransaction.
 * @property {int} rateId - The related rate.
 * @property {int} mmkUserRatesId - The related mmkUserRate.
 * @property {int} currencyId - The ID of the associated Session Currency.
 * @property {int} userSessionId - The ID of the associated User Session.
 * @property {int} tenorId - The ID of the associated Tenor.
 * @property {Date} date - The date associated with the Forward Rates.
 * @property {currency} Currency - The Session Currency associated with these rates.
 * @property {userSession} UserSession - The User Session associated with these rates.
 * @property {tenor} Tenor - The Tenor associated with these rates.
 */
const FwdRates = objectType({
  name: "FwdRates",
  definition(t) {
    t.int("id");
    t.int("rateId");
    t.int("mmkUserRatesValueId");
    t.int("mmkUserRatesCvId");
    t.date("date");
  },
});

/**
 * Represents Forward Rates View in GraphQL.
 * @typedef {object} FwdRatesView
 * @property {int} id - The ID of the Forward Rates.
 * @property {float} bid - The bid rate.
 * @property {float} ask - The ask rate.
 * @property {int} currencyId - The ID of the associated Session Currency.
 * @property {int} userSessionId - The ID of the associated User Session.
 * @property {int} tenorId - The ID of the associated Tenor.
 * @property {Date} date - The date associated with the Forward Rates.
 * @property {currency} Currency - The Session Currency associated with these rates.
 * @property {userSession} UserSession - The User Session associated with these rates.
 * @property {tenor} Tenor - The Tenor associated with these rates.
 */
const FwdRatesView = objectType({
  name: "FwdRatesView",
  definition(t) {
    t.int("id");
    t.float("bid");
    t.float("ask");
    t.int("currencyIdValue");
    t.int("currencyIdCv");
    t.int("userSessionId");
    t.int("tenorId");
    t.int("currencyId");
    t.date("date");

    t.field("currencyValue", {
      type: "Currency",
      resolve: (parent, _, context) => {
        return context.prisma.currency.findUnique({
          where: {
            id: parent.currencyIdValue,
          },
        });
      },
    });

    t.field("currencyCv", {
      type: "Currency",
      resolve: (parent, _, context) => {
        return context.prisma.currency.findUnique({
          where: {
            id: parent.currencyIdCv,
          },
        });
      },
    });

    t.field("currency", {
      type: "Currency",
      resolve: (parent, _, context) => {
        return context.prisma.currency.findUnique({
          where: {
            id: parent.currencyId,
          },
        });
      },
    });

    t.field("userSession", {
      type: "UserSession",
      resolve: (parent, _, context) => {
        return context.prisma.UserSession.findUnique({
          where: { id: parent.userSessionId },
        });
      },
    });

    t.field("tenor", {
      type: "Tenor",
      resolve: (parent, _, context) => {
        return context.prisma.Tenor.findUnique({
          where: { id: parent.tenorId },
        });
      },
    });
  },
});

/**
 * Represents an MmkUserRates in GraphQL.
 * @typedef {object} MmkUserRates
 * @property {int} id - The ID of the MmkUserRates.
 * @property {float} deposit - The deposit amount.
 * @property {float} loan - The loan amount.
 * @property {int} tenorId - The ID of the tenor associated with this MmkUserRates.
 * @property {int} currencyId - The ID of the session currency associated with this MmkUserRates.
 * @property {int} userSessionId - The ID of the user session associated with this MmkUserRates.
 * @property {Date} date - The date associated with this MmkUserRates.
 * @property {tenor} tenor - The Tenor associated with this MmkUserRates.
 * @property {currency} currency - The currency associated with this MmkUserRates.
 * @property {userSession} userSession - The UserSession associated with this MmkUserRates.
 */


/**
 * Represents the Best Forward Rates in GraphQL.
 * @typedef {object} BestFwdRates
 * @property {int} id - The ID of the Best Forward Rates.
 * @property {boolean} type - The type of (1 sell, 0 buy).
 * @property {int} fwdRatesId - The ID of the associated Forward Rates.
 * @property {fwdRates} FwdRates - The Forward Rates associated with these best rates.
 */
const BestFwdRates = objectType({
  name: "BestFwdRates",
  definition(t) {
    t.int("id");
    t.boolean("type");
    t.int("fwdRatesId");
    t.field("fwdRates", {
      type: "FwdRates",
      resolve: (parent, _, context) => {
        return context.prisma.FwdRatesView.findUnique({
          where: { id: parent.fwdRatesId },
        });
      },
    });
  },
});

/**
 * Represents a Blotter Forward in GraphQL.
 * @typedef {object} BlotterForward
 * @property {number} transactionId - The ID of the associated transaction.
 * @property {boolean} transactionType - The type of the transaction.
 * @property {number} bid - The bid amount.
 * @property {number} ask - The ask amount.
 * @property {number} recipient - The ID of the recipient.
 * @property {string} fullNameRecipient - The full name of the recipient.
 * @property {number} sender - The ID of the sender.
 * @property {string} fullNameSender - The full name of the sender.
 * @property {number} tenorId - The ID of the tenor.
 * @property {number} tenor - The tenor of the forward.
 * @property {boolean} finished - Indicates whether the forward is finished.
 * @property {string} method - The method of the forward.
 * @property {boolean} isHedged - Indicates whether the forward is hedged.
 * @property {number} currencyId - The ID of the currency.
 * @property {string} currency - The currency of the forward.
 */
const BlotterForward = objectType({
  name: "BlotterForward",
  definition(t) {
    t.int("transactionId");
    t.boolean("transactionType");
    t.float("bid");
    t.float("ask");
    t.float("amount");
    t.int("recipientId");
    t.string("fullNameRecipient");
    t.int("senderId");
    t.string("fullNameSender");
    t.int("tenorId");
    t.int("tenor");
    t.boolean("finished");
    t.string("method");
    t.boolean("isHedged");
    t.int("currencyId");
    t.int("hedgedId");
    t.string("currency");
    t.field("time", { type: "DateTime" })
    t.boolean("isDeposit");
    t.boolean("isLoan");
    t.boolean("isSpot");

    t.field("recipient", {
      type: "UserSession",
      resolve: (parent, _, context) => {
        return context.prisma.UserSession.findUnique({
          where: { id: parent.recipient },
        });
      },
    });

    t.field("sender", {
      type: "UserSession",
      resolve: (parent, _, context) => {
        return context.prisma.UserSession.findUnique({
          where: { id: parent.sender },
        });
      },
    });
  },
});

/**
 * Represents a view of the Best Forward Rates in GraphQL.
 * @typedef {object} BestFwdRatesView
 * @property {int} id - The ID of the Best Forward Rates View.
 * @property {int} bestFwdRatesHistoryId - The ID of the associated Best Forward Rates history.
 * @property {int} fwdRatesId - The ID of the associated Forward Rates.
 * @property {float} bid - The bid amount.
 * @property {float} ask - The ask amount.
 * @property {int} currencyId - The ID of the Session Currency.
 * @property {int} SessionId - The ID of the Session.
 * @property {int} tenorId - The ID of the Tenor.
 * @property {int} userSessionId - The ID of the User Session.
 * @property {boolean} type - The type of rates.
 * @property {currency} Currency - The Currency associated with these rates.
 * @property {userSession} UserSession - The User Session associated with these rates.
 * @property {tenor} Tenor - The Tenor associated with these rates.
 */
const BestFwdRatesView = objectType({
  name: "BestFwdRatesView",
  definition(t) {
    t.int("id");
    t.int("bestFwdRatesHistoryId");
    t.int("fwdRatesId");
    t.float("bid");
    t.float("ask");
    t.int("tenorId");
    t.int("sessionId");
    t.int("userSessionId");
    t.int("currencyId");
    t.boolean("type");
    t.string("fullname");

    t.field("currency", {
      type: "Currency",
      resolve: (parent, _, context) => {
        return context.prisma.currency.findUnique({
          where: {
            id: parent.currencyId,
          },
        });
      },
    });
    t.field("userSession", {
      type: "UserSession",
      resolve: (parent, _, context) => {
        return context.prisma.UserSession.findUnique({
          where: { id: parent.userSessionId },
        });
      },
    });
    t.field("tenor", {
      type: "Tenor",
      resolve: (parent, _, context) => {
        return context.prisma.Tenor.findUnique({
          where: { id: parent.tenorId },
        });
      },
    });
    t.field("session", {
      type: "Session",
      resolve: (parent, _, context) => {
        return context.prisma.Session.findUnique({
          where: { id: parent.sessionId },
        });
      },
    });

  },
});

/**
 * Represents a Direct Forward in GraphQL.
 * @typedef {object} DirectForward
 * @property {int} id - The ID of the Direct Forward.
 * @property {boolean} type - The type of the transaction.
 * @property {int} transactionId - The ID of the associated transaction.
 * @property {int} currency - The ID of the Session Currency.
 * @property {int} FwdRatesId - The ID of the associated Forward Rates.
 * @property {int} recipientId - The ID of the recipient.
 * @property {currency} Currency - The Session Currency associated with this direct forward.
 * @property {transaction} Transaction - The Transaction associated with this direct forward.
 * @property {fwdRates} FwdRates - The Forward Rates associated with this direct forward.
 * @property {userSession} UserSession - The User Session associated with this direct forward.
 */

const DirectForward = objectType({
  name: "DirectForward",
  definition(t) {
    t.int("id");
    t.float("amount");
    t.boolean("type");
    t.int("transactionId");
    t.int("FwdRatesId");
    t.int("recipientId");

    t.field("transaction", {
      type: "FwdTransaction",
      resolve: (parent, _, context) => {
        return context.prisma.fwdTransaction.findUnique({
          where: { id: parent.transactionId },
        });
      },
    });

    t.field("fwdRates", {
      type: "FwdRatesView",
      resolve: (parent, _, context) => {
        return context.prisma.FwdRatesView.findUnique({
          where: { id: parent.FwdRatesId },
        });
      },
    });

    t.field("recipient", {
      type: "UserSession",
      resolve: (parent, _, context) => {
        return context.prisma.UserSession.findUnique({
          where: { id: parent.recipientId },
        });
      },
    });
  },
});

const FwdNegotiateSession = objectType({
  name: "FwdNegotiateSession",
  definition(t) {
    t.int("negotiateForwardId");
    t.int("transactionId");
    t.int("sessionRateId");
    t.int("currencyId");
    t.int("sessionId");
  },
});

/**
 * Represents Last Forward User Quotation in GraphQL.
 * @typedef {object} LastFwdUserQotation
 * @property {int} id - The ID of the LastFwdUserQotation entity.
 * @property {float} bid - The bid value associated with the LastFwdUserQotation entity.
 * @property {float} ask - The ask value associated with the LastFwdUserQotation entity.
 * @property {int} tenorId - The ID of the tenor associated with the LastFwdUserQotation entity.
 * @property {int} userSessionId - The ID of the user session associated with the LastFwdUserQotation entity.
 * @property {int} currencyId - The ID of the currency associated with the LastFwdUserQotation entity.
 * @property {int} sessionId - The ID of the session associated with the LastFwdUserQotation entity.
 */
const LastFwdUserQotation = objectType({
  name: "LastFwdUserQotation",
  definition(t) {
    t.int("id");
    t.float("bid");
    t.float("ask");
    t.float("buy");
    t.float("sell");
    t.float("cvDeposit");
    t.float("vLoan");
    t.float("vDeposit");
    t.float("cvLoan");
    t.int("tenorId");
    t.int("userSessionId");
    t.int("currencyId");
    t.int("sessionId");

    t.field("userSession", {
      type: "UserSession",
      resolve: (parent, _, context) => {
        return context.prisma.UserSession.findUnique({
          where: { id: parent.userSessionId },
        });
      },
    });

    t.field("tenor", {
      type: "Tenor",
      resolve: (parent, _, context) => {
        return context.prisma.Tenor.findUnique({
          where: { id: parent.tenorId },
        });
      },
    });
    t.field("currency", {
      type: "Currency",
      resolve: (parent, _, context) => {
        return context.prisma.currency.findUnique({
          where: {
            id: parent.currencyId,
          },
        });
      },
    });
  },
});

// const FwdRatesSession = objectType({
//   name: "FwdRatesSession",
//   definition(t) {
//     t.int("fwdRatesId");
//     t.int("transactionId");
//     t.int("sessionRateId");
//     t.int("sessionCurrencyId");
//     t.int("sessionId");
//   },
// });

/**
 * Represents a Negotiate Forward in GraphQL.
 * @typedef {object} NegotiateForward
 * @property {int} id - The ID of the Negotiate Forward.
 * @property {float} amount - The amount of the negotiation.
 * @property {float} ask - The ask rate.
 * @property {float} bid - The bid rate.
 * @property {int} notify - The notification setting.
 * @property {boolean} finished - Indicates whether the negotiation is finished.
 * @property {int} recipientId - The ID of the recipient.
 * @property {int} senderId - The ID of the sender.
 * @property {int} transactionId - The ID of the associated transaction.
 * @property {int} tenorId - The ID of the associated tenor.
 * @property {currency} Currency - The Session Currency associated with this negotiation.
 * @property {userSession} recipient - The User Session associated with the recipient.
 * @property {userSession} sender - The User Session associated with the sender.
 * @property {transaction} transaction - The Transaction associated with this negotiation.
 * @property {tenor} tenor - The Tenor associated with this negotiation.
 */
const NegotiateForward = objectType({
  name: "NegotiateForward",
  definition(t) {
    t.int("id");
    t.float("amount");
    t.float("ask");
    t.float("bid");
    t.int("notify");
    t.boolean("finished");
    t.int("recipientId");
    t.int("senderId");
    t.int("transactionId");
    t.int("tenorId");
    t.field("date", { type: "DateTime" });

    t.field("recipient", {
      type: "UserSession",
      resolve: (parent, _, context) => {
        return context.prisma.UserSession.findUnique({
          where: { id: parent.recipientId },
        });
      },
    });

    t.field("sender", {
      type: "UserSession",
      resolve: (parent, _, context) => {
        return context.prisma.UserSession.findUnique({
          where: { id: parent.senderId },
        });
      },
    });

    t.field("transaction", {
      type: "FwdTransaction",
      resolve: (parent, _, context) => {
        return context.prisma.fwdTransaction.findUnique({
          where: { id: parent.transactionId },
        });
      },
    });

    t.field("tenor", {
      type: "Tenor",
      resolve: (parent, _, context) => {
        return context.prisma.Tenor.findUnique({
          where: { id: parent.tenorId },
        });
      },
    });
  },
});


const Transaction = objectType({
  name: 'FwdTransaction',
  definition(t) {
    t.nonNull.int('id')
    t.field('type', { type: "Type" })
    t.field("time", { type: "DateTime" })
    t.field("direct", {
      type: 'DirectForward',
      resolve: (parent, _, context) => {
        return context.prisma.directForward
          .findFirst({
            where: { transactionId: parent.id || undefined },
          })
      },
    })
    t.field("negociate", {
      type: 'NegotiateForward',
      resolve: (parent, _, context) => {
        return context.prisma.negotiateForward
          .findFirst({
            where: { transactionId: parent.id || undefined },
          })
      },
    })
    t.field("corporate", {
      type: 'ForwardCorporate',
      resolve: (parent, _, context) => {
        return context.prisma.forwardCorporate
          .findFirst({
            where: { transactionId: parent.id || undefined },
          })
      },
    })
  },
})

module.exports = {
  Transaction,
  FwdRates,
  FwdRatesView,
  DirectForward,
  NegotiateForward,
  BestFwdRates,
  BestFwdRatesView,
  BlotterForward,
  FwdNegotiateSession,
  LastFwdUserQotation,
};
