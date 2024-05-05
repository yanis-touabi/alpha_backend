const { getUserSession, getSocketUserSession } = require("../auth/jwt.js");
const { GraphQLError } = require("graphql");




const getSocketUserSessionId = (context) => {
  userData = getSocketUserSession(context);
  userSessionId = userData.userSessionId;
  return userSessionId; // Return the user ID
};

const getSocketSession = (context) => {
  userData = getSocketUserSession(context);
  if (!userData) {
    return new GraphQLError("invalid Token");
  }
  session = userData.user.session;
  return session; // Return the user ID
};

const getSocketUserId = (context) => {
  userData = getSocketUserSession(context);
  if (!userData) {
    return new GraphQLError("invalid Token");
  }
  user = userData.user.user;
  return user.id; // Return the user ID
};

const getSocketUser = (context) => {
  userData = getSocketUserSession(context);
  if (!userData) {
    return new GraphQLError("Invalid Token");
  }
  user = userData.user.user;
  return user;
};



const getUserSessionId = (context) => {
  userData = getUserSession(context);
  userSessionId = userData.userSessionId;
  return userSessionId; // Return the user ID
};

const getSession = (context) => {
  userData = getUserSession(context);
  if (!userData) {
    return new GraphQLError("invalid Token");
  }
  session = userData.user.session;
  return session; // Return the user ID
};

const getUserId = (context) => {
  userData = getUserSession(context);
  if (!userData) {
    return new GraphQLError("invalid Token");
  }
  user = userData.user.user;
  return user.id; // Return the user ID
};

const getUser = (context) => {
  userData = getUserSession(context);
  if (!userData) {
    return new GraphQLError("Invalid Token");
  }
  user = userData.user.user;
  return user;
};

module.exports = {
  getUserSessionId,
  getSession,
  getUserId,
  getUser,
  getSocketUserSessionId,
  getSocketSession,
  getSocketUserId,
  getSocketUser,
};
