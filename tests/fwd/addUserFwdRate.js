import http from 'k6/http'
import { check } from 'k6'

// Define load test stages
export let options = {
  stages: [
    { duration: '1m', target: 2 }, // Ramp up to 20 users over 1 minute
    { duration: '5m', target: 2 }, // Stay at 50 users for 5 minutes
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

const tenor = [1, 2, 3, 4, 5, 6, 7]

// Helper function to generate random values between 119 and 121
function getRandomNumber(min, max, decimals = 4) {
  const factor = Math.pow(10, decimals)
  return Math.floor((Math.random() * (max - min) + min) * factor) / factor
}

function getRandomTenor() {
  return tenor[Math.floor(Math.random() * tenor.length)]
}

// Helper function to get a random token from the list
function getRandomToken() {
  return tokens[Math.floor(Math.random() * tokens.length)]
}

export default function () {
  // Generate random buy and sell values between 119 and 121
  const buy = getRandomNumber(119, 121)
  const sell = getRandomNumber(119, 121)
  // Generate random buy and sell values between 119 and 121
  const vLoan = getRandomNumber(0, 2)
  const vDeposit = getRandomNumber(0, 2)
  const cvLoan = getRandomNumber(0, 2)
  const cvDeposit = getRandomNumber(0, 2)

  const query = `
    mutation addUserFwdRate(
      $buy: Float!,
      $sell: Float!,
      $vDeposit: Float!,
      $vLoan: Float!, 
      $cvDeposit: Float!,
      $cvLoan: Float!, 
      $tenorId: Int!,
      $sessionCurrencyId: Int!
    ) {
      addUserFwdRate(
        buy: $buy
        sell: $sell
        vDeposit: $vDeposit
        vLoan: $vLoan 
        cvDeposit: $cvDeposit
        cvLoan: $cvLoan 
        tenorId: $tenorId
        sessionCurrencyId: $sessionCurrencyId
      ) {
        id
      }
    }
  `

  const variables = {
    buy: buy,
    sell: sell,
    vDeposit: vDeposit,
    vLoan: vLoan,
    cvDeposit: cvDeposit,
    cvLoan: cvLoan,
    tenorId: getRandomTenor(), // Example tenor ID
    sessionCurrencyId: 4, // Example currency ID
  }

  // Choose a random token
  const token = getRandomToken()

  const headers = {
    'Content-Type': 'application/json',
    Authorization: token, // Replace with a valid token
  }

  const response = http.post(
    GRAPHQL_ENDPOINT,
    JSON.stringify({ query: query, variables }),
    { headers },
  )

  // Response validation
  check(response, {
    'status is 200': (r) => r.status === 200,
    'response contains data': (r) => JSON.parse(r.body).data !== null,
  })
}
