const { objectType } = require("nexus");

/**
 * Represents an MmkTransaction in GraphQL.
 * @typedef {object} MmkTransaction
 * @property {int} id - The ID of the MmkTransaction.
 * @property {float} bid - The bid rate.
 * @property {float} ask - The ask rate.
 * @property {int} tenorId - The ID of the tenor associated with this transaction.
 * @property {int} currencyId - The ID of the currency associated with this transaction.
 * @property {int} sessionId - The ID of the session associated with this transaction.
 * @property {Session} Session - The Session associated with this transaction.
 * @property {Currency} Currency - The Currency associated with this transaction.
 * @property {Tenor} Tenor - The Tenor associated with this transaction.
 */
const MmkTransaction = objectType({
  name: "MmkTransaction",
  definition(t) {
    t.int("id");
    t.float("bid");
    t.float("ask");
    t.int("tenorId");
    t.int("currencyId");
    t.int("sessionId");

    t.field("session", {
      type: "Session",
      resolve: (parent, _, context) => {
        context.prisma.mmkTransaction.findUnique({
          where: { id: parent.sessionId },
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
 * Represents an MmkFairValue in GraphQL.
 * @typedef {object} MmkFairValue
 * @property {int} id - The ID of the MmkFairValue.
 * @property {float} fairValue - The fair value.
 * @property {int} sessionId - The ID of the session associated with this fair value.
 * @property {int} tenorId - The ID of the tenor associated with this fair value.
 * @property {int} currencyId - The ID of the currency associated with this fair value.
 * @property {boolean} type - The type of the value (true or false).
 * @property {Session} Session - The Session associated with this fair value.
 * @property {Currency} Currency - The Currency associated with this fair value.
 * @property {Tenor} Tenor - The Tenor associated with this fair value.
 */
const MmkFairValue = objectType({
  name: "MmkFairValue",
  definition(t) {
    t.int("id");
    t.float("ask");
    t.float("bid");
    t.float("buy");
    t.float("sell");
    t.float("defaultDeposit");
    t.float("counterLoan");
    t.float("counterDeposit");
    t.float("defaultLoan");
    t.int("defDepoId");
    t.int("cvLoanId");
    t.int("cvDepoId");
    t.int("defLoanId");
    t.int("spotAskId");
    t.int("spotBidId");
    t.int("sessionId");
    t.int("tenorId");
    t.int("currencyId");

    t.field("session", {
      type: "Session",
      resolve: (parent, _, context) => {
        context.prisma.mmkTransaction.findUnique({
          where: { id: parent.sessionId },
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
 * @property {int} currencyId - The ID of the currency associated with this MmkUserRates.
 * @property {int} userSessionId - The ID of the user session associated with this MmkUserRates.
 * @property {Date} date - The date associated with this MmkUserRates.
 * @property {Tenor} tenor - The Tenor associated with this MmkUserRates.
 * @property {UserSession} userSession - The UserSession associated with this MmkUserRates.
 */
const MmkUserRates = objectType({
  name: "MmkUserRates",
  definition(t) {
    t.int("id");
    t.float("deposit");
    t.float("loan");
    t.int("tenorId");
    t.int("currencyId");
    t.int("userSessionId");
    t.field("date", { type: "DateTime" });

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
          where: { id: parent.currencyId },
        });
      },
    });

    t.field("userSession", {
      type: "UserSession",
      resolve: (parent, _, context) => {
        return context.prisma.userSession.findUnique({
          where: { id: parent.userSessionId },
        });
      },
    });
  },
});

/**
 * Represents an mmkDirectTransaction in GraphQL.
 * @typedef {object} mmkDirectTransaction
 * @property {int} id - The ID of the mmkDirectTransaction.
 * @property {float} amount - The transaction amount.
 * @property {int} transactionId - The ID of the transaction associated with this mmkDirectTransaction.
 * @property {int} mmkUserRateId - The ID of the MmkUserRates associated with this mmkDirectTransaction.
 * @property {int} recipientId - The ID of the recipient user session.
 * @property {MmkUserRates} mmkUserRate - The MmkUserRates associated with this mmkDirectTransaction.
 * @property {UserSession} recipient - The UserSession of the recipient.
 * @property {Transaction} Transaction - The Transaction associated with this mmkDirectTransaction.
 */
const mmkDirectTransaction = objectType({
  name: "MmkDirectTransaction",
  definition(t) {
    t.int("id");
    t.float("amount");
    t.int("transactionId");
    t.int("mmkUserRateId");
    t.int("recipientId");

    t.field("mmkUserRate", {
      type: "MmkUserRates",
      resolve: (parent, _, context) => {
        return context.prisma.mmkUserRates.findUnique({
          where: { id: parent.mmkUserRateId },
        });
      },
    });

    t.field("recipient", {
      type: "UserSession",
      resolve: (parent, _, context) => {
        return context.prisma.userSession.findUnique({
          where: { id: parent.recipientId },
        });
      },
    });

    t.field("transaction", {
      type: "MTransaction",
      resolve: (parent, _, context) => {
        return context.prisma.MTransaction.findUnique({
          where: { id: parent.transactionId },
        });
      },
    });
  },
});

const MTransaction = objectType({
  name: 'MTransaction',
  definition(t) {
    t.nonNull.int('id')
    t.field('type', { type: "Type" })
    t.field("time", { type: "DateTime" })
    t.int('sessionMmkRateId')
    t.nonNull.field('sessionMmkRate', {
      type: 'SessionMmkRate',
      resolve: (parent, _, context) => {
        return context.prisma.sessionMmkRate
          .findUnique({
            where: { id: parent.sessionMmkRateId }
          })
      },
    })
  },
})

const SessionMmkRate = objectType({
  name: 'SessionMmkRate',
  definition(t) {
    t.nonNull.int('id')
    t.float('rate')
    t.int('state')
    t.int('sessionId')
    t.int('currencyId')
    t.int('tenorId')
    t.nonNull.field('currency', {
      type: 'Currency',
      resolve: (parent, _, context) => {
        return context.prisma.currency
          .findUnique({
            where: {
              id: parent.currencyId,
            },
          })
      },
    })
    t.nonNull.field('tenor', {
      type: 'Tenor',
      resolve: (parent, _, context) => {
        return context.prisma.tenor
          .findUnique({
            where: {
              id: parent.tenorId,
            },
          })
      },
    })
    t.nonNull.field('sessionCurrency', {
      type: 'SessionCurrency',
      resolve: (parent, _, context) => {
        return context.prisma.sessionCurrency
          .findUnique({
            where: {
              sessionId_currencyId: {
                sessionId: parent.sessionId,
                currencyId: parent.currencyId,
              }
            },
          })
      },
    })
  },
})
/**
 * Represents an mmkBlotterTransaction in GraphQL.
 * @typedef {object} mmkBlotterTransaction
 * @property {int} transactionId - The ID of the mmkBlotterTransaction.
 * @property {int} transactionType - The type of transaction.
 * @property {float} deposit - The deposit amount.
 * @property {float} loan - The loan amount.
 * @property {int} recipient - The ID of the recipient user session.
 * @property {int} sender - The ID of the sender user session.
 * @property {int} tenorId - The ID of the tenor associated with this transaction.
 * @property {UserSession} recipient - The UserSession of the recipient.
 * @property {UserSession} sender - The UserSession of the sender.
 * @property {Transaction} Transaction - The Transaction associated with this mmkBlotterTransaction.
 * @property {Tenor} tenor - The Tenor associated with this transaction.
 */
const mmkBlotterTransaction = objectType({
  name: "mmkBlotterTransaction",
  definition(t) {
    t.int("transactionId");
    t.int("transactionType");
    t.float("deposit");
    t.float("loan");
    t.int("recipient");
    t.int("sender");
    t.int("tenorId");

    t.field("recipient", {
      type: "UserSession",
      resolve: (parent, _, context) => {
        return context.prisma.userSession.findUnique({
          where: { id: parent.recipient },
        });
      },
    });

    t.field("sender", {
      type: "UserSession",
      resolve: (parent, _, context) => {
        return context.prisma.userSession.findUnique({
          where: { id: parent.sender },
        });
      },
    });

    t.field("transaction", {
      type: "MTransaction",
      resolve: (parent, _, context) => {
        return context.prisma.MTransaction.findUnique({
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

/**
 * Represents BestMmkUserRates in GraphQL.
 * @typedef {object} BestMmkUserRates
 * @property {int} id - The ID of the BestMmkUserRates.
 * @property {boolean} type - The type of the mmk user rates.
 * @property {int} mmkUserRateId - The ID of the MmkUserRates associated with the best mmk user rates.
 * @property {MmkUserRates} MmkUserRates - The MmkUserRates associated with the best mmk user rates.
 */
const BestMmkUserRates = objectType({
  name: "BestMmkUserRates",
  definition(t) {
    t.int("id");
    t.boolean("type");
    t.int("mmkUserRateId");
    t.field("MmkUserRates", {
      type: "MmkUserRates",
      resolve: (parent, _, context) => {
        return context.prisma.FwdRates.findUnique({
          where: { id: parent.mmkUserRateId },
        });
      },
    });
  },
});

/**
 * Represents BestMmkRatesView in GraphQL.
 * @typedef {object} BestMmkRatesView
 * @property {int} id - The ID of the BestMmkRatesView.
 * @property {int} bestMmkRatesHistoryId - The ID of the best MMK rates history associated with these rates.
 * @property {int} mmkUserRateId - The ID of the MmkUserRates associated with the best mmk rates.
 * @property {float} deposit - The deposit amount for the mmk rates.
 * @property {float} loan - The loan amount for the mmk rates.
 * @property {int} currencyId - The ID of the session currency.
 * @property {int} tenorId - The ID of the tenor associated with these mmk rates.
 * @property {int} userSessionId - The ID of the user session.
 * @property {boolean} type - The type of the mmk rates.
 * @property {string} currency - The currency associated with these mmk rates.
 * @property {string} tenor - The tenor associated with these mmk rates.
 * @property {currency} currency - The currency associated with these mmk rates.
 * @property {UserSession} UserSession - The UserSession associated with these mmk rates.
 * @property {Tenor} Tenor - The Tenor associated with these mmk rates.
 */

const BestMmkRatesView = objectType({
  name: "BestMmkRatesView",
  definition(t) {
    t.int("id");
    t.int("mmkUserRateId");
    t.float("deposit");
    t.float("loan");
    t.int("sessionId");
    t.int("currencyId");
    t.int("tenorId");
    t.int("userSessionId");
    t.boolean("type");
    t.int("currencyId");
    t.string("currency");
    t.int("tenrorId");
    t.string("fullname");
    t.int("tenor");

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
 * Represents MmkCorporate in GraphQL.
 * @typedef {object} MmkCorporate
 * @property {int} id - The ID of the MmkCorporate.
 * @property {int} amount - The amount associated with the mmk corporate entity.
 * @property {boolean} finished - Indicates if the corporate transaction is finished.
 * @property {int} tenorId - The ID of the tenor associated with this mmk corporate entity.
 * @property {int} transactionId - The ID of the transaction associated with this mmk corporate entity.
 * @property {Tenor} tenor - The Tenor associated with this mmk corporate entity.
 * @property {Transaction} transaction - The Transaction associated with this mmk corporate entity.
 */
const MmkCorporate = objectType({
  name: "MmkCorporate",
  definition(t) {
    t.int("id");
    t.int("amount");
    t.boolean("finished");
    t.int("tenorId");
    t.int("transactionId");

    t.field("tenor", {
      type: "Tenor", // Assuming you have a Tenor object type defined
      resolve: (parent, _, context) => {
        return context.prisma.Tenor.findUnique({
          where: { id: parent.tenorId },
        });
      },
    });

    t.field("transaction", {
      type: "MTransaction", // Assuming you have a Transaction object type defined
      resolve: (parent, _, context) => {
        return context.prisma.MTransaction.findUnique({
          where: { id: parent.transactionId },
        });
      },
    });
  },
});

/**
 * Represents MmkCorporateDeal in GraphQL.
 * @typedef {object} MmkCorporateDeal
 * @property {int} id - The ID of the MmkCorporateDeal.
 * @property {float} price - The price associated with the deal.
 * @property {int} dealerId - The ID of the dealer involved in the deal.
 * @property {int} corporateId - The ID of the corporate entity involved in the deal.
 * @property {MmkCorporate} corporate - The MmkCorporate associated with the deal.
 * @property {UserSession} dealer - The UserSession representing the dealer involved in the deal.
 */
const MmkCorporateDeal = objectType({
  name: "MmkCorporateDeal",
  definition(t) {
    t.int("id");
    t.float("price");
    t.int("dealerId");
    t.int("corporateId");

    t.field("corporate", {
      type: "MmkCorporate", // Assuming you have a Corporate object type defined
      resolve: (parent, _, context) => {
        return context.prisma.MmkCorporate.findUnique({
          where: { id: parent.corporateId },
        });
      },
    });

    t.field("dealer", {
      type: "UserSession", // Assuming you have a UserSession object type defined
      resolve: (parent, _, context) => {
        return context.prisma.UserSession.findUnique({
          where: { id: parent.dealerId },
        });
      },
    });
  },
});

/**
 * Represents a Blotter MMK in GraphQL.
 * @typedef {object} BlotterMmk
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
const BlotterMmk = objectType({
  name: "BlotterMmk",
  definition(t) {
    t.int("id");
    t.int("transactionId");
    t.boolean("transactionType");
    t.float("deposit");
    t.float("loan");
    t.float("amount");
    t.int("recipientId");
    t.string("fullNameRecipient");
    t.int("senderId");
    t.string("fullNameSender");
    t.int("tenorId");
    t.int("tenor");
    t.boolean("finished");
    t.string("method");
    t.int("currencyId");
    t.int("sessionId");
    t.string("currency");
  },
});

/**
 * Represents MmkCorporateBestDealer in GraphQL.
 * @typedef {object} MmkCorporateBestDealer
 * @property {int} id - The ID of the MmkCorporateBestDealer.
 * @property {float} amount - The amount associated with the dealer's best offer.
 * @property {boolean} finished - Indicates if the corporate deal is finished.
 * @property {int} tenorId - The ID of the tenor associated with the deal.
 * @property {int} transactionId - The ID of the transaction associated with the deal.
 * @property {int} dealerId - The ID of the dealer who provided the best offer.
 * @property {float} price - The price offered by the dealer.
 * @property {int} corporateId - The ID of the corporate entity involved in the deal.
 */
const MmkCorporateBestDealer = objectType({
  name: "MmkCorporateBestDealer",
  definition(t) {
    t.int("id");
    t.float("amount");
    t.boolean("finished");
    t.int("tenorId");
    t.int("transactionId");
    t.int("dealerId");
    t.float("price");
    t.int("corporateId");
  },
});

/**
 * Represents NegotiateMmk in GraphQL.
 * @typedef {object} NegotiateMmk
 * @property {int} id - The ID of the negotiation session.
 * @property {float} amount - The total amount involved in the negotiation.
 * @property {float} loan - The loan amount being negotiated.
 * @property {float} deposit - The deposit amount being negotiated.
 * @property {int} notify - The ID of the entity to be notified.
 * @property {boolean} finished - Indicates if the negotiation session is finished.
 * @property {int} recipientId - The ID of the recipient involved in the negotiation.
 * @property {int} senderId - The ID of the sender involved in the negotiation.
 * @property {int} transactionId - The ID of the transaction associated with the negotiation.
 * @property {int} tenorId - The ID of the tenor associated with the negotiation.
 * @property {currency} currency - The currency associated with the negotiation.
 * @property {UserSession} recipient - The UserSession representing the recipient of the negotiation.
 * @property {UserSession} sender - The UserSession representing the sender of the negotiation.
 * @property {Transaction} transaction - The Transaction associated with the negotiation.
 * @property {Tenor} tenor - The Tenor associated with the negotiation.
 */
const NegotiateMmk = objectType({
  name: "NegotiateMmk",
  definition(t) {
    t.int("id");
    t.float("amount");
    t.float("loan");
    t.float("deposit");
    t.int("notify");
    t.boolean("finished");
    t.int("recipientId");
    t.int("senderId");
    t.int("transactionId");
    t.int("tenorId");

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
      type: "MTransaction",
      resolve: (parent, _, context) => {
        return context.prisma.MTransaction.findUnique({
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


/**
 * Represents Last Mmk User Quotation in GraphQL.
 * @typedef {object} LastMmkUserQotation
 * @property {int} id - The ID of the LastMmkUserQotation entity.
 * @property {float} deposit - The deposit value associated with the LastMmkUserQotation entity.
 * @property {float} loan - The loan value associated with the LastMmkUserQotation entity.
 * @property {int} tenoryId - The ID of the tenor associated with the LastMmkUserQotation entity.
 * @property {int} userSessionId - The ID of the user session associated with the LastMmkUserQotation entity.
 * @property {int} currencyId - The ID of the currency associated with the LastMmkUserQotation entity.
 * @property {int} sessionId - The ID of the session associated with the LastMmkUserQotation entity.
 */
const LastMmkUserQotation = objectType({
  name: "LastMmkUserQotation",
  definition(t) {
    t.int("id");
    t.float("deposit");
    t.float("loan");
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

module.exports = {
  MmkFairValue,
  MmkTransaction,
  MmkUserRates,
  mmkDirectTransaction,
  mmkBlotterTransaction,
  BestMmkUserRates,
  BestMmkRatesView,
  MmkCorporate,
  MmkCorporateDeal,
  BlotterMmk,
  MmkCorporateBestDealer,
  NegotiateMmk,
  LastMmkUserQotation,
  SessionMmkRate,
  MTransaction
};
