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
  'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjM3LCJ1c2VyIjp7ImlkIjozNywidXNlcklkIjo4LCJ0ZWFtSWQiOjEyLCJpc0xvZ2dlZEluIjp0cnVlLCJsb2dpbiI6dHJ1ZSwiaXNCYW5uZWQiOmZhbHNlLCJjcmVhdGlvbkRhdGUiOiIyMDI0LTEyLTA5VDA5OjM1OjQwLjkwMFoiLCJ1c2VyIjp7ImlkIjo4LCJmdWxsbmFtZSI6ImciLCJlbWFpbCI6ImdAZ21haWwuY29tIiwicGFzcyI6IjEyMzQ1Njc4IiwiYmFuZWQiOmZhbHNlLCJwaG9uZSI6NjY5Nzg4MDg2LCJyb2xlIjp0cnVlLCJjcmVhdGVkIjoiMjAyNC0xMS0yNVQxNDowMTo1My4wOTdaIiwibGFzdExvZ2luIjoiMjAyNC0xMS0yNVQxNDowMTo1My4wOTdaIn0sInVzZXJUZWFtUHJpdmlsZWdlIjpbeyJpZCI6MTA5LCJtYXJrZXRJZCI6MSwidXNlclRlYW1JZCI6MzcsImlzUGxheWVyIjpmYWxzZSwiY2FuRGlyZWN0IjpmYWxzZSwiY2FuTmVnb3RpYXRlIjpmYWxzZSwiY2FuQ29ycG9yYXRlIjpmYWxzZSwiY3JlYXRlZCI6IjIwMjQtMTItMDlUMDk6MzU6NDAuOTA0WiJ9LHsiaWQiOjExMCwibWFya2V0SWQiOjIsInVzZXJUZWFtSWQiOjM3LCJpc1BsYXllciI6dHJ1ZSwiY2FuRGlyZWN0Ijp0cnVlLCJjYW5OZWdvdGlhdGUiOnRydWUsImNhbkNvcnBvcmF0ZSI6dHJ1ZSwiY3JlYXRlZCI6IjIwMjQtMTItMDlUMDk6MzU6NDAuOTA0WiJ9LHsiaWQiOjExMSwibWFya2V0SWQiOjMsInVzZXJUZWFtSWQiOjM3LCJpc1BsYXllciI6ZmFsc2UsImNhbkRpcmVjdCI6ZmFsc2UsImNhbk5lZ290aWF0ZSI6ZmFsc2UsImNhbkNvcnBvcmF0ZSI6ZmFsc2UsImNyZWF0ZWQiOiIyMDI0LTEyLTA5VDA5OjM1OjQwLjkwNFoifV0sInNlc3Npb24iOnsiaWQiOjMsIm5hbWUiOiJzZXNzaW9uIFoiLCJkZWZhdWx0Q3VycmVuY3lJZCI6MSwibWFya2V0cyI6W3sibWFya2V0Ijp7ImlkIjoxLCJuYW1lIjoiU3BvdCIsImxpbmsiOiJzcG90In19LHsibWFya2V0Ijp7ImlkIjozLCJuYW1lIjoiTS4gTWFya2V0IiwibGluayI6Im1tayJ9fSx7Im1hcmtldCI6eyJpZCI6MiwibmFtZSI6IkZvcndhcmQiLCJsaW5rIjoiZm9yd2FyZCJ9fV19fSwiZW1haWwiOiJnQGdtYWlsLmNvbSIsInR5cGUiOjAsImlzU2Vjb25kRmFjdG9yQXV0aGVudGljYXRlZCI6ZmFsc2UsImlhdCI6MTczMzczNjk1MiwiZXhwIjoxNzMzODIzMzUyfQ.twAZxcevUcJ5fRfRZCH_xeRbkcVTaaCO9J_Tl49GAo4',
  'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjM5LCJ1c2VyIjp7ImlkIjozOSwidXNlcklkIjoyMCwidGVhbUlkIjoxMywiaXNMb2dnZWRJbiI6dHJ1ZSwibG9naW4iOnRydWUsImlzQmFubmVkIjpmYWxzZSwiY3JlYXRpb25EYXRlIjoiMjAyNC0xMi0wOVQwOTo1ODozMC4xOTdaIiwidXNlciI6eyJpZCI6MjAsImZ1bGxuYW1lIjoicyIsImVtYWlsIjoic0BnbWFpbC5jb20iLCJwYXNzIjoiMTIzNDU2NzgiLCJiYW5lZCI6ZmFsc2UsInBob25lIjo2Njk3ODgwODYsInJvbGUiOnRydWUsImNyZWF0ZWQiOiIyMDI0LTExLTI1VDE0OjAxOjUzLjA5N1oiLCJsYXN0TG9naW4iOiIyMDI0LTExLTI1VDE0OjAxOjUzLjA5N1oifSwidXNlclRlYW1Qcml2aWxlZ2UiOlt7ImlkIjoxMTUsIm1hcmtldElkIjoxLCJ1c2VyVGVhbUlkIjozOSwiaXNQbGF5ZXIiOmZhbHNlLCJjYW5EaXJlY3QiOmZhbHNlLCJjYW5OZWdvdGlhdGUiOmZhbHNlLCJjYW5Db3Jwb3JhdGUiOmZhbHNlLCJjcmVhdGVkIjoiMjAyNC0xMi0wOVQwOTo1ODozMC4yMDBaIn0seyJpZCI6MTE3LCJtYXJrZXRJZCI6MywidXNlclRlYW1JZCI6MzksImlzUGxheWVyIjpmYWxzZSwiY2FuRGlyZWN0IjpmYWxzZSwiY2FuTmVnb3RpYXRlIjpmYWxzZSwiY2FuQ29ycG9yYXRlIjpmYWxzZSwiY3JlYXRlZCI6IjIwMjQtMTItMDlUMDk6NTg6MzAuMjAwWiJ9LHsiaWQiOjExNiwibWFya2V0SWQiOjIsInVzZXJUZWFtSWQiOjM5LCJpc1BsYXllciI6dHJ1ZSwiY2FuRGlyZWN0IjpmYWxzZSwiY2FuTmVnb3RpYXRlIjpmYWxzZSwiY2FuQ29ycG9yYXRlIjpmYWxzZSwiY3JlYXRlZCI6IjIwMjQtMTItMDlUMDk6NTg6MzAuMjAwWiJ9XSwic2Vzc2lvbiI6eyJpZCI6MywibmFtZSI6InNlc3Npb24gWiIsImRlZmF1bHRDdXJyZW5jeUlkIjoxLCJtYXJrZXRzIjpbeyJtYXJrZXQiOnsiaWQiOjEsIm5hbWUiOiJTcG90IiwibGluayI6InNwb3QifX0seyJtYXJrZXQiOnsiaWQiOjMsIm5hbWUiOiJNLiBNYXJrZXQiLCJsaW5rIjoibW1rIn19LHsibWFya2V0Ijp7ImlkIjoyLCJuYW1lIjoiRm9yd2FyZCIsImxpbmsiOiJmb3J3YXJkIn19XX19LCJlbWFpbCI6InNAZ21haWwuY29tIiwidHlwZSI6MCwiaXNTZWNvbmRGYWN0b3JBdXRoZW50aWNhdGVkIjpmYWxzZSwiaWF0IjoxNzMzNzM4MzUzLCJleHAiOjE3MzM4MjQ3NTN9.fwfMBe8DVdQ4zGUAZzU0zh5bPDiMYD1etBct5F2lfDs',
]

const fwdRateId1 = [579, 578, 590, 539, 586, 587, 591]

const fwdRateId2 = [585, 568, 589, 581, 592, 559, 593]

// Helper function to get a random token from the list
function getRandomToken(index) {
  return tokens[index]
}

function getRandomFwdRateId(index) {
  if (index === 0) {
    return fwdRateId2[Math.floor(Math.random() * fwdRateId2.length)]
  } else {
    return fwdRateId1[Math.floor(Math.random() * fwdRateId1.length)]
  }
}

export default function () {
  const index = Math.floor(Math.random() * 2)

  // Define the GraphQL mutation as a string
  const mutation = `
  mutation addFwdDirectTransaction(
    $type: Boolean!,
    $fwdRateId: Int!,
  ) {
    addFwdDirectTransaction(
      type: $type,
      fwdRateId: $fwdRateId,
    ) {
      id
    }
  }
    `

  const value = getRandomFwdRateId(index)

  const variables = {
    type: Math.random() < 0.5, // Replace with actual value
    fwdRateId: value, // Replace with actual value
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

  sleep(1)
}
