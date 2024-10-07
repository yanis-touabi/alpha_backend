const { PrismaClient } = require('@prisma/client')
const {
  PrismaClient: PrismaClientSqlite,
} = require('../../../prisma_sqlite/client')

const prisma = new PrismaClient()
const sqlite = new PrismaClientSqlite()

module.exports = { prisma, sqlite }
