const { verify } = require('jsonwebtoken')

const APP_SECRET = 'appsecret321'
const REFRECH_SECRET = 'alfaRefrech'

// this function return the userTeamId from the token if trader
// return the adminId if Admin
function getUserId(context) {
  const authHeader = context.req.headers.authorization
  try {
    if (authHeader) {
      const token = authHeader.replace('Bearer ', '')
      const verifiedToken = verify(token, APP_SECRET)
      return verifiedToken && Number(verifiedToken.sub)
    }
  } catch (e) {
    return false
  }
}

// get the userTeamId from the refresh token
function getUserIdRefresh(context) {
  const authHeader = context.req.headers.authorization
  if (authHeader) {
    try {
      const token = authHeader.replace('Bearer ', '')
      const verifiedToken = verify(token, REFRECH_SECRET)
      return verifiedToken && Number(verifiedToken.sub)
    } catch (e) {
      console.log('error', e)
    }
  }
}

// (admin) --> return the type of the admin
function getUserType(context) {
  const authHeader = context.req.headers.authorization
  if (authHeader) {
    const token = authHeader.replace('Bearer ', '')
    const verifiedToken = verify(token, APP_SECRET)
    return verifiedToken && Number(verifiedToken.type)
  }
}

// get the userId from from the token
function getUserIdAuth(context) {
  const authHeader = context.req.headers.authorization
  if (authHeader) {
    const token = authHeader.replace('Bearer ', '')
    const verifiedToken = verify(token, APP_SECRET)
    return verifiedToken && Number(verifiedToken.user.userId)
  }
}

// function getUserInformation(authHeader) {
//   const token = authHeader.replace('Bearer ', '')
//   const verifiedToken = verify(token, APP_SECRET)
//   return verifiedToken && Number(verifiedToken.userId)
// }

function getSocketUserId(context) {
  const authHeader = context.connectionParams.authentication
  if (authHeader) {
    const token = authHeader.replace('Bearer ', '')
    const verifiedToken = verify(token, APP_SECRET)
    return verifiedToken && Number(verifiedToken.sub)
  }
}

// return an object which contains the userTeamId + userTeam object
function getUserTeam(req) {
  const authHeader = req.request.headers.get('authorization')
  if (authHeader) {
    try {
      const token = authHeader.replace('Bearer ', '')
      const verifiedToken = verify(token, APP_SECRET)
      return {
        userTeamId: verifiedToken.sub,
        user: verifiedToken?.user ?? false,
      }
    } catch (e) {
      // console.log(e)
      return false
    }
  }
  return false
}

function getTokenData(context) {
  const authHeader = context.req.headers.authorization
  if (authHeader) {
    const token = authHeader.replace('Bearer ', '')
    const verifiedToken = verify(token, APP_SECRET)
    return verifiedToken
  }
  return false
}

// get the userTeamId + the userTeam object
function getSocketUserTeam(context) {
  const authHeader = context.connectionParams.authentication
  if (authHeader) {
    const token = authHeader.replace('Bearer ', '')
    const verifiedToken = verify(token, APP_SECRET)
    return {
      userTeamId: verifiedToken.sub,
      user: verifiedToken?.user ?? false,
    }
  }
  return false
}

// this function return the userId + the user object
// function getUserAccount(context) {
//   const authHeader = context.req.headers.authorization
//   if (authHeader) {
//     const token = authHeader.replace('Bearer ', '')
//     const verifiedToken = verify(token, APP_SECRET)
//     return {
//       userId: verifiedToken.userAccount.id,
//       user: verifiedToken?.user ?? false,
//     }
//   }
//   return false
// }

module.exports = {
  APP_SECRET: APP_SECRET,
  REFRECH_SECRET: REFRECH_SECRET,
  getUserId: getUserId,
  getSocketUserId: getSocketUserId,
  getUserIdAuth: getUserIdAuth,
  // getUserInformation: getUserInformation,
  getUserType: getUserType,
  getUserIdRefresh,
  getUserTeam,
  getSocketUserTeam,
  getTokenData,
}
