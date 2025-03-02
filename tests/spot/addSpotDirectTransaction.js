import http from 'k6/http'
import { check } from 'k6'

// Define load test stages
export let options = {
  stages: [
    { duration: '1m', target: 1 }, // Ramp up to 20 users over 1 minute
    { duration: '5m', target: 1 }, // Stay at 50 users for 5 minutes
    { duration: '1m', target: 0 }, // Ramp down to 0 users over 1 minute
  ],
}

// GraphQL endpoint
const GRAPHQL_ENDPOINT = 'http://finnalfa.local:4000/graphql'

// List of tokens
const tokens = [
  'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjIsInVzZXIiOnsiaWQiOjIsInVzZXJJZCI6MiwidGVhbUlkIjoyLCJpc0xvZ2dlZEluIjp0cnVlLCJsb2dpbiI6dHJ1ZSwiaXNCYW5uZWQiOmZhbHNlLCJjcmVhdGlvbkRhdGUiOiIyMDI1LTAyLTA2VDEzOjI0OjMxLjYyMVoiLCJ1c2VyIjp7ImlkIjoyLCJmdWxsbmFtZSI6ImEiLCJlbWFpbCI6ImFAZ21haWwuY29tIiwicGFzcyI6IjEyMzQ1Njc4IiwiYmFuZWQiOmZhbHNlLCJwaG9uZSI6NjY5Nzg4MDg2LCJyb2xlIjp0cnVlLCJjcmVhdGVkIjoiMjAyNS0wMi0wNlQxMzoxNzo1NS43NjRaIiwibGFzdExvZ2luIjoiMjAyNS0wMi0wNlQxMzoxNzo1NS43NjRaIn0sInVzZXJUZWFtUHJpdmlsZWdlIjpbeyJpZCI6NSwibWFya2V0SWQiOjIsInVzZXJUZWFtSWQiOjIsImlzUGxheWVyIjpmYWxzZSwiY2FuRGlyZWN0IjpmYWxzZSwiY2FuTmVnb3RpYXRlIjpmYWxzZSwiY2FuQ29ycG9yYXRlIjpmYWxzZSwiY3JlYXRlZCI6IjIwMjUtMDItMDZUMTM6MjQ6MzEuNjI0WiJ9LHsiaWQiOjYsIm1hcmtldElkIjozLCJ1c2VyVGVhbUlkIjoyLCJpc1BsYXllciI6ZmFsc2UsImNhbkRpcmVjdCI6ZmFsc2UsImNhbk5lZ290aWF0ZSI6ZmFsc2UsImNhbkNvcnBvcmF0ZSI6ZmFsc2UsImNyZWF0ZWQiOiIyMDI1LTAyLTA2VDEzOjI0OjMxLjYyNFoifSx7ImlkIjo0LCJtYXJrZXRJZCI6MSwidXNlclRlYW1JZCI6MiwiaXNQbGF5ZXIiOnRydWUsImNhbkRpcmVjdCI6dHJ1ZSwiY2FuTmVnb3RpYXRlIjp0cnVlLCJjYW5Db3Jwb3JhdGUiOnRydWUsImNyZWF0ZWQiOiIyMDI1LTAyLTA2VDEzOjI0OjMxLjYyNFoifV0sInNlc3Npb24iOnsiaWQiOjEsIm5hbWUiOiJzZXNzaW9uIEEiLCJkZWZhdWx0Q3VycmVuY3lJZCI6MSwibWFya2V0cyI6W3sibWFya2V0Ijp7ImlkIjoxLCJuYW1lIjoiU3BvdCIsImxpbmsiOiJzcG90In19XX19LCJlbWFpbCI6ImFAZ21haWwuY29tIiwidHlwZSI6MCwiaXNTZWNvbmRGYWN0b3JBdXRoZW50aWNhdGVkIjpmYWxzZSwiaWF0IjoxNzM4ODQ4MzM0LCJleHAiOjE3Mzg5MzQ3MzR9.KPfnKxX_-zJwFHKQyeeMDF1kqn3Dr_5w0faJ6Hb8lrM',
  'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjQsInVzZXIiOnsiaWQiOjQsInVzZXJJZCI6MjEsInRlYW1JZCI6MywiaXNMb2dnZWRJbiI6dHJ1ZSwibG9naW4iOnRydWUsImlzQmFubmVkIjpmYWxzZSwiY3JlYXRpb25EYXRlIjoiMjAyNS0wMi0wNlQxNDowMDozMS4xODlaIiwidXNlciI6eyJpZCI6MjEsImZ1bGxuYW1lIjoidCIsImVtYWlsIjoidEBnbWFpbC5jb20iLCJwYXNzIjoiMTIzNDU2NzgiLCJiYW5lZCI6ZmFsc2UsInBob25lIjo2Njk3ODgwODYsInJvbGUiOnRydWUsImNyZWF0ZWQiOiIyMDI1LTAyLTA2VDEzOjE3OjU1Ljc2NFoiLCJsYXN0TG9naW4iOiIyMDI1LTAyLTA2VDEzOjE3OjU1Ljc2NFoifSwidXNlclRlYW1Qcml2aWxlZ2UiOlt7ImlkIjoxMSwibWFya2V0SWQiOjIsInVzZXJUZWFtSWQiOjQsImlzUGxheWVyIjpmYWxzZSwiY2FuRGlyZWN0IjpmYWxzZSwiY2FuTmVnb3RpYXRlIjpmYWxzZSwiY2FuQ29ycG9yYXRlIjpmYWxzZSwiY3JlYXRlZCI6IjIwMjUtMDItMDZUMTQ6MDA6MzEuMTkyWiJ9LHsiaWQiOjEyLCJtYXJrZXRJZCI6MywidXNlclRlYW1JZCI6NCwiaXNQbGF5ZXIiOmZhbHNlLCJjYW5EaXJlY3QiOmZhbHNlLCJjYW5OZWdvdGlhdGUiOmZhbHNlLCJjYW5Db3Jwb3JhdGUiOmZhbHNlLCJjcmVhdGVkIjoiMjAyNS0wMi0wNlQxNDowMDozMS4xOTJaIn0seyJpZCI6MTAsIm1hcmtldElkIjoxLCJ1c2VyVGVhbUlkIjo0LCJpc1BsYXllciI6dHJ1ZSwiY2FuRGlyZWN0Ijp0cnVlLCJjYW5OZWdvdGlhdGUiOnRydWUsImNhbkNvcnBvcmF0ZSI6dHJ1ZSwiY3JlYXRlZCI6IjIwMjUtMDItMDZUMTQ6MDA6MzEuMTkyWiJ9XSwic2Vzc2lvbiI6eyJpZCI6MSwibmFtZSI6InNlc3Npb24gQSIsImRlZmF1bHRDdXJyZW5jeUlkIjoxLCJtYXJrZXRzIjpbeyJtYXJrZXQiOnsiaWQiOjEsIm5hbWUiOiJTcG90IiwibGluayI6InNwb3QifX1dfX0sImVtYWlsIjoidEBnbWFpbC5jb20iLCJ0eXBlIjowLCJpc1NlY29uZEZhY3RvckF1dGhlbnRpY2F0ZWQiOmZhbHNlLCJpYXQiOjE3Mzg4NTA0MzUsImV4cCI6MTczODkzNjgzNX0.2cIAQTYSNB0PvDNoF8Mfe_Kws91Cp9T_2Yomfvkgwe8',
]

