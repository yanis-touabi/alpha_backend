const { verify, sign } = require('jsonwebtoken')

const APP_SECRET = 'appsecret321'
const REFRECH_SECRET = "alfaRefrech"


function getUserId(context) {
    const authHeader = context.req.headers.authorization
    // console.log(context.req)
    if (authHeader) {
        try {
            const token = authHeader.replace('Bearer ', '')
            const verifiedToken = verify(token, APP_SECRET)
            return verifiedToken && Number(verifiedToken.sub)
        }
        catch (e) {
            return false
        }
    }
}

function getUserIdRefresh(context) {
    const authHeader = context.req.headers.authorization
    if (authHeader) {
        const token = authHeader.replace('Bearer ', '')
        const verifiedToken = verify(token, REFRECH_SECRET)
        return verifiedToken && Number(verifiedToken.sub)
    }
}

function getUserType(context) {
    const authHeader = context.req.headers.authorization
    if (authHeader) {
        const token = authHeader.replace('Bearer ', '')
        const verifiedToken = verify(token, APP_SECRET)
        return verifiedToken && Number(verifiedToken.type)
    }
}



function getUserIdAuth(req) {
    const authHeader = req.get('Authorization')
    if (authHeader) {
        const token = authHeader.replace('Bearer ', '')
        const verifiedToken = verify(token, APP_SECRET)
        return verifiedToken && Number(verifiedToken.userId)
    }
}

function getUserInformation(authHeader) {
    const token = authHeader.replace('Bearer ', '')
    const verifiedToken = verify(token, APP_SECRET)
    return verifiedToken && Number(verifiedToken.userId)
}

function getSocketUserId(context) {
    const authHeader = context.connectionParams.authentication
    if (authHeader) {
        const token = authHeader.replace('Bearer ', '')
        const verifiedToken = verify(token, APP_SECRET)
        return verifiedToken && Number(verifiedToken.sub)
    }
}
function getUserSession(req) {
    const authHeader = req.request.headers.get("authorization");
    if (authHeader) {
        try {
            const token = authHeader.replace("Bearer ", "");
            const verifiedToken = verify(token, APP_SECRET);
            return {
                userSessionId: verifiedToken.sub,
                user: verifiedToken?.user ?? false,
            };
        }
        catch (e) {
            // console.log(e)
            return false
        }
    }
    return false;
}

function getTokenData(context) {
    const authHeader = context.req.headers.authorization
    if (authHeader) {
        const token = authHeader.replace("Bearer ", "");
        const verifiedToken = verify(token, APP_SECRET);
        return verifiedToken;
    }
    return false;
}

function getSocketUserSession(context) {
    const authHeader = context.connectionParams.authentication
    if (authHeader) {
        const token = authHeader.replace("Bearer ", "");
        const verifiedToken = verify(token, APP_SECRET);
        return {
            userSessionId: verifiedToken.sub,
            user: verifiedToken?.user ?? false,
        };
    }
    return false;
}

module.exports = {
    APP_SECRET: APP_SECRET,
    REFRECH_SECRET: REFRECH_SECRET,
    getUserId: getUserId,
    getSocketUserId: getSocketUserId,
    getUserIdAuth: getUserIdAuth,
    getUserInformation: getUserInformation,
    getUserType: getUserType,
    getUserIdRefresh,
    getUserSession,
    getSocketUserSession,
    getTokenData,
}
