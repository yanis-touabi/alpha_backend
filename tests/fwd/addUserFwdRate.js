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
  'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjMzLCJ1c2VyIjp7ImlkIjozMywidXNlcklkIjo5LCJ0ZWFtSWQiOjEyLCJpc0xvZ2dlZEluIjp0cnVlLCJsb2dpbiI6dHJ1ZSwiaXNCYW5uZWQiOmZhbHNlLCJjcmVhdGlvbkRhdGUiOiIyMDI0LTEyLTA4VDExOjEzOjQ5Ljg2MVoiLCJ1c2VyIjp7ImlkIjo5LCJmdWxsbmFtZSI6ImgiLCJlbWFpbCI6ImhAZ21haWwuY29tIiwicGFzcyI6IjEyMzQ1Njc4IiwiYmFuZWQiOmZhbHNlLCJwaG9uZSI6NjY5Nzg4MDg2LCJyb2xlIjp0cnVlLCJjcmVhdGVkIjoiMjAyNC0xMS0yNVQxNDowMTo1My4wOTdaIiwibGFzdExvZ2luIjoiMjAyNC0xMS0yNVQxNDowMTo1My4wOTdaIn0sInVzZXJUZWFtUHJpdmlsZWdlIjpbeyJpZCI6OTgsIm1hcmtldElkIjoyLCJ1c2VyVGVhbUlkIjozMywiaXNQbGF5ZXIiOmZhbHNlLCJjYW5EaXJlY3QiOmZhbHNlLCJjYW5OZWdvdGlhdGUiOmZhbHNlLCJjYW5Db3Jwb3JhdGUiOmZhbHNlLCJjcmVhdGVkIjoiMjAyNC0xMi0wOFQxMToxMzo0OS44NjVaIn0seyJpZCI6OTcsIm1hcmtldElkIjoxLCJ1c2VyVGVhbUlkIjozMywiaXNQbGF5ZXIiOmZhbHNlLCJjYW5EaXJlY3QiOmZhbHNlLCJjYW5OZWdvdGlhdGUiOmZhbHNlLCJjYW5Db3Jwb3JhdGUiOmZhbHNlLCJjcmVhdGVkIjoiMjAyNC0xMi0wOFQxMToxMzo0OS44NjVaIn0seyJpZCI6OTksIm1hcmtldElkIjozLCJ1c2VyVGVhbUlkIjozMywiaXNQbGF5ZXIiOnRydWUsImNhbkRpcmVjdCI6dHJ1ZSwiY2FuTmVnb3RpYXRlIjp0cnVlLCJjYW5Db3Jwb3JhdGUiOnRydWUsImNyZWF0ZWQiOiIyMDI0LTEyLTA4VDExOjEzOjQ5Ljg2NVoifV0sInNlc3Npb24iOnsiaWQiOjMsIm5hbWUiOiJzZXNzaW9uIFoiLCJkZWZhdWx0Q3VycmVuY3lJZCI6MSwibWFya2V0cyI6W3sibWFya2V0Ijp7ImlkIjoxLCJuYW1lIjoiU3BvdCIsImxpbmsiOiJzcG90In19LHsibWFya2V0Ijp7ImlkIjozLCJuYW1lIjoiTS4gTWFya2V0IiwibGluayI6Im1tayJ9fV19fSwiZW1haWwiOiJoQGdtYWlsLmNvbSIsInR5cGUiOjAsImlzU2Vjb25kRmFjdG9yQXV0aGVudGljYXRlZCI6ZmFsc2UsImlhdCI6MTczMzY1NjQzNiwiZXhwIjoxNzMzNzQyODM2fQ.bkVfOXCUoMFI6BGG-Opv5vAtkkajepDu-LEZkaMn1vM',
  'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjM1LCJ1c2VyIjp7ImlkIjozNSwidXNlcklkIjoxNiwidGVhbUlkIjoxMywiaXNMb2dnZWRJbiI6dHJ1ZSwibG9naW4iOnRydWUsImlzQmFubmVkIjpmYWxzZSwiY3JlYXRpb25EYXRlIjoiMjAyNC0xMi0wOFQxMjo0Nzo0MC44MzJaIiwidXNlciI6eyJpZCI6MTYsImZ1bGxuYW1lIjoibyIsImVtYWlsIjoib0BnbWFpbC5jb20iLCJwYXNzIjoiMTIzNDU2NzgiLCJiYW5lZCI6ZmFsc2UsInBob25lIjo2Njk3ODgwODYsInJvbGUiOnRydWUsImNyZWF0ZWQiOiIyMDI0LTExLTI1VDE0OjAxOjUzLjA5N1oiLCJsYXN0TG9naW4iOiIyMDI0LTExLTI1VDE0OjAxOjUzLjA5N1oifSwidXNlclRlYW1Qcml2aWxlZ2UiOlt7ImlkIjoxMDQsIm1hcmtldElkIjoyLCJ1c2VyVGVhbUlkIjozNSwiaXNQbGF5ZXIiOmZhbHNlLCJjYW5EaXJlY3QiOmZhbHNlLCJjYW5OZWdvdGlhdGUiOmZhbHNlLCJjYW5Db3Jwb3JhdGUiOmZhbHNlLCJjcmVhdGVkIjoiMjAyNC0xMi0wOFQxMjo0Nzo0MC44MzVaIn0seyJpZCI6MTAzLCJtYXJrZXRJZCI6MSwidXNlclRlYW1JZCI6MzUsImlzUGxheWVyIjpmYWxzZSwiY2FuRGlyZWN0IjpmYWxzZSwiY2FuTmVnb3RpYXRlIjpmYWxzZSwiY2FuQ29ycG9yYXRlIjpmYWxzZSwiY3JlYXRlZCI6IjIwMjQtMTItMDhUMTI6NDc6NDAuODM1WiJ9LHsiaWQiOjEwNSwibWFya2V0SWQiOjMsInVzZXJUZWFtSWQiOjM1LCJpc1BsYXllciI6dHJ1ZSwiY2FuRGlyZWN0Ijp0cnVlLCJjYW5OZWdvdGlhdGUiOnRydWUsImNhbkNvcnBvcmF0ZSI6dHJ1ZSwiY3JlYXRlZCI6IjIwMjQtMTItMDhUMTI6NDc6NDAuODM1WiJ9XSwic2Vzc2lvbiI6eyJpZCI6MywibmFtZSI6InNlc3Npb24gWiIsImRlZmF1bHRDdXJyZW5jeUlkIjoxLCJtYXJrZXRzIjpbeyJtYXJrZXQiOnsiaWQiOjEsIm5hbWUiOiJTcG90IiwibGluayI6InNwb3QifX0seyJtYXJrZXQiOnsiaWQiOjMsIm5hbWUiOiJNLiBNYXJrZXQiLCJsaW5rIjoibW1rIn19XX19LCJlbWFpbCI6Im9AZ21haWwuY29tIiwidHlwZSI6MCwiaXNTZWNvbmRGYWN0b3JBdXRoZW50aWNhdGVkIjpmYWxzZSwiaWF0IjoxNzMzNjYyMDgzLCJleHAiOjE3MzM3NDg0ODN9.W2O42-ZDJTEY-OKWQhfyFay1y2aJ27JdjuQjjM9cPfI',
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
  const loan = getRandomNumber(0, 2)
  const deposit = getRandomNumber(0, 2)

  const query = `
    mutation AddUserMmkRate(
      $deposit: Float!,
      $loan: Float!,
      $tenorId: Int!,
      $currencyId: Int!
    ) {
      addUserMmkRate(
        deposit: $deposit,
        loan: $loan,
        tenorId: $tenorId,
        currencyId: $currencyId
      ) {
        id
        deposit
        loan
        tenorId
        currencyId
        userTeamId
      }
    }
  `

  const variables = {
    deposit: loan, // Example deposit value
    loan: deposit, // Example loan value
    tenorId: getRandomTenor(), // Example tenor ID
    currencyId: 1, // Example currency ID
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
    'response contains data': (r) =>
      JSON.parse(r.body).data.addUserSpotRate !== null,
  })
}
