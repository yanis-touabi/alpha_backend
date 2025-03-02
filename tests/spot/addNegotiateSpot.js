import http from 'k6/http'
import { check, sleep } from 'k6'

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
  // 'Bearer ',
  //'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjI0LCJ1c2VyIjp7ImlkIjoyNCwidXNlcklkIjoyOCwidGVhbUlkIjoxNCwiaXNMb2dnZWRJbiI6dHJ1ZSwibG9naW4iOnRydWUsImlzQmFubmVkIjpmYWxzZSwiY3JlYXRpb25EYXRlIjoiMjAyNC0xMi0wNVQwOTowMjowMC4yNTdaIiwidXNlciI6eyJpZCI6MjgsImZ1bGxuYW1lIjoibWlrYXRhIiwiZW1haWwiOiJtaWthdGFAZ21haWwuY29tIiwicGFzcyI6IjEyMzQ1Njc4IiwiYmFuZWQiOmZhbHNlLCJwaG9uZSI6MjI0NDQ0LCJyb2xlIjp0cnVlLCJjcmVhdGVkIjoiMjAyNC0xMS0yNVQxNDowNTo0OS44NzRaIiwibGFzdExvZ2luIjoiMjAyNC0xMi0wNVQwODo1MjozNC4wMDBaIn0sInVzZXJUZWFtUHJpdmlsZWdlIjpbeyJpZCI6NzEsIm1hcmtldElkIjoyLCJ1c2VyVGVhbUlkIjoyNCwiaXNQbGF5ZXIiOmZhbHNlLCJjYW5EaXJlY3QiOmZhbHNlLCJjYW5OZWdvdGlhdGUiOmZhbHNlLCJjYW5Db3Jwb3JhdGUiOmZhbHNlLCJjcmVhdGVkIjoiMjAyNC0xMi0wNVQwOTowMjowMC4yNjFaIn0seyJpZCI6NzIsIm1hcmtldElkIjozLCJ1c2VyVGVhbUlkIjoyNCwiaXNQbGF5ZXIiOmZhbHNlLCJjYW5EaXJlY3QiOmZhbHNlLCJjYW5OZWdvdGlhdGUiOmZhbHNlLCJjYW5Db3Jwb3JhdGUiOmZhbHNlLCJjcmVhdGVkIjoiMjAyNC0xMi0wNVQwOTowMjowMC4yNjFaIn0seyJpZCI6NzAsIm1hcmtldElkIjoxLCJ1c2VyVGVhbUlkIjoyNCwiaXNQbGF5ZXIiOnRydWUsImNhbkRpcmVjdCI6dHJ1ZSwiY2FuTmVnb3RpYXRlIjp0cnVlLCJjYW5Db3Jwb3JhdGUiOnRydWUsImNyZWF0ZWQiOiIyMDI0LTEyLTA1VDA5OjAyOjAwLjI2MVoifV0sInNlc3Npb24iOnsiaWQiOjMsIm5hbWUiOiJzZXNzaW9uIFoiLCJkZWZhdWx0Q3VycmVuY3lJZCI6MSwibWFya2V0cyI6W3sibWFya2V0Ijp7ImlkIjoxLCJuYW1lIjoiU3BvdCIsImxpbmsiOiJzcG90In19XX19LCJlbWFpbCI6Im1pa2F0YUBnbWFpbC5jb20iLCJ0eXBlIjowLCJpc1NlY29uZEZhY3RvckF1dGhlbnRpY2F0ZWQiOmZhbHNlLCJpYXQiOjE3MzMzOTAxOTEsImV4cCI6MTczMzQ3NjU5MX0.5Oz1ixQtTOu8W17Ad2hQiyQgjwC56QnITLOM9gGAEG4',
  //'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjI2LCJ1c2VyIjp7ImlkIjoyNiwidXNlcklkIjozMiwidGVhbUlkIjoxNSwiaXNMb2dnZWRJbiI6dHJ1ZSwibG9naW4iOnRydWUsImlzQmFubmVkIjpmYWxzZSwiY3JlYXRpb25EYXRlIjoiMjAyNC0xMi0wNVQwOTowNTozOC4yNDJaIiwidXNlciI6eyJpZCI6MzIsImZ1bGxuYW1lIjoidGFtYXJhIiwiZW1haWwiOiJ0YW1hcmFAZ21haWwuY29tIiwicGFzcyI6IjEyMzQ1Njc4IiwiYmFuZWQiOmZhbHNlLCJwaG9uZSI6NDU0NTQ1NDU0LCJyb2xlIjp0cnVlLCJjcmVhdGVkIjoiMjAyNC0xMi0wNVQwOTowMzo1NS43OTJaIiwibGFzdExvZ2luIjoiMjAyNC0xMi0wNVQxMDowMzozNy4wMDBaIn0sInVzZXJUZWFtUHJpdmlsZWdlIjpbeyJpZCI6NzcsIm1hcmtldElkIjoyLCJ1c2VyVGVhbUlkIjoyNiwiaXNQbGF5ZXIiOmZhbHNlLCJjYW5EaXJlY3QiOmZhbHNlLCJjYW5OZWdvdGlhdGUiOmZhbHNlLCJjYW5Db3Jwb3JhdGUiOmZhbHNlLCJjcmVhdGVkIjoiMjAyNC0xMi0wNVQwOTowNTozOC4yNDRaIn0seyJpZCI6NzgsIm1hcmtldElkIjozLCJ1c2VyVGVhbUlkIjoyNiwiaXNQbGF5ZXIiOmZhbHNlLCJjYW5EaXJlY3QiOmZhbHNlLCJjYW5OZWdvdGlhdGUiOmZhbHNlLCJjYW5Db3Jwb3JhdGUiOmZhbHNlLCJjcmVhdGVkIjoiMjAyNC0xMi0wNVQwOTowNTozOC4yNDRaIn0seyJpZCI6NzYsIm1hcmtldElkIjoxLCJ1c2VyVGVhbUlkIjoyNiwiaXNQbGF5ZXIiOnRydWUsImNhbkRpcmVjdCI6dHJ1ZSwiY2FuTmVnb3RpYXRlIjp0cnVlLCJjYW5Db3Jwb3JhdGUiOnRydWUsImNyZWF0ZWQiOiIyMDI0LTEyLTA1VDA5OjA1OjM4LjI0NFoifV0sInNlc3Npb24iOnsiaWQiOjMsIm5hbWUiOiJzZXNzaW9uIFoiLCJkZWZhdWx0Q3VycmVuY3lJZCI6MSwibWFya2V0cyI6W3sibWFya2V0Ijp7ImlkIjoxLCJuYW1lIjoiU3BvdCIsImxpbmsiOiJzcG90In19XX19LCJlbWFpbCI6InRhbWFyYUBnbWFpbC5jb20iLCJ0eXBlIjowLCJpc1NlY29uZEZhY3RvckF1dGhlbnRpY2F0ZWQiOmZhbHNlLCJpYXQiOjE3MzMzOTYyNzYsImV4cCI6MTczMzQ4MjY3Nn0.tLgRDRg3NKklguHyfSsKGV1QYOLQSnJASaminzKfPLY',
]
//! dakhel had l'information de test
const senderId = []