const spotRateId = []

// Helper function to get a random token from the list
function getRandomToken() {
  return tokens[Math.floor(Math.random() * tokens.length)]
}

function getRandomSpotRateId() {
  return spotRateId[Math.floor(Math.random() * spotRateId.length)]
}

export default function () {
  // Define the GraphQL mutation as a string
  const ADD_SPOT_DIRECT_TRANSACTION_MUTATION = `
    mutation AddSpotDirectTransaction($type: Boolean!, $spotRateId: Int!, $sessionCurrencyId: Int!) {
        addSpotDirectTransaction(type: $type, spotRateId: $spotRateId, sessionCurrencyId: $sessionCurrencyId) {
                id
            }   
        }
    `

  // Define the input variables for the mutation
  const variables = {
    type: Math.random() < 0.5, // Example: true or false depending on your requirement
    spotRateId: getRandomSpotRateId(), // Replace with the actual spotRateId
    sessionCurrencyId: 1, // Replace with the actual sessionCurrencyId
  }

  // Choose a random token
  const token = getRandomToken()

  const headers = {
    'Content-Type': 'application/json',
    Authorization: token, // Replace with a valid token
  }

  const response = http.post(
    GRAPHQL_ENDPOINT,
    JSON.stringify({
      query: ADD_SPOT_DIRECT_TRANSACTION_MUTATION,
      variables,
    }),
    { headers },
  )

  // Response validation
  check(response, {
    'status is 200': (r) => r.status === 200,
    'response contains data': (r) => JSON.parse(r.body).data !== null,
  })
}
