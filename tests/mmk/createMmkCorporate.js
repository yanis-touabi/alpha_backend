import http from 'k6/http'
import { check, sleep } from 'k6'

// Define load test stages
export let options = {
  stages: [
    { duration: '1m', target: 1 }, // Ramp up to 1 user over 1 minute
    { duration: '5m', target: 1 }, // Sustain 1 user for 5 minutes
    { duration: '1m', target: 0 }, // Ramp down to 0 users over 1 minute
  ],
}

// GraphQL endpoint
const GRAPHQL_ENDPOINT = 'http://finnalfa.local:4000/graphql'

// Set the token of the admin
const tokens = [
  'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjEsInVzZXIiOnsiaWQiOjEsInBlcm1pc3Npb25MZXZlbCI6MCwiaXNBZG1pbkxvZ2dlZCI6dHJ1ZSwibWF4U2Vzc2lvbiI6MCwidXNlcklkIjoxLCJ1c2VyIjp7ImlkIjoxLCJmdWxsbmFtZSI6InNjaG9vbCIsImVtYWlsIjoiZXR1ZGVAdW5pdi1hbGdlcjEuY29tIiwicGFzcyI6IjEyMzQ1Njc4IiwiYmFuZWQiOmZhbHNlLCJwaG9uZSI6NjY5Nzg4MDg2LCJyb2xlIjpmYWxzZSwiY3JlYXRlZCI6IjIwMjQtMTEtMjVUMTQ6MDE6NTMuMDg4WiIsImxhc3RMb2dpbiI6IjIwMjQtMTEtMjVUMTQ6MDE6NTMuMDg4WiJ9fSwiZW1haWwiOiJldHVkZUB1bml2LWFsZ2VyMS5jb20iLCJ0eXBlIjoyLCJpc1NlY29uZEZhY3RvckF1dGhlbnRpY2F0ZWQiOmZhbHNlLCJpYXQiOjE3MzM2NTIzODAsImV4cCI6MTczMzczODc4MH0.hp7sY9vLhZNq4MWXC5c_AFuiC0QfDBwoeQ625UUxTaw',
]

const tenor = [1, 2, 3, 4, 5, 6, 7]

function getRandomTenor() {
  return tenor[Math.floor(Math.random() * tenor.length)]
}

const currencyId = [1]

function getRandomCurrencyId() {
  return currencyId[Math.floor(Math.random() * currencyId.length)]
}

const sessionId = 3

export default function () {
  // GraphQL query/mutation
  const query = `
    mutation CreateMmkCorporate (
        $amount: Int!
        $tenorId: Int!
        $currencyId: Int!
        $type: Boolean!
        $sessionId: Int!
        ){
        createMmkCorporate(
            amount: $amount
            tenorId: $tenorId
            currencyId: $currencyId
            type: $type
            sessionId: $sessionId
        ) {
            id
        }
    }
  `

  // Generate random variables
  const randomAmount = parseInt((Math.random() * 100000).toFixed(2)) // Random float between 0 and 1000
  const randomCurrencyId = getRandomCurrencyId()
  const randomType = Math.random() < 0.5 // Random boolean
  const randomSessionId = sessionId

  // Pick a token at random
  const token = tokens[Math.floor(Math.random() * tokens.length)]

  // Set headers
  const headers = {
    Authorization: token,
    'Content-Type': 'application/json',
  }

  // Prepare the payload
  const variables = {
    amount: randomAmount,
    tenorId: getRandomTenor(),
    currencyId: randomCurrencyId,
    type: randomType,
    sessionId: randomSessionId,
  }

  const payload = JSON.stringify({ query, variables })

  // Send GraphQL request
  const res = http.post(GRAPHQL_ENDPOINT, payload, { headers })

  // Validate response
  check(res, {
    'status is 200': (r) => r.status === 200,
    'response contains data': (r) => JSON.parse(r.body) !== null,
  })

  sleep(5)
}
