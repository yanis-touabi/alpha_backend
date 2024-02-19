const {
    extendType,
    mutationType,
    intArg,
    booleanArg,
    floatArg,
    nonNull,
} = require('nexus')
const { prisma } = require('../../../context.js')
const { GraphQLError } = require('graphql')
const { getUserSessionId, getSession } = require('../../../utils/index.js')
const { updateMmkScore } = require('../../../utils/types.js')

/**
 * @namespace CorporateMmk
 */

const corporateQuery = extendType({
    type: 'Query',
    definition(t) {
        /**
         * Retrieves a list of all completed phone call transactions in the corporate context.
         * @returns {MmkCorporate[]} List of completed phone call transactions.
         * @memberOf CorporateMmk
         * @name BlotterMmk
         * @function
         */
        t.list.field('loadMmkSessionCorporate', {
            type: 'MmkBlotter',
            args: {
                sessionId: intArg(),
            },
            resolve: async (_, args, context) => {
                const phoneCalls = await context.prisma.mmkBlotter.findMany({
                    where: {
                        market: 'CORPORATE',
                        sessionId: args.sessionId,
                    },
                })
                return phoneCalls
            },
        })
        /**
         * Retrieves a list of completed Corporate Mmk transactions.
         * @param {boolean} [transactionType] - Filter by transaction type.
         * @returns {BlotterMmk[]} List of completed Corporate Mmk transactions.
         * @throws {GraphQLError} Throws an error if the user session is invalid.
         * @memberOf CorporateMmk
         * @name loadUserMmkCorporateDeal
         * @function
         */

        t.nonNull.list.nonNull.field('loadMmkCalls', {
            type: 'MmkBestDealers',
            resolve: async (_, args, context) => {
                const session = getSession(context)
                const phoneCalls = await context.prisma.mmkBestDealers.findMany({
                    where: {
                        sessionId: session.id,
                        finished: false
                    }
                })
                return phoneCalls
                // console.log(value)
            },
        })

        t.list.field('loadMmkUserCorporate', {
            type: 'MmkBlotter',
            args: {
                action: booleanArg(),
            },
            resolve: async (_, args, context) => {
                // get the userSeesionId of the user
                const userSessionId = getUserSessionId(context)
                if (!userSessionId) {
                    return new GraphQLError('invalid Token')
                }

                const loadMmkCorporateDeal =
                    await context.prisma.mmkBlotter.findMany({
                        where: {
                            recipientId: userSessionId,
                            market: 'CORPORATE',
                        },
                    })

                return loadMmkCorporateDeal
            },
        })
    },
})

