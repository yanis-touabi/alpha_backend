const { getUserTeam, getSocketUserTeam } = require('../auth/jwt.js')
const { GraphQLError } = require('graphql')

const getSocketuserTeamId = (context) => {
  userData = getSocketUserTeam(context)
  userTeamId = userData.userTeamId
  return userTeamId // Return the user ID
}

const getSocketSession = (context) => {
  userData = getSocketUserTeam(context)
  if (!userData) {
    return new GraphQLError('invalid Token')
  }
  session = userData.user.session
  console.log('session', session)
  return session // Return the user ID
}

const getSocketUserId = (context) => {
  userData = getSocketUserTeam(context)
  if (!userData) {
    return new GraphQLError('invalid Token')
  }
  user = userData.user.user
  return user.id // Return the user ID
}

const getSocketUser = (context) => {
  userData = getSocketUserTeam(context)
  if (!userData) {
    return new GraphQLError('Invalid Token')
  }
  user = userData.user.user
  return user
}

// function that return the userTeamId from the given token
const getuserTeamId = (context) => {
  userData = getUserTeam(context)
  userTeamId = userData.userTeamId
  return userTeamId // Return the user ID
}

// function that return the current session object from the given token
const getSession = (context) => {
  userData = getUserTeam(context)
  if (!userData) {
    return new GraphQLError('invalid Token')
  }
  session = userData.user.session
  return session // Return the user ID
}

// function that return the userId of the trader from the given token
const getUserId = (context) => {
  userData = getUserTeam(context)
  if (!userData) {
    return new GraphQLError('invalid Token')
  }
  user = userData.user.user
  return user.id // Return the user ID
}

// function that return the user object of the trader from the given token
const getUser = (context) => {
  userData = getUserTeam(context)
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
