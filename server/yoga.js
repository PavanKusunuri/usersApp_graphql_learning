import { createYoga } from 'graphql-yoga';
import { depthLimit } from './depth-limit.js';
import { schema } from './schema.js';

// GraphQL has ONE endpoint: /graphql.
// Open it in a browser to get GraphiQL, a playground for writing queries.
export const yoga = createYoga({
  schema,
  // Also matches /api/graphql, which is where Vercel puts the function.
  graphqlEndpoint: '/{api/}?graphql',
  logging: 'warn',
  plugins: [{ onValidate: ({ addValidationRule }) => addValidationRule(depthLimit(5)) }],
  graphiql: {
    defaultQuery: 'query {\n  users {\n    firstName\n    company {\n      name\n    }\n  }\n}\n',
  },
});
