const { getUserSession, getSocketUserSession } = require('../auth/jwt.js')
const { GraphQLError } = require('graphql')

const getSocketuserTeamId = (context) => {
  userData = getSocketUserSession(context)
  userTeamId = userData.userTeamId
  return userTeamId // Return the user ID
}

const getSocketSession = (context) => {
  userData = getSocketUserSession(context)
  if (!userData) {
    return new GraphQLError('invalid Token')
  }
  session = userData.user.session
  return session // Return the user ID
}

const getSocketUserId = (context) => {
  userData = getSocketUserSession(context)
  if (!userData) {
    return new GraphQLError('invalid Token')
  }
  user = userData.user.user
  return user.id // Return the user ID
}

const getSocketUser = (context) => {
  userData = getSocketUserSession(context)
  if (!userData) {
    return new GraphQLError('Invalid Token')
  }
  user = userData.user.user
  return user
}

const getuserTeamId = (context) => {
  userData = getUserSession(context)
  userTeamId = userData.userTeamId
  return userTeamId // Return the user ID
}

const getSession = (context) => {
  userData = getUserSession(context)
  if (!userData) {
    return new GraphQLError('invalid Token')
  }
  session = userData.user.session
  return session // Return the user ID
}

const getUserId = (context) => {
  userData = getUserSession(context)
  if (!userData) {
    return new GraphQLError('invalid Token')
  }
  user = userData.user.user
  return user.id // Return the user ID
}

const getUser = (context) => {
  userData = getUserSession(context)
  if (!userData) {
    return new GraphQLError('Invalid Token')
  }
  user = userData.user.user
  return user
}

module.exports = {
  getuserTeamId,
  getSession,
  getUserId,
  getUser,
  getSocketuserTeamId,
  getSocketSession,
  getSocketUserId,
  getSocketUser,
}