const sessionCurrencyId = [1, 2]

// Helper function to get a random token from the list
function getRandomToken(index) {
  return tokens[index]
}

function getRandomSenderId(index) {
  if (index === 0) {
    return senderId[1]
  } else {
    return senderId[0]
  }
}

function getRandomSessionCurrencyId() {
  return sessionCurrencyId[Math.floor(Math.random() * sessionCurrencyId.length)]
}

export default function () {
  const index = Math.floor(Math.random() * 2)

  // Mutation query
  const mutation = `
  mutation AddNegotiateSpot($amount: Float!, $senderId: Int!, $sessionCurrencyId: Int!) {
    addNegotiateSpot(amount: $amount, senderId: $senderId, sessionCurrencyId: $sessionCurrencyId) {
            id
        }
    }`

  // Generate a random amount between 10 and 1000 (inclusive)
  const randomAmount = (Math.random() * (1000 - 10) + 10).toFixed(2) // Rounds to two decimal places

  // Variables to pass into the mutation
  const variables = {
    amount: parseFloat(randomAmount), // Replace with the amount you want to send
    senderId: getRandomSenderId(index), // Replace with the senderId
    sessionCurrencyId: getRandomSessionCurrencyId(), // Replace with the sessionCurrencyId
  }

  // Choose a random token
  const token = getRandomToken(index)

  const headers = {
    'Content-Type': 'application/json',
    Authorization: token, // Replace with a valid token
  }

  const response = http.post(
    GRAPHQL_ENDPOINT,
    JSON.stringify({
      query: mutation,
      variables,
    }),
    { headers },
  )

  // Response validation
  check(response, {
    'status is 200': (r) => r.status === 200,
    'response contains data': (r) => JSON.parse(r.body) !== null,
  })

  sleep(6)
}
