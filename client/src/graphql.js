// All you need to call a GraphQL API. No library required.
// Every call is a POST to ONE url, with a JSON body of { query, variables }.

// Use your server's address, e.g. 'http://localhost:4000/graphql'
const GRAPHQL_URL = '/graphql';

export async function graphqlRequest(query, variables = {}) {
  const response = await fetch(GRAPHQL_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
  });

  const body = await response.json().catch(() => null);
  if (!body) throw new Error(`Server returned status ${response.status}`);

  // GraphQL reports problems in an "errors" array, often with status 200,
  // so checking response.ok alone is not enough.
  if (body.errors) {
    const error = new Error(body.errors[0].message);
    error.errors = body.errors;
    throw error;
  }

  return body.data;
}
