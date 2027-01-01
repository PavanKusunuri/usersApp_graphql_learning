// The server for your own machine or any Node host.
// (On Vercel, api/graphql.js is used instead.)
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import sirv from 'sirv';
import { yoga } from './yoga.js';

// Serves the React app built by `npm run build`.
const serveReactApp = sirv(fileURLToPath(new URL('../client/dist', import.meta.url)), { dev: true });

const port = process.env.PORT || 4000;

createServer((req, res) => {
  if (req.url.startsWith('/graphql')) return yoga(req, res);
  serveReactApp(req, res);
}).listen(port, () => {
  console.log(`GraphQL API: http://localhost:${port}/graphql`);
});
