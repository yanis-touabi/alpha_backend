const axios = require("axios");

const GRAPHQL_ENDPOINT = "http://localhost:4000/graphql"; // Replace with your actual GraphQL server endpoint

describe("Testing addDirectSwap Mutation", () => {
    test("Insert DirectSwap and verify a response", async () => {
        // Define the GraphQL mutation
        const mutation = `
      mutation createNews(
        $name: String!
        $sid: Int!
      ) {
        createNews(
          name: $name
          sid: $sid
        ) {
            id
        }
      }
    `;

        const variables = {
            name: "item item",
            sid: 1
        }
        let responseData = {}
        try {
            // Make the HTTP POST request to the GraphQL endpoint and await the response
            const response = await axios.post(
                GRAPHQL_ENDPOINT,
                {
                    query: mutation,
                    variables,
                }
            );

            if (response.status === 200) {
                // Extract other fields if necessary
                responseData = response.data;
            } else {
                console.error(
                    `Request failed with status code ${response.status}: ${response.data}`
                );
            }
        } catch (error) {
            console.error("Request error:", error);
            if (error.response) {
                console.error(
                    `Response data: ${JSON.stringify(error.response.data, null, 2)}`
                );
            }
        }

        // Ensure the response contains the expected data
        expect(responseData.data.createNews).toHaveProperty(
            "id"
        );

    });
});