const { GraphQLMiddleware } = require('graphql-middleware')

const timingMiddleware = async (resolve, parent, args, context, info) => {
  const start = process.hrtime() // High-resolution timer

  const result = await resolve(parent, args, context, info)

  const [seconds, nanoseconds] = process.hrtime(start)
  const executionTime = (seconds * 1e3 + nanoseconds / 1e6).toFixed(2) // Convert to milliseconds

  if (executionTime > 1000) {
    // Only log if execution time > 1 second
    console.log(
      `⚠️ Slow Function - ${info.parentType.name}.${info.fieldName}: ${executionTime}ms`,
    )
  }

  return result
}

module.exports = timingMiddleware
