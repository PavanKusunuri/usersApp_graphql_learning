import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { createYoga } from 'graphql-yoga';
import sirv from 'sirv';
import { schema } from './schema.js';

// GraphQL has ONE endpoint: /graphql.
// Open it in a browser to get GraphiQL, a playground for writing queries.
const yoga = createYoga({
  schema,
  logging: 'warn',
  graphiql: {
    defaultQuery: 'query {\n  users {\n    firstName\n    company {\n      name\n    }\n  }\n}\n',
  },
});

// Serves the React app built by `npm run build`.
const serveReactApp = sirv(fileURLToPath(new URL('../client/dist', import.meta.url)), { dev: true });

const port = process.env.PORT || 4000;

createServer((req, res) => {
  if (req.url.startsWith('/graphql')) return yoga(req, res);
  serveReactApp(req, res);
}).listen(port, () => {
  console.log(`GraphQL API: http://localhost:${port}/graphql`);
});