const CorporateMutation = extendType({
    type: 'Mutation',
    definition(t) {
        /**
         * Creates a new corporate mmk transaction.
         *
         * @param {int} args.amount - The amount of the mmk transaction.
         * @param {int} args.tenorId - The ID of the tenor.
         * @param {int} args.currencyId - The ID of the currency.
         * @param {boolean} args.type - The type of the transaction (true = SELL, false = BUY).
         * @returns {MmkCorporate} The newly created corporate mmk transaction.
         * @memberOf CorporateMmk
         * @name addCorporateMmk
         * @function
         */
        t.field('createMmkCorporate', {
            type: 'SpotBestDealers', // Assuming you have a MmkCorporate object type defined
            args: {
                amount: nonNull(intArg()),
                tenorId: nonNull(intArg()),
                currencyId: nonNull(intArg()),
                type: nonNull(booleanArg()),
                sessionId: nonNull(intArg()),
            },
            resolve: async (_, args, context) => {
                // Create a new Transaction
                const sessionRate = await context.prisma.mmkLastSessionRate.findFirst({
                    where: {
                        currencyId: args.currencyId,
                        tenorId: args.tenorId,
                        sessionId: args.sessionId
                    },
                })

                // Create a new Transaction
                let askId = null
                let bidId = null
                const bestMarket = await context.prisma.mmkBestMarketRate.findMany({
                    where: {
                        sessionId: args.sessionId,
                        currencyId: args.currencyId,
                        tenorId: args.tenorId,
                    }
                })
                bestMarket.map((v) => {
                    if (v.type) {
                        bidId = v.id
                    }
                    else {
                        askId = v.id
                    }
                })

                const transaction = await context.prisma.mmkTransaction.create({
                    data: {
                        type: args.type,
                        sessionMmkRateId: sessionRate.id, // Use the sessionRateId obtained from the previous step
                        bestMmkRateLoanId: askId,
                        bestMmkRateDepositId: bidId,
                    },
                })
                // Use Prisma to create a new MmkCorporate record
                const createdMmkCorporate = await context.prisma.mmkCorporate.create({
                    data: {
                        amount: args.amount,
                        finished: false,
                        tenorId: args.tenorId,
                        transactionId: transaction.id,
                    },
                })

                const createdMmk = await context.prisma.mmkBestDealers.findUnique({
                    where: {
                        id: createdMmkCorporate.id
                    },
                })
                context.pubsub.publish('MMK_CORPORATE', {
                    data: createdMmk,
                    id: 0
                })

                const delayInMilliseconds = 180000 // 60 seconds

                setTimeout(async () => {
                    // Update the "finished" field to true after the delay
                    await context.prisma.mmkCorporate.update({
                        where: {
                            id: createdMmkCorporate.id,
                        },
                        data: { finished: true },
                    })

                    const blotter = await context.prisma.mmkBlotter.findUnique({
                        where: {
                            id: createdMmkCorporate.transactionId,
                        },
                    })
                    context.pubsub.publish('MMK_CORPORATE', {
                        data: {
                            ...createdMmk,
                            finished: true
                        },
                        id: 0
                    })
                    if (blotter) {
                        context.pubsub.publish('MMK_BLOTTER', {
                            data: blotter,
                            senderId: blotter.recipientId,
                        })
                    }
                    if (blotter) {
                        await updateMmkScore({
                            prisma: context.prisma,
                            usersId: [{
                                id: blotter.recipientId,
                                type: blotter.action
                            }],
                            price: blotter.action ? blotter.deposit : blotter.loan,
                            amount: blotter.amount,
                            currencyId: blotter.currencyId,
                            tenorId: blotter.tenorId,
                            market: 1
                        })
                        context.pubsub.publish('SPOT_BLOTTER', {
                            data: blotter,
                            senderId: blotter.recipientId,
                        })
                    }
                }, delayInMilliseconds)


                return createdMmk
            },
        })
        /**
         * Creates a new deal for a corporate mmk transaction.
         *
         * @param {float} args.price - The price of the deal.
         * @param {int} args.corporateId - The ID of the corporate mmk transaction.
         *
         * @returns {MmkCorporateDeal} The newly created corporate mmk deal.
         * @memberOf CorporateMmk
         * @name addCorporateDealMmk
         * @function
         */
        t.field('addMmkCorporateDeal', {
            type: 'MmkBestDealers', // Assuming you have a MmkCorporateDeal object type defined
            args: {
                price: nonNull(floatArg()),
                corporateId: nonNull(intArg()),
            },
            resolve: async (_, args, context) => {
                // fetch the dealerId
                const dealerId = getUserSessionId(context)

                // Use Prisma to query the MmkCorporate record with the provided corporateId
                const mmkCorporate =
                    await context.prisma.mmkCorporate.findUnique({
                        where: {
                            id: args.corporateId,
                        },
                    })
                if (mmkCorporate.finished) {
                    // Return a new GraphQLError to create a GraphQL error
                    return new GraphQLError('This Corporate is finished')
                }

                // Use Prisma to create a new MmkCorporateDeal record
                await context.prisma.mmkCorporateDeal.create({
                    data: {
                        price: args.price,
                        dealerId: dealerId,
                        corporateId: args.corporateId,
                    },
                })

                const createdMmk =
                    await context.prisma.mmkBestDealers.findFirst({
                        where: {
                            id: args.corporateId,
                        }
                    })
                if (createdMmk.dealerId == dealerId) {
                    context.pubsub.publish('MMK_CORPORATE', {
                        data: createdMmk,
                        id: dealerId
                    })
                }

                return createdMmk
            },
        })
    },
})

module.exports = {
    CorporateMutation,
    corporateQuery,
}
